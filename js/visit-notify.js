(() => {
  const PRODUCTION_HOSTS = ["intikhabkhurheed.netlify.app"];
  const ENDPOINT = "/.netlify/functions/notify-visit";
  const THROTTLE_MS = 6 * 60 * 60 * 1000;
  const DWELL_TIME_MS = 60 * 1000;

  const userAgent = navigator.userAgent || "";
  if (navigator.webdriver || /HeadlessChrome/i.test(userAgent)) return;

  if (!PRODUCTION_HOSTS.includes(window.location.hostname.toLowerCase())) return;

  let params;
  try {
    params = new URLSearchParams(window.location.search);
    if (params.get("owner") === "1") {
      window.localStorage.setItem("ik_owner", "1");
      return;
    }
    if (window.localStorage.getItem("ik_owner") === "1") return;

    const lastSent = Number(window.localStorage.getItem("ik_visit_notified_at") || 0);
    if (Number.isFinite(lastSent) && Date.now() - lastSent < THROTTLE_MS) return;
  } catch {
    return;
  }

  let hasWaited = false;
  let hasScrolled = false;
  let sent = false;
  let lastScrollY = window.scrollY;

  const payload = {
    path: window.location.pathname + window.location.search,
    referrer: document.referrer,
    ref: params.get("ref") || "",
    language: navigator.language || "",
    screen: `${window.screen.width}x${window.screen.height}`,
    tz: (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch { return ""; } })(),
  };

  const maybeSend = () => {
    if (sent || !hasWaited || !hasScrolled) return;

    try {
      // Recheck at send time: multiple tabs can pass the initial page-load
      // check, then become eligible together after the dwell timer.
      const lastSent = Number(window.localStorage.getItem("ik_visit_notified_at") || 0);
      if (Number.isFinite(lastSent) && Date.now() - lastSent < THROTTLE_MS) {
        sent = true;
        return;
      }
      window.localStorage.setItem("ik_visit_notified_at", String(Date.now()));
    } catch {
      sent = true;
      return;
    }
    sent = true;

    try {
      const body = JSON.stringify({
        ...payload,
        path: `${window.location.pathname}#scroll-engaged`,
      });
      if (navigator.sendBeacon) {
        const queued = navigator.sendBeacon(ENDPOINT, new Blob([body], { type: "application/json" }));
        if (queued) return;
      }
      fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
    } catch {
      // Notifications must never affect the page.
    }
  };

  const onScroll = (event) => {
    const currentScrollY = window.scrollY;
    const actuallyMoved = currentScrollY !== lastScrollY;
    lastScrollY = currentScrollY;
    if (!event.isTrusted || !actuallyMoved) return;
    hasScrolled = true;
    maybeSend();
  };

  window.addEventListener("scroll", onScroll, { passive: true });

  window.setTimeout(() => {
    hasWaited = true;
    maybeSend();
  }, DWELL_TIME_MS);
})();
