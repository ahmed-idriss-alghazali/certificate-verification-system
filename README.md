# Certificate Verification System

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-blue?logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=nodedotjs&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green)

A full-stack certificate issuance and public verification platform. Staff can
issue, edit, search and download training certificates; anyone can verify a
certificate from its ID or QR code.

The project ships in two modes:

| Mode | Storage | Credentials | Use case |
| --- | --- | --- | --- |
| **Production** | SharePoint Excel via Microsoft Graph | Azure app registration | Real deployment |
| **Demo** (`DEMO_MODE=true`) | Local JSON file + `seed.json` | None | Try it locally, demos, screenshots |

---
## Screenshot

![Verification portal](docs/screenshots/verify.png)

## How it works

```mermaid
flowchart TD
    P[Public visitor] --> SPA
    S[Staff admin] --> SPA

    subgraph APP[Single Node process]
        SPA[React + Vite frontend] --> API[Express API<br/>JWT, rate limiting]
        API --> PDF[PDF + QR generation<br/>PDFKit, QRCode]
    end

    API --> PROD[("SharePoint Excel<br/>via Microsoft Graph")]
    API -.demo mode.-> DEMO[("Local JSON<br/>seed.json")]
```

### Verification flow

```mermaid
sequenceDiagram
    actor Person as Employer or student
    participant SPA as Verify page
    participant API as Express API
    participant Store as Data store

    Person->>SPA: Enter certificate ID or scan QR
    SPA->>API: GET /api/verify/:id
    API->>Store: Look up certificate
    alt Found
        Store-->>API: Certificate record
        API-->>SPA: Valid result
    else Not found
        API-->>SPA: Not found result
    end
```

### Issuing a certificate

```mermaid
flowchart LR
    A[Staff login] --> B[JWT issued]
    B --> C[Create certificate]
    C --> D[Saved to data store]
    D --> E[Download PDF with QR code]
    E --> F[QR links to public verify page]
```
## Features

- **Public verification portal** — look up a certificate by ID, with a clear
  valid / not-found result.
- **Admin dashboard** — totals, monthly issuance trend and top programs.
- **Certificate management** — create, edit, delete, search and paginate.
- **PDF certificates** — generated on demand from a PNG template with the
  participant name, program, certificate ID and a verification QR code.
- **Reports** — filter issued certificates by date range.
- **JWT authentication** — bcrypt password hashes, role support
  (`super_admin` / `training_officer`).
- **Rate limiting & security headers** — Helmet + express-rate-limit.
- **Configurable branding** — organisation name, logo word-mark, authority and
  public URL are set with `VITE_*` environment variables.
- **Docker support** — one image builds the frontend and serves the API + SPA
  from a single Node process.

---

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, React Router, Axios, lucide-react |
| Backend | Node.js, Express 4, JWT, bcryptjs |
| Data (production) | SharePoint Excel workbook through Microsoft Graph |
| Data (demo) | Local JSON file seeded from `seed.json` |
| PDF / QR | PDFKit, QRCode, Sharp |
| Deployment | Docker / any Node.js host |

---

## Project structure

```
.
├── backend/
│   ├── src/
│   │   ├── config/          # optional SQLite config (legacy scripts)
│   │   ├── middleware/      # auth, errors, rate limiting
│   │   ├── migrations/      # optional SQLite schema
│   │   ├── routes/          # auth, certificates, reports, verify
│   │   ├── services/        # Graph client, Excel/local stores, PDF, QR
│   │   ├── assets/          # certificate template (SVG + PNG)
│   │   └── index.js         # Express app
│   ├── .env.example
│   └── seed.json            # generic demo data
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── config/branding.ts
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/api.ts
│   │   └── types/
│   ├── .env.example
│   └── index.html
├── Dockerfile
├── docker-compose.yml
├── .env.example             # Docker/compose environment
└── package.json             # convenience scripts
```

---

## Quick start (demo mode — no Microsoft account)

> **Do not open `frontend/index.html` directly in a browser.** It is the Vite
> source entry point and will show a blank page. The app must be compiled and
> served by the Node backend (or by the Vite dev server).

```bash
# 1. Install dependencies
npm run install:all

# 2. Create the backend environment file
cp backend/.env.example backend/.env
```

Edit `backend/.env` and uncomment/set:

```env
DEMO_MODE=true
SERVE_FRONTEND=true
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=ChangeMe123!
```

Then build the frontend and start the server:

```bash
npm run build
npm start
```

Open <http://localhost:3001>. The demo store is created automatically from
`backend/seed.json` on first start.

