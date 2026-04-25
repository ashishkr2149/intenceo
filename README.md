# Intenceo Landing Page

Static landing page with:
- branded Intenceo content
- contact modal + toast notifications (UI-only mocked submit)
- externalized editable content in `content.json`
- rendering and behavior logic in `app.js`

## Project files

- `AIStudio.html`: main page (current entry file)
- `content.json`: editable site copy and structured section data
- `app.js`: content mapping + page interactions

## Local preview

Open `AIStudio.html` directly in the browser, or serve the folder with any static server.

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

- Confirm no old brand strings (`Kainyx` / `kainyx`) remain.
- Verify `content.json` loads and updates sections correctly.
- Test modal open/close from all CTA buttons.
- Submit modal form and confirm success toast appears.
- Validate all external links.

## Next phase (not implemented yet)

- Replace mocked contact submit with real email delivery integration (Formspree/Web3forms or Vercel API + Resend).
