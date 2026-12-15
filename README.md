# My Professional Portfolio

Full Stack Developer portfolio showcasing AI-powered projects, web apps, and modern tech stack including React, Angular, Node.js, MongoDB, and Tailwind CSS.

## Projects
- **Digital Munshi**: In-development multi-tenant business management SaaS for retail, restaurant, and accessories workspaces.
- **CareOS**: AI Hospital Management System with Grok AI integration and real-time features.
- **EstateIQ**: AI real estate platform for Pakistan and Middle East markets.
- **Nexus AI**: AI Project Planning Platform with task breakdowns and workflow management.

## Tech Stack
React, Angular, Node.js, MongoDB, TypeScript, Tailwind CSS, AWS, Docker

## Contact
Email: intikhabkhursheed@gmail.com

## Visitor notifications

Netlify sends a Resend email after a visitor has kept the portfolio tab visible for 15 seconds. Time spent in a background tab does not count. Duplicate tabs in the same browser are coalesced for 60 seconds; later visits can alert again. Set these environment variables in Netlify (and in your local Netlify CLI environment):

- `RESEND_API_KEY`: API key for Resend.
- `NOTIFY_TO_EMAIL`: email address that should receive alerts.

Share links with a `?ref=` value, such as `https://your-domain.example/?ref=professor-name`, to see which link was used. Visit with `?owner=1` in each browser you use to permanently exclude it; the flag is stored in that browser's local storage. Location comes from Netlify's IP geolocation and can be inaccurate, especially when a visitor uses a VPN, proxy, or mobile carrier network.

To try it locally, configure both variables and run `netlify dev` from the project directory, then open the local site. Localhost is intentionally excluded from automatic notifications, so test the function directly with a POST to `http://localhost:8888/.netlify/functions/notify-visit` and a JSON body. For a production smoke test, send a POST to `https://your-domain.example/.netlify/functions/notify-visit` with `Content-Type: application/json` and a body such as `{"path":"/","referrer":"","ref":"manual-test","language":"en","screen":"1440x900","tz":"Asia/Karachi"}`. Avoid including personal visitor data in manual test requests.