- Public portal: `/verify`
- Admin login: `/admin` → `admin@example.com` / `ChangeMe123!`
- Dashboard: `/dashboard`
- Certificates: `/certificates`
- Try a sample ID: `CERT-2026-0001`

To reset the demo, stop the server and delete `backend/demo-data.json`; it will
be re-seeded on the next start.

---

## Production setup (SharePoint + Microsoft Graph)

### 1. Create an Azure app registration

1. In the Microsoft Entra admin center, create an **App registration**.
2. Add a **client secret** and copy:
   - Application (client) ID
   - Directory (tenant) ID
   - Client secret value
3. Under **API permissions**, add the Microsoft Graph **Application**
   permission `Sites.ReadWrite.All` (or `Sites.Selected` scoped to the site).
4. Grant admin consent.

### 2. Prepare the Excel workbook

Create a workbook in SharePoint with a table named `TblCertificates` and these
columns (order is detected automatically):

| certificate_id | employee_name | program_name | issue_date | trainer_name |
| --- | --- | --- | --- | --- |

The API locates the file through `SHAREPOINT_SITE_URL` + `EXCEL_FILE_PATH`.

### 3. Configure the environment

```bash
cp backend/.env.example backend/.env
```

Set at least:

```env
NODE_ENV=production
JWT_SECRET=<long random string>
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD=<strong password>
FRONTEND_URL=https://verify.example.com
VERIFY_BASE_URL=https://verify.example.com/certificate
ORG_NAME=Your Organisation
ORG_AUTHORITY=Your Training Authority

AZURE_TENANT_ID=...
AZURE_CLIENT_ID=...
AZURE_CLIENT_SECRET=...
SHAREPOINT_SITE_URL=https://yourtenant.sharepoint.com/sites/YourSite
EXCEL_FILE_PATH=/Shared Documents/Certificates/CertificatesDB.xlsx
```

`DEMO_MODE` must be `false` (or omitted).

### 4. Build and run

```bash
npm run install:all
npm run build
npm start
```

The API starts on `http://localhost:3001` and serves the built frontend when
`SERVE_FRONTEND=true`.

---

## Branding

Branding is compiled into the frontend at **build time**. Copy
`frontend/.env.example` to `frontend/.env` and set:

```env
VITE_ORG_NAME=Acme Training Center
VITE_ORG_SHORT_NAME=ACME
VITE_PRODUCT_NAME=Verify
VITE_ORG_AUTHORITY=Acme Training Authority
VITE_PUBLIC_URL=https://verify.example.com
VITE_SUPPORT_EMAIL=support@example.com
```

Rebuild the frontend after changing these values. Backend-side names
(`ORG_NAME`, `ORG_AUTHORITY`, `VERIFY_BASE_URL`) control PDF metadata and QR
links.

---

## API overview

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/login` | — | Sign in, returns a JWT |
| `GET` | `/api/auth/me` | JWT | Current user |
| `GET` | `/api/certificates` | JWT | List/search certificates |
| `POST` | `/api/certificates` | JWT | Create a certificate |
| `PATCH` | `/api/certificates/:id` | JWT | Update a certificate |
| `DELETE` | `/api/certificates/:id` | JWT | Delete a certificate |
| `GET` | `/api/certificates/:id/pdf` | JWT | Download the PDF |
| `GET` | `/api/verify/:id` | — | Public verification |
| `GET` | `/api/reports/statistics` | JWT | Dashboard statistics |
| `GET` | `/api/reports/issued` | JWT | Date-filtered report |
| `GET` | `/api/health` | — | Health check |

Send the token as `Authorization: Bearer <token>`.

---

## Docker

```bash
cp .env.example .env
# edit .env (set JWT_SECRET, admin credentials, Azure/SharePoint or DEMO_MODE)
docker compose up -d --build
```

The app is available on <http://localhost:3001>. Persistent data lives in
`./data` (mounted at `/app/data`).

---

## Security notes

- Never commit `.env` files, `users.json`, `demo-data.json` or database files.
  They are listed in `.gitignore`.
- Replace the default admin password immediately after the first login.
- Use a long random `JWT_SECRET` in production.
- The public verification endpoint is rate-limited; adjust
  `RATE_LIMIT_WINDOW_MS` / `RATE_LIMIT_MAX` as needed.
- The included certificate template is generic. Replace
  `backend/src/assets/certificate_template.png` (and the matching `.svg`) with
  your own artwork; keep the dimensions at 1900 × 1350 or update `POSITIONS` in
  `backend/src/services/pdfService.js`.

---

## License

MIT — see `LICENSE` if included, otherwise free to adapt for your organisation.
