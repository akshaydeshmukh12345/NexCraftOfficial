# NexCraftOfficial — Production Deployment Guide

This guide covers preparing and deploying **NexCraftOfficial** without modifying existing database records or executing any live deployment automatically.

## 1. Hosting Architecture

| Component | Directory | Primary Platform | Secondary / Retained Config | Runtime / Build |
| :--- | :--- | :--- | :--- | :--- |
| Public Website (Client) | `client/` | **AWS Amplify Hosting** | [`client/vercel.json`](client/vercel.json) (retained) | Static SPA (Vite + React) |
| Studio Console (Admin) | `admin/` | **AWS Amplify Hosting** (separate app) | [`admin/vercel.json`](admin/vercel.json) (retained) | Static SPA (Vite + React) |
| Backend API | `server/` | **Render** (Web Service) | — | Node.js (Express) |
| Database | — | **MongoDB Atlas** | — | Managed MongoDB (2 logical DBs) |

### Repository Build & Header Files
- [`amplify.yml`](amplify.yml) — Monorepo build specification (`applications:` syntax) defining both `appRoot: client` and `appRoot: admin`.
- [`customHttp.yml`](customHttp.yml) — Shared AWS Amplify custom HTTP response headers for both apps (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and immutable `/assets/*` caching).
- [`client/vercel.json`](client/vercel.json) & [`admin/vercel.json`](admin/vercel.json) — Retained intentionally for optional Vercel compatibility. AWS Amplify ignores `vercel.json`.

---

## 2. Public Client Deployment (`client/` on AWS Amplify Hosting)

Create an Amplify Hosting app connected to the repository:

- **Monorepo App Root (`AMPLIFY_MONOREPO_APP_ROOT`)**: `client`
- **Install Command** (in [`amplify.yml`](amplify.yml)): `npm ci --cache .npm --prefer-offline`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Lockfile Status**: `client/package.json` and `client/package-lock.json` are in sync (`npm ci` ready).
- **Environment Variables** (Amplify Console → App settings → Environment variables):
  - `AMPLIFY_MONOREPO_APP_ROOT` = `client`
  - `VITE_API_BASE_URL` = `https://<your-render-backend-domain>` (no trailing slash)

### SPA Fallback Rewrite Rule (Required in Amplify Console)
AWS Amplify configures SPA rewrites in **Hosting → Rewrites and redirects** (not in `amplify.yml`). Add:

- **Source address**: `</^[^.]+$|\.(?!(css|gif|ico|jpg|jpeg|js|mjs|png|txt|svg|woff|woff2|ttf|map|json|webp|xml)$)([^.]+$)/>`
- **Target address**: `/index.html`
- **Type**: `200 (Rewrite)`

---

## 3. Admin Panel Deployment (`admin/` on AWS Amplify Hosting)

Create a **second, separate** Amplify Hosting app connected to the same repository:

- **Monorepo App Root (`AMPLIFY_MONOREPO_APP_ROOT`)**: `admin`
- **Install Command** (in [`amplify.yml`](amplify.yml)): `npm ci --cache .npm --prefer-offline`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Lockfile Status**: `admin/package.json` and `admin/package-lock.json` are in sync (`npm ci` ready).
- **Environment Variables** (Amplify Console → App settings → Environment variables):
  - `AMPLIFY_MONOREPO_APP_ROOT` = `admin`
  - `VITE_API_BASE_URL` = `https://<your-render-backend-domain>` (no trailing slash)
  - `VITE_PUBLIC_SITE_URL` = `https://<your-public-client-domain>` (no trailing slash)

### SPA Fallback Rewrite Rule (Required in Amplify Console)
Add the same `200 (Rewrite)` rule as the client app so refreshes on `/login`, `/enquiries/:id`, `/projects/:id`, etc. serve `/index.html`:

- **Source address**: `</^[^.]+$|\.(?!(css|gif|ico|jpg|jpeg|js|mjs|png|txt|svg|woff|woff2|ttf|map|json|webp|xml)$)([^.]+$)/>`
- **Target address**: `/index.html`
- **Type**: `200 (Rewrite)`

### Admin No-Index Protection (Amplify Monorepo Caveat)
In AWS Amplify **monorepo mode**, a root [`customHttp.yml`](customHttp.yml) applies to **both** connected apps and overrides Console-configured headers. Putting `X-Robots-Tag: noindex, nofollow` in the root file would accidentally de-index the public client website.

Admin search-engine blocking is preserved via:
1. `<meta name="robots" content="noindex, nofollow" />` in [`admin/index.html`](admin/index.html).
2. [`admin/public/robots.txt`](admin/public/robots.txt) (`User-agent: *` / `Disallow: /`).
3. *Optional HTTP header enforcement*: If you strictly require the `X-Robots-Tag: noindex, nofollow` **HTTP header** on Amplify, either deploy `admin/` from a separate repository with its own `customHttp.yml`, or remove the root `customHttp.yml` and configure per-app headers separately inside each Amplify app's **Hosting → Custom headers** console.

