# Demo guide

The quick start lives in the README ([Try the demo](../README.md#try-the-demo)):
double-click `Start Demo.cmd` on Windows, or run `npm run demo` anywhere.
This page covers what the demo does and how to host it.

## What the demo mode does

- No Microsoft / Azure / SharePoint account is required (`DEMO_MODE=true`).
- Certificates are stored in a local JSON file,
  `backend/data/demo/demo-data.json`, created from `backend/seed.json` on the
  first start. Seed rows use `_issueDayOffset`, so issue dates are always
  relative to the day the store was created.
- The demo admin account is stored in `backend/data/demo/users.json` and is
  created from `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `backend/.env.demo`.
- The backend also serves the built frontend (`SERVE_FRONTEND=true`), so the
  whole demo is a single Node process on one port.
- PDF generation is fully local (PDFKit + QRCode); no external service is used.

Everything under `backend/data/` is git-ignored. Run `npm run demo:reset` (or
delete `backend/data/demo/`) to go back to the seed data.

## Change the branding

The demo is white-label: `Acme Training Center` / `ACME` /
`Acme Training Authority`. Frontend branding is compiled in at build time from
`frontend/.env` (copy `frontend/.env.example`); the PDF metadata uses
`ORG_NAME` / `ORG_AUTHORITY`. Rebuild after changing them (`npm run demo`
always rebuilds the frontend).

To change the certificate artwork, replace
`backend/src/assets/certificate_template.png` and keep it at 1900 x 1350 (or
update `POSITIONS` in `backend/src/services/pdfService.js`).

## Host the demo

The demo needs a **Node.js host** (VPS, Docker, Render/Railway/Fly.io, ...)
because creating certificates writes to a JSON file. It will **not** run on
static hosting such as GitHub Pages.

### Docker

Create a `.env` for compose from `.env.example`, set `DEMO_MODE=true`, your own
admin credentials and a random `JWT_SECRET`, then:

```bash
docker compose up -d --build
```

If the demo is reachable at a real domain, set `VERIFY_BASE_URL` (and
`FRONTEND_URL`) to that address so QR codes point to it.

### Embed it in another site

```html
<iframe
  src="https://demo.example.com/verify"
  style="width:100%;height:820px;border:0;border-radius:16px;"
  title="Certificate verification demo"
></iframe>
```

## Good to know

- The login is a simple JWT + JSON user file. It is fine for a demo, but use a
  proper identity provider before handling live records.
- `backend/.env.demo` is public. Never reuse its password or JWT secret.
