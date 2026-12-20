# Backend architecture

The public portfolio stays static on GitHub Pages. A Vercel serverless backend
handles contact delivery, the admin dashboard, and privacy-conscious analytics.

```
GitHub Pages (React SPA)  ->  Vercel functions (/api/*)  ->  Supabase PostgreSQL
                                        |                ->  Supabase Auth
                                        ->  Resend (email)
```

- Frontend: React + TypeScript + Vite + React Router (BrowserRouter).
- Backend: TypeScript Vercel functions in `api/`.
- Database/Auth: Supabase PostgreSQL with Row Level Security.
- Email: Resend HTTP API.
- Secrets live only in Vercel environment variables.

## API endpoints

All responses use `{ ok: true, data }` or `{ ok: false, error: { code, message, fields? } }`.

| Endpoint | Method | Auth | Purpose |
| --- | --- | --- | --- |
| `/api/contact` | POST | Public (rate limited, honeypot) | Validate, store in `contact_messages`, email via Resend |
| `/api/track/pageview` | POST | Public (rate limited) | Store an anonymous page view |
| `/api/track/download` | POST | Public (rate limited) | Store a ZIP download event (`initiated`) |
| `/api/admin/me` | GET | Admin bearer token | Verify the signed-in admin |
| `/api/admin/stats` | GET | Admin | Dashboard totals, charts, recent activity |
| `/api/admin/messages` | GET | Admin | Paginated messages with status/search/date filters |
| `/api/admin/messages/:id` | PATCH | Admin | Mark a message read/unread |
| `/api/admin/messages/:id` | DELETE | Admin | Delete a message |
| `/api/admin/downloads` | GET | Admin | Download events + daily/weekly/monthly/project stats |
| `/api/admin/downloads/export` | GET | Admin | CSV export of filtered download events |
| `/api/admin/analytics` | GET | Admin | Visits, popular pages, project popularity, trends |

Admin requests use `Authorization: Bearer <Supabase access token>`. The API
verifies the token with Supabase, checks `ADMIN_EMAIL`, and checks the
`admin_users` mapping on every request.

## Database

Migration: `supabase/migrations/202612170001_init.sql`.

| Table | Purpose |
| --- | --- |
| `admin_users` | Maps Supabase Auth users allowed to administer the site |
| `contact_messages` | Contact submissions + email delivery status |
| `project_downloads` | ZIP download events (project, status, session id, timestamp) |
| `page_views` | Anonymous page views (path, project slug, session id, timestamp) |

RLS is enabled on every table. Anonymous visitors have no direct access; the API
writes with the service role. Authenticated admins can read rows only when
`public.is_admin()` is true for their `auth.uid()`.

No raw IP addresses are stored. The optional `session_id` is a random per-tab
UUID kept in `sessionStorage`.

## Environment variables

Frontend (public, GitHub Pages):

```dotenv
VITE_BASE_PATH=/AT-Tech/
VITE_API_BASE_URL=https://your-vercel-project.vercel.app
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-public-anon-key
```

Backend (Vercel only):

```dotenv
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
RESEND_API_KEY=
CONTACT_TO_EMAIL=ayaantabani606@gmail.com
CONTACT_FROM_EMAIL=
ADMIN_EMAIL=ayaantabani606@gmail.com
ALLOWED_ORIGINS=https://ayaantabani.github.io
```

## Security notes

- Service-role and Resend keys never reach the browser.
- `VITE_*` values are public by definition.
- Admin routes are protected by the API even if the frontend route guard is bypassed.
- Rate limiting is in-memory per warm serverless instance (basic abuse protection).
- Contact submissions are deduplicated in a five-minute window.
- Email failure keeps the message in the database with `email_status = 'failed'`.
- Download tracking records an initiated link click, never a completed download.

## Local development

```bash
vercel dev                          # API on http://localhost:3000
npm run dev                         # frontend on http://localhost:5173 (proxies /api)
```

Without Supabase/Resend credentials the API returns `503` and the UI reports it;
nothing fakes success.

## Deployment

Step-by-step setup with verification and rollback: `docs/DEPLOYMENT.md`.

1. **GitHub Pages** - public site only (see README). Add the public build values
   (`VITE_API_BASE_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) as GitHub
   Actions repository variables; never add server secrets there.
2. **Vercel** - import the repository, set the backend environment variables, and
   keep the default Vite build settings. `vercel.json` rewrites SPA routes while
   leaving `/api/*` alone.
3. **Supabase** - run the migration, create the admin user, insert the
   `admin_users` row (see `supabase/README.md`).
4. **Resend** - verify a sender and create an API key.

No deployment is performed by this repository automatically.

## Testing

`npm run check` includes `npm run typecheck:api` and the Vitest suite. Backend
tests cover validation, analytics aggregation, rate limiting, authorization
helpers, CSV escaping, and email delivery with a mocked provider.