---

## 4. Backend Deployment (`server/` on Render)

- **Root Directory**: `server`
- **Environment**: Node
- **Build Command**: `npm ci`
- **Start Command**: `npm start` (`node server.js`)
- **Health Check Path**: `/api/health`
- **Plan-Dependent Considerations**:
  - **Render Free Tier**: Spins down after inactivity (~30–50s cold start) and has ephemeral local disk.
  - **Render Paid Tier**: Always-on service, zero-downtime rolling deploys, and static outbound IP add-on options.

---

## 5. MongoDB Atlas Configuration

NexCraft uses **two logical databases** on the same MongoDB Atlas cluster:
1. **Primary database** (configured in `MONGO_URI`): stores `admins`, `enquiries`, `contactmessages`, `services`, `portfolioprojects`, `testimonials`, `faqs`, `privacypolicies`, `admininvitations`, `signupotps`, etc.
2. **Workspace database** (configured via `WORKSPACE_MONGO_DB_NAME`, default `nexcraft_workspace`, must match `^nexcraft_workspace(_[a-z0-9_]+)?$`): stores `clients`, `projects`, `teammembers`, `adminactivities`, `workspace_metadata`.

### Atlas Setup Steps
1. Create or reuse a MongoDB Atlas cluster (M0 Free Tier or higher).
2. Create a dedicated database user with **readWrite** permissions on both the primary database and `nexcraft_workspace`.
3. Configure **Network Access (IP Access List)**:
   - Render Free/Starter plans use dynamic outbound IPs. Allow Render's outbound IP ranges or temporarily `0.0.0.0/0` protected by strong SCRAM-SHA-256 credentials and TLS.
   - *Plan-dependent*: Static outbound IPs on Render require a paid plan or static IP add-on.
4. Set `MONGO_URI` using `mongodb+srv://...` with `?retryWrites=true&w=majority`.
5. **DNS Note**: Leave `MONGODB_DNS_SERVERS` unset on Render so the platform resolver is used unless SRV lookup errors occur.

### Connection Pool Sizing & Atlas Risks
Both [`server/config/db.js`](server/config/db.js) and [`server/config/workspaceDb.js`](server/config/workspaceDb.js) open separate Mongoose connections, each defaulting to `maxPoolSize=20`, `minPoolSize=2`, `socketTimeoutMS=45000`:
- **Per Render instance**: `2 × 20 = 40` max connections (`4` min idle).
- **Rolling deploy overlap**: temporarily `2 × 40 = 80` max connections.
- **Atlas M0 risk**: M0 allows **500** total cluster connections shared across all apps, scripts, and tooling.
- **Recommendation for Atlas M0**: Set `MONGO_MAX_POOL_SIZE=10` and `MONGO_MIN_POOL_SIZE=0` in Render environment variables (`2 × 10 = 20` max per instance, zero idle sockets). Both `db.js` and `workspaceDb.js` now parse `MONGO_MIN_POOL_SIZE=0` properly.

---

## 6. Required Environment Variables

### Backend (`server/` on Render)
| Variable | Required | Production Notes |
| :--- | :--- | :--- |
| `NODE_ENV` | Yes | `production` |
| `PORT` | Render sets automatically | Fallback `5000` |
| `MONGO_URI` | Yes | `mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/<db>?retryWrites=true&w=majority` |
| `WORKSPACE_MONGO_DB_NAME` | Recommended | `nexcraft_workspace` |
| `MONGO_MAX_POOL_SIZE` | Recommended (M0) | `10` (default `20` per connection; 2 connections total) |
| `MONGO_MIN_POOL_SIZE` | Recommended (M0) | `0` (default `2` per connection; 2 connections total) |
| `JWT_SECRET` | Yes | Random >= 32-char secret (placeholder rejected in production) |
| `JWT_EXPIRES_IN` | No | `7d` |
| `OTP_HASH_SECRET` | Recommended | Separate random secret for email OTP HMACs |
| `INVITATION_HASH_SECRET` | Recommended | Separate random secret for invitation token HMACs |
| `CLIENT_URL` | Yes (in prod) | Comma-separated exact Amplify / custom origins (e.g. `https://main.<client-id>.amplifyapp.com,https://nexcraft.example.com`) |
| `ADMIN_URL` | Yes (for admin) | Comma-separated exact Admin Amplify / custom origins (e.g. `https://main.<admin-id>.amplifyapp.com,https://admin.nexcraft.example.com`) |
| `SMTP_HOST` | For email/OTP | e.g. `smtp.gmail.com` |
| `SMTP_PORT` | For email/OTP | `587` |
| `SMTP_USER` | For email/OTP | SMTP username |
| `SMTP_PASS` | For email/OTP | SMTP App Password |
| `EMAIL_FROM` | For email/OTP | `NexCraft Console <no-reply@example.com>` |
| `ENQUIRY_NOTIFY_TO` | Optional | Team notification email |
| `MONGODB_DNS_SERVERS` | Optional | Leave unset on Render unless SRV lookups fail |
| `MONGODB_DNS_RESULT_ORDER` | Optional | Leave unset on Render unless needed |

