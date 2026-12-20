# Deployment guide

End-to-end setup for the AT Tech portfolio: GitHub Pages frontend, Vercel
backend, Supabase database/auth, and Resend email.

Nothing here is deployed automatically. All external accounts and credentials
are created by the owner.

## 1. Overview

| Piece | Service | URL |
| --- | --- | --- |
| Public frontend | GitHub Pages | https://ayaantabani.github.io/AT-Tech/ |
| Backend API | Vercel | `https://<project>.vercel.app` |
| Database + Auth | Supabase | `https://<project>.supabase.co` |
| Email | Resend | API only |

Repository: `AT-Tech` · Branch: `main` · Base path: `/AT-Tech/`.

## 2. Supabase project setup

1. Sign in at <https://supabase.com> and create a project (free tier is enough).
2. **Project Settings → API** shows:
   - **Project URL** → `VITE_SUPABASE_URL` (public) and `SUPABASE_URL` (server)
   - **anon public key** → `VITE_SUPABASE_ANON_KEY` (public, protected by RLS)
   - **service_role key** → `SUPABASE_SERVICE_ROLE_KEY` (**server only**, never in the frontend or Git)
3. Do not put any real key in `.env.example`, README, or a commit.

## 3. Database migration

1. Open **SQL Editor** in Supabase.
2. Paste and run `supabase/migrations/202612170001_init.sql`.
3. The migration creates `admin_users`, `contact_messages`, `project_downloads`,
   `page_views`, enables RLS, and creates the admin-only policies.

## 4. Admin account creation

1. **Authentication → Users → Add user** with `ayaantabani606@gmail.com`.
2. Choose a strong password yourself in the Supabase dialog. Never share it or
   commit it. Supabase stores only its hash.
3. **Authentication → Providers → Email**: disable public sign-ups so no one
   else can create an account.
4. Copy the new user's UUID from the Users table.
5. Edit `supabase/seed_admin.example.sql`, replace the placeholder UUID, and run
   it in the SQL editor. It inserts the `admin_users` mapping.

The admin API requires **both** `ADMIN_EMAIL` and the `admin_users` row.

## 5. Resend configuration

1. Create an account at <https://resend.com>.
2. Add and verify a sending domain, or use the provider's test sender while
   developing.
3. Create an API key → `RESEND_API_KEY` (server only).
4. Set `CONTACT_FROM_EMAIL` to a verified sender such as
   `AT Tech <no-reply@yourdomain.com>`.
5. `CONTACT_TO_EMAIL` defaults to `ayaantabani606@gmail.com`.

Email delivery is only confirmed when a real message is received. Until then
the admin UI shows `pending`/`failed` statuses honestly.

## 6. Vercel setup

1. Import the GitHub repository at <https://vercel.com>.
2. Framework preset: **Vite**. Build command `npm run build`, output `dist`.
3. Functions in `api/` deploy automatically. `vercel.json` rewrites SPA routes
   while leaving `/api/*` intact.
4. Add the environment variables in **Project Settings → Environment Variables**
   (Production and Preview) from section 7.
5. Deploy and note the project URL. It is needed for `VITE_API_BASE_URL`.

The Vercel CLI is optional. `vercel dev` (after `npm i -g vercel`) is the easiest
way to run the API locally on port 3000; the Vite dev server proxies `/api`.

## 7. Environment variables

**Frontend build values (public).** Configure as GitHub repository variables
(Settings → Secrets and variables → Actions → Variables), or in
`.env.local` for local builds.

```dotenv
VITE_BASE_PATH=/AT-Tech/
VITE_API_BASE_URL=https://<your-vercel-project>.vercel.app
VITE_SUPABASE_URL=https://<project>.supabase.co
VITE_SUPABASE_ANON_KEY=<public anon key>
```

**Backend values (server only).** Configure only in Vercel:

```dotenv
SUPABASE_URL=https://<project>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<service role key>
RESEND_API_KEY=<resend key>
CONTACT_TO_EMAIL=ayaantabani606@gmail.com
CONTACT_FROM_EMAIL=AT Tech <no-reply@yourdomain.com>
ADMIN_EMAIL=ayaantabani606@gmail.com
ALLOWED_ORIGINS=https://ayaantabani.github.io
```

`ALLOWED_ORIGINS` must be the exact frontend origin (scheme + host, no path).
Multiple origins are comma-separated.

## 8. GitHub repository setup

1. Create the public repository `AT-Tech` under `ayaantabani`.
2. Push `main` (only after the owner approves the commit).
3. Add the public build values as **Actions variables**:
   `VITE_API_BASE_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
4. Never add server secrets to GitHub Actions variables or secrets for this
   frontend build. They belong to Vercel.

## 9. GitHub Pages setup

1. Repository **Settings → Pages → Source: GitHub Actions**.
2. The workflow `.github/workflows/deploy.yml` runs `npm ci`, `npm run check`,
   the `/AT-Tech/` build, and deploys `dist`.
3. Confirm `public/.nojekyll` is in the artifact.
4. Deep links are restored by `public/404.html` + the inline restore script.
5. After deployment, check the site, the sitemap, and the OG image URLs.

## 10. Frontend/backend connection

- `VITE_API_BASE_URL` points at the Vercel deployment.
- `ALLOWED_ORIGINS` on Vercel must include `https://ayaantabani.github.io`.
- The contact form posts to `${VITE_API_BASE_URL}/api/contact`.
- Admin API calls attach the Supabase access token; Vercel verifies it on every
  request.
- Page views and download attempts post to the tracking endpoints; failures
  never block navigation or downloads.

## 11. Final production testing

1. Submit the contact form from the deployed site → success message.
2. Check the Supabase `contact_messages` row and `email_status`.
3. Confirm the email arrived at `ayaantabani606@gmail.com`.
4. Sign in at `/admin` → dashboard cards show real counts.
5. Send a test message, mark it read, then delete it.
6. Click a project ZIP download → a `project_downloads` row is created.
7. Visit several pages → `page_views` rows appear.
8. Export downloads as CSV from the admin page.
9. Open a project deep link directly and refresh it.
10. Repeat key flows at mobile width.
11. Call an admin endpoint without a token and confirm a `401`:
    `curl https://<backend>/api/admin/messages` → `401`.

## 12. Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| `503 backend_not_configured` | Supabase env vars missing on Vercel |
| Contact saved, no email | `RESEND_API_KEY`/`CONTACT_FROM_EMAIL` missing or domain unverified |
| `403 forbidden` in admin | Email mismatch with `ADMIN_EMAIL` or missing `admin_users` row |
| Browser CORS error | `ALLOWED_ORIGINS` missing the exact frontend origin |
| Admin notice "needs configuration" | `VITE_SUPABASE_*` missing at build time |
| Blank site on GitHub Pages | Build without `VITE_BASE_PATH=/AT-Tech/` |
| Deep link 404 | `404.html` missing from the build or JavaScript disabled |
| Login loop | Wrong Supabase URL/anon key, or session expired |

## 13. Rollback and recovery

- **Source backup:** a pre-backend copy exists under the OpenCode temp folder
  (`at-tech-backup-20261217-154916`). Never delete it.
- **Git:** nothing is committed yet. After publication, revert a bad deploy with
  a new revert commit (never force-push).
- **Vercel:** roll back to a previous deployment in the dashboard.
- **GitHub Pages:** re-run an earlier successful workflow or revert the commit.
- **Supabase:** the migration is additive. Restore the project from its built-in
  backups if data is damaged; do not drop tables in production.
- **Secrets:** if a key leaks, rotate it in Supabase/Resend, then update Vercel.
