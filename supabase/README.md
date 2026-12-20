# Backend setup (Supabase, Vercel, Resend)

The public portfolio is static and stays on GitHub Pages. The contact form,
admin dashboard, and analytics use a Vercel serverless backend backed by
Supabase PostgreSQL and Resend email. Nothing here runs on GitHub Pages.

## 1. Create the Supabase project

1. Create a free project at <https://supabase.com> (region close to the audience).
2. Open **SQL Editor** and run `migrations/202612170001_init.sql`.
3. Copy from **Project Settings → API**:
   - Project URL → `VITE_SUPABASE_URL` (frontend, public) and `SUPABASE_URL` (server)
   - `anon` public key → `VITE_SUPABASE_ANON_KEY` (frontend, public)
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (server only - never expose it)

## 2. Create the admin account (no public registration)

1. **Authentication → Users → Add user** with the owner email and a strong password.
2. **Authentication → Providers → Email**: disable public sign-ups if the option is
   available, so no one else can create an account.
3. Copy the user's UUID and run `seed_admin.example.sql` (replace the placeholder UUID)
   in the SQL editor. This row is what the API and RLS use to authorize the admin.

Only an account whose email matches `ADMIN_EMAIL` **and** has an `admin_users` row can
use the dashboard.

## 3. Resend email

1. Create a free account at <https://resend.com>.
2. Create an API key → `RESEND_API_KEY` (server only).
3. Verify your sending domain, or use Resend's test sender for development.
4. Set `CONTACT_FROM_EMAIL` to a verified sender, e.g. `AT Tech <no-reply@yourdomain.com>`.
5. `CONTACT_TO_EMAIL` defaults to `ayaantabani606@gmail.com`.

If email fails, the message is still stored and marked `email_status = 'failed'` for the
admin.

## 4. Vercel backend environment variables

Set these in the Vercel project (never commit them):

| Variable | Purpose |
| --- | --- |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only Supabase key |
| `RESEND_API_KEY` | Resend API key |
| `CONTACT_TO_EMAIL` | Inbox receiving contact messages |
| `CONTACT_FROM_EMAIL` | Verified Resend sender |
| `ADMIN_EMAIL` | The single admin account email |
| `ALLOWED_ORIGINS` | Comma-separated frontend origins, e.g. `https://ayaantabani.github.io` |

## 5. Frontend environment variables

For the GitHub Pages build (`.env.production.local` or CI variables):

```dotenv
VITE_BASE_PATH=/AT-Tech/
VITE_API_BASE_URL=https://your-vercel-project.vercel.app
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-public-anon-key
```

`VITE_*` values are public. The anon key is designed to be public and is limited by RLS.

## 6. Security notes

- RLS is enabled on every table. Anonymous visitors have **no** direct table access.
- Public writes happen only through the API, which uses the service role server-side.
- The admin API verifies the Supabase access token, `ADMIN_EMAIL`, and the `admin_users`
  row on every request. Frontend route guards are only UX.
- No raw IP addresses are stored. Rate limiting keeps IPs in memory only.
- Page views and downloads store an optional random per-tab session id, a path, and a
  timestamp - nothing that identifies a person.
- `robots.txt` cannot block a sub-path on GitHub Pages; the admin page is protected by
  authentication instead of obscurity.

## 7. Verify the setup

Run these in the Supabase SQL editor after the migration and admin seed:

```sql
-- Tables exist
select table_name from information_schema.tables
where table_schema = 'public'
  and table_name in ('admin_users','contact_messages','project_downloads','page_views');

-- RLS is enabled everywhere
select tablename, rowsecurity from pg_tables
where schemaname = 'public'
  and tablename in ('admin_users','contact_messages','project_downloads','page_views');

-- Policies exist for admins only
select tablename, policyname, roles, cmd from pg_policies where schemaname = 'public';

-- Anonymous must have no table privileges (expect zero rows)
select table_name, privilege_type from information_schema.role_table_grants
where table_schema = 'public' and grantee = 'anon';

-- Exactly one admin mapping
select user_id, email from public.admin_users;
```

Also verify the anon key cannot read private data (expect an empty array or an
error, never rows):

```bash
curl "https://<project>.supabase.co/rest/v1/contact_messages?select=*" \
  -H "apikey: <anon key>" -H "Authorization: Bearer <anon key>"
```

## 8. Local backend development

```bash
npm install -g vercel      # once
vercel dev                 # runs api/ at http://localhost:3000
```

Then run the frontend with `VITE_API_BASE_URL=http://localhost:3000 npm run dev`.
The Vite dev server proxies `/api` to `localhost:3000` as a convenience.

Without Supabase/Resend credentials the backend returns honest `503` responses and the
UI reports them; it never fakes success.