### Public Client (`client/` on AWS Amplify)
- `AMPLIFY_MONOREPO_APP_ROOT=client`
- `VITE_API_BASE_URL=https://<your-render-backend-domain>`

### Admin Panel (`admin/` on AWS Amplify)
- `AMPLIFY_MONOREPO_APP_ROOT=admin`
- `VITE_API_BASE_URL=https://<your-render-backend-domain>`
- `VITE_PUBLIC_SITE_URL=https://<your-public-client-domain>`

> **Note**: Vite bakes `VITE_*` variables into the static bundle at **build time**. Any change to `VITE_API_BASE_URL` or `VITE_PUBLIC_SITE_URL` in Amplify Console requires triggering a new Amplify build/redeploy.

---

## 7. CORS and Amplify Domain Configuration

- [`server/app.js`](server/app.js) enables `cors({ origin: config.clientOrigins, credentials: true })`.
- [`server/config/env.js`](server/config/env.js) merges comma-separated origins from `CLIENT_URL` and `ADMIN_URL`, strips trailing slashes, and deduplicates via `Set`.
- Both future AWS Amplify domains (default `https://<branch>.<app-id>.amplifyapp.com` URLs and any custom domains) are supported by adding them as comma-separated values.
- Never use a wildcard `*` with `credentials: true`. Always use exact `https://` origins.
- In production (`NODE_ENV=production`), `assertEnv()` refuses to start if `CLIENT_URL` is empty. Ensure `ADMIN_URL` is also set so the Admin Panel is not blocked by CORS.

---

## 8. Build, Start, and Verification Commands

- **Client**: `cd client && npm ci && npm run build`
- **Admin**: `cd admin && npm ci && npm run build`
- **Server**: `cd server && npm ci && npm start` *(after regenerating `server/package-lock.json`)*
- **Server Tests (no DB)**: `cd server && node --test tests/admin-authorization.test.js tests/admin-invitations.test.js tests/admin-login.test.js tests/admin-mfa.test.js tests/admin-private-access.test.js tests/owner-bootstrap.test.js tests/signup-email-only.test.js tests/signup-otp.test.js tests/workspace-validation.test.js`
- **Admin Tests**: `cd admin && node --test tests/session-policy.test.js`

---

## 9. Health-Check Verification

- **Endpoint**: `GET https://<backend-domain>/api/health`
- **Expected Response (HTTP 200)**:
  ```json
  {
    "success": true,
    "message": "Server is healthy",
    "uptime": 123,
    "database": "connected",
    "timestamp": "..."
  }
  ```

---

## 10. Deployment Verification Checklist

- [ ] Backend `/api/health` returns HTTP 200 with `"database": "connected"`.
- [ ] Public client loads from its Amplify URL with zero console/CORS errors.
- [ ] Refreshing nested client routes (`/services/web-development`, `/start-a-project`) returns HTTP 200 (not 404).
- [ ] Public enquiry (`POST /api/enquiries`) and contact (`POST /api/contact`) forms submit cleanly.
- [ ] Admin console loads from its separate Amplify URL; refreshing `/login`, `/enquiries`, `/projects` returns HTTP 200.
- [ ] Admin `robots.txt` (`/robots.txt`) returns `Disallow: /` and `<meta name="robots" content="noindex, nofollow" />` is present; public client remains indexable.
- [ ] Owner login succeeds and `/api/admin/*` responses return `Cache-Control: no-store`.
- [ ] Security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`) are present on both Amplify apps; immutable `Cache-Control` applies to `/assets/*`.

---

## 11. Rollback Considerations

- **AWS Amplify (Client & Admin)**: In Amplify Console → **Deployments**, select the previous successful build and choose **Redeploy this version**.
- **Render (Backend)**: Redeploy the previous commit/build from the Render Deploys dashboard.
- **Database**: Avoid destructive schema/index drops during deploys so backend rollbacks remain backward-compatible.

---

## 12. Backup and Recovery Considerations

- **MongoDB Atlas**:
  - *M0 Free Tier*: Automated continuous/cloud backups are **not** included; run periodic `mongodump` exports of both the primary DB and `nexcraft_workspace` to encrypted storage before major releases.
  - *M10+ Paid Tiers*: Enable Atlas Cloud Backups with point-in-time recovery.
- **Admin Workspace CSV Exports**: `/api/admin/workspace/{clients,projects,team}/export.csv` provide quick operational snapshots.
