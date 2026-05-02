# Intenceo Landing Page

Static landing page with:

- branded Intenceo content
- **Calendly popup** on “Book a call” buttons (URL in `content.json` under `calendly.url`)
- **inline contact form** above the footer (mocked submit + toast until email is wired)
- externalized editable content in `content.json`
- rendering and behavior logic in `app.js`

## Project files

- `index.html`: main page
- `content.json`: editable site copy and structured section data
- `app.js`: content mapping + page interactions

## Local preview

Open `index.html` directly in the browser, or serve the folder with any static server.

## Vercel deployment (static)

1. Push this folder to a Git repository.
2. Import the repo in Vercel as a new project.
3. Framework preset: **Other** (static).
4. Output directory: leave empty for root static files.
5. Deploy.

## Domain setup for `intenceo.com`

1. In Vercel project settings, add `intenceo.com` and `www.intenceo.com`.
2. At your DNS provider, add the DNS records Vercel shows.
3. Wait for propagation and verify HTTPS certificate is active.

## Pre-launch checklist

- Confirm `content.json` loads and updates sections correctly.
- Click every **Book a call** control: Calendly popup opens (or new tab if widget JS blocked).
- Submit the **inline contact** form and confirm success toast appears.
- Validate all external links.

## Next phase (not implemented yet)

- Replace mocked contact submit with real email delivery integration (Formspree/Web3forms or Vercel API + Resend).
