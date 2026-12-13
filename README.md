# One Act One Win Foundation — website and admin portal

One Next.js app with two sections:

- **The public website** (`src/app/(site)`): home, about and governance, programs, where we work,
  get involved, news and stories, contact, donate.
- **The admin portal** (`src/app/admin`): dashboard, donations, monthly gifts, volunteers, enquiries,
  subscribers, website content, settings, users.

Frappe holds the data, the business logic, sign-in and permissions, in the `one_act_one_win` module
of the `quality_care` app. This app never talks to the database: it calls the module's API from the
server only, so the browser never sees Frappe.

## Running it

```bash
cp .env.example .env.local   # then fill it in
npm install
npm run dev                  # http://localhost:3210
```

`.env.local`:

| Name | What it is |
|---|---|
| `FRAPPE_URL` | Where this server reaches Frappe, e.g. `http://127.0.0.1:8000` |
| `FRAPPE_SITE` | The Frappe site name |
| `OAOW_FRONTEND_KEY` | Must match `oaow_frontend_key` in the site's `site_config.json` |
| `SITE_URL` | This website's public address |
| `SESSION_SECRET` | Encrypts the admin session cookie: `openssl rand -base64 32` |
| `SESSION_COOKIE_SECURE` | `false` only when serving a production build over plain http |

Sign in to the portal at `/admin` with an account that holds an OAOW role (or Administrator).

## How it fits together

- `src/lib/frappe.ts`: every call to Frappe. Public calls send the shared key and the visitor's IP;
  admin calls send the signed-in person's Bearer token.
- `src/lib/public-data.ts`: public content, cached with `"use cache"` and tagged `oaow`. Saving
  anything in the portal calls `updateTag("oaow")`, so visitors see changes straight away.
- `src/proxy.ts`: guards `/admin`, and refreshes the Frappe token before it expires.
- `src/lib/session.ts`: the admin session is the Frappe tokens, encrypted (A256GCM) in an httpOnly cookie.
- `src/app/media/[...path]`: serves Frappe's public `/files` to browsers. Private files are refused.
- `src/app/admin/upload`, `src/app/admin/export/[kind]`: photo and document uploads, and CSV exports.

## Design

Colours come from the logo (navy, green, lime, blue, gold). Headings are Montserrat and body text is
Inter, bundled in `src/fonts` so builds don't depend on Google Fonts. Corners are square throughout.
Until the Foundation supplies photos, brand artwork stands in: the site never uses stock photos.
The Kenya map is drawn from real county boundaries (`src/components/site/kenya-shapes.ts`).

## Checks

```bash
npm run typecheck
npm run lint
npm run build
```
