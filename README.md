# Intenceo Landing Page

Static landing page with:

- branded Intenceo content
- **Calendly popup** on “Book a call” buttons (URL in `content.json` under `calendly.url`)
- **inline contact form** above the footer — submits via a **hidden HTML form** into a hidden iframe to your Apps Script `/exec` URL (works with **localhost**; avoids `fetch` CORS issues)
- **Environment** per submission (`local`, `production`, `preview`, `other`, or fixed via config) for filtering rows in the sheet
- `content.json` for marketing copy, `site-config.json` for form endpoint and host rules
- `app.js` for rendering and behavior

## Project files

- `index.html` — main page
- `content.json` — site copy and structured sections
- `site-config.json` — Apps Script Web App URL, optional secret, environment rules (see below)
- `site-config.example.json` — template
- `apps-script/Code.gs` — reference script for the Google Apps Script project (deploy as Web app)

## Theme (light default; dark is opt-in)

The site **always** uses the **light** palette unless you enable the legacy dark theme.

- **Dark mode:** add **`data-theme="dark"`** on the `<html>` element, or open the site with **`?theme=dark`** (handled by a small inline script in `index.html`). Use **`?theme=light`** to force light if you had used the query param before.
- Dark tokens live under **`html[data-theme="dark"]`** in `index.html`; the OS appearance setting is **not** used.

## Contact form → Google Sheet

1. Create or open your Apps Script project and paste / sync logic from `apps-script/Code.gs` (update `SPREADSHEET_ID`, `SHEET_NAME`, optional `FORM_SECRET`).
2. **Deploy → New deployment → Web app**: execute as you, **Anyone** can access.
3. Copy the Web App URL into `site-config.json` as **`appsScriptUrl`**.
4. In Apps Script, set **`SPREADSHEET_ID`** to the ID from your Sheet’s URL (must match **exactly**, character by character). Sync [`apps-script/Code.gs`](apps-script/Code.gs) into your Google project, then **Deploy → Manage deployments → New version → Deploy** whenever you change the script.
5. Redeploy the site so `site-config.json` is served with the real URL.

Submissions append columns: **Timestamp | Name | Email | Message | Environment**.

### Environment values (`Environment` column)

Resolved automatically unless you override:

| Value | When |
|--------|------|
| `local` | Hostname is listed in `localHosts` (default `localhost`, `127.0.0.1`) or ends with `.local` |
| `production` | Hostname matches `productionHosts` (default `intenceo.com`, `www.intenceo.com`) |
| `preview` | Hostname ends with `.vercel.app` |
| `other` | Anything else |

Set **`environment`** in `site-config.json` to `"local"`, `"production"`, `"staging"`, or `"preview"` to force a label on every submit (ignores hostname). Use **`"auto"`** (default) for hostname-based detection.

Optional **`formSecret`**: same string in Apps Script `FORM_SECRET` and in `site-config.json` — note it is visible to anyone who opens the site’s JS/network tab; use only as light abuse friction.

## Local preview

Serve the folder over HTTP (e.g. `npx serve .`) so `fetch` can load `content.json` and `site-config.json`. Opening `index.html` as a `file://` URL may block those requests in some browsers.

## Vercel deployment (static)

1. Push this folder to a Git repository.
2. Import the repo in Vercel as a new project.
3. Framework preset: **Other** (static).
4. Output directory: leave empty for root static files.
5. Deploy.

Ensure **`appsScriptUrl`** is set in `site-config.json` before relying on the form in production.

## Domain setup for `intenceo.com`

1. In Vercel project settings, add `intenceo.com` and `www.intenceo.com`.
2. At your DNS provider, add the DNS records Vercel shows.
3. Wait for propagation and verify HTTPS certificate is active.

## Pre-launch checklist

- `appsScriptUrl` set in `site-config.json`.
- Submit the contact form from **local** and **production** hosts and confirm correct **Environment** in the sheet.
- Calendly opens from all “Book a call” buttons.
- Validate external links.
