(() => {
  const PRODUCTION_HOSTS = ["intikhabkhurheed.netlify.app"];
  const ENDPOINT = "/.netlify/functions/notify-visit";
  const ACTIVE_VISIT_MS = 15 * 1000;
  // A short window coalesces duplicate tabs without hiding later visits.
  const DUPLICATE_WINDOW_MS = 60 * 1000;
  const LAST_SENT_KEY = "ik_visit_notified_at";
  const LOCK_NAME = "ik_portfolio_visit_notification";

  const userAgent = navigator.userAgent || "";
  if (navigator.webdriver || /HeadlessChrome/i.test(userAgent)) return;
  if (!PRODUCTION_HOSTS.includes(window.location.hostname.toLowerCase())) return;

  let params;
  try {
    params = new URLSearchParams(window.location.search);
  } catch {
    return;
  }
  if (params.get("owner") === "1") {
    try { window.localStorage.setItem("ik_owner", "1"); } catch {}
    return;
  }
  try { if (window.localStorage.getItem("ik_owner") === "1") return; } catch {}

  const payload = {
    path: window.location.pathname,
    referrer: document.referrer,
    ref: params.get("ref") || "",
    language: navigator.language || "",
    screen: `${window.screen.width}x${window.screen.height}`,
    tz: (() => {
      try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ""; }
      catch { return ""; }
    })(),
  };

  let activeMs = 0;
  let lastTick = 0;
  let timer = 0;
  let sent = false;

  const send = async () => {
    if (sent) return;
    sent = true;

    const postOnce = async () => {
      let lastSent = 0;
      try { lastSent = Number(window.localStorage.getItem(LAST_SENT_KEY) || 0); } catch {}
      if (Number.isFinite(lastSent) && Date.now() - lastSent < DUPLICATE_WINDOW_MS) return;

      try { window.localStorage.setItem(LAST_SENT_KEY, String(Date.now())); } catch {}
      try {
        await fetch(ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          keepalive: true,
        });
      } catch {
        // Visitor notifications must never affect the portfolio page.
      }
    };

    if (navigator.locks?.request) {
      try {
        await navigator.locks.request(LOCK_NAME, { ifAvailable: true }, async (lock) => {
          if (lock) await postOnce();
        });
      } catch {
        await postOnce();
      }
    } else {
      await postOnce();
    }
  };

  const stopTimer = () => {
    if (timer) window.clearTimeout(timer);
    timer = 0;
    lastTick = 0;
  };

  const startTimer = () => {
    if (sent || document.visibilityState !== "visible" || timer) return;
    lastTick = performance.now();
    timer = window.setTimeout(() => {
      activeMs = ACTIVE_VISIT_MS;
      timer = 0;
      void send();
    }, Math.max(0, ACTIVE_VISIT_MS - activeMs));
  };

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      if (timer) {
        activeMs += performance.now() - lastTick;
        stopTimer();
      }
      return;
    }
    startTimer();
  });

  startTimer();
})();
