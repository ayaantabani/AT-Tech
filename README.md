# AT Tech - Ayaan Tabani Portfolio

A multi-page professional portfolio for **AT Tech**, the software development practice of
Ayaan Tabani. Built with React, TypeScript, Vite, Tailwind CSS, and React Router.

**Live site:** not deployed yet. Replace the placeholders below before publishing.

## Pages

| Route                  | Page                                                                                   |
| ---------------------- | -------------------------------------------------------------------------------------- |
| `/`                    | Home - hero, introduction, selected skills, featured project and services, contact CTA |
| `/about`               | About - profile, learning journey, education timeline, experience, achievements        |
| `/skills`              | Skills - six categories with owner-confirmed proficiency levels                        |
| `/services`            | Services - 20 configurable service cards and the six-step working process              |
| `/projects`            | Projects - public project cards                                                        |
| `/projects/:slug`      | Project detail - purpose, features, stack, challenges, screenshots, links              |
| `/contact`             | Contact - email, mobile (plain text), GitHub, extended inquiry form                    |
| `/admin`               | Private admin dashboard - overview, messages, downloads, analytics (Supabase Auth)      |
| `*`                    | Custom 404 page                                                                        |

Every page has its own layout and purpose while sharing one header, footer, theme system,
and design language.

## Highlights

- Multi-page routing with React Router, active navigation states, and scroll reset.
- Responsive layouts for desktop, tablet, and mobile.
- Light and dark themes, applied before first paint and saved in `localStorage`.
- Accessible navigation: skip link, focus-trapped mobile menu, Escape to close, visible
  focus styles, labelled form errors, reduced-motion support.
- Honest content only: no invented jobs, clients, certificates, skill percentages, or
  completed-feature claims. Unconfirmed details are marked as placeholders.
- All personal and professional content lives in typed configuration files.
- Contact form with client-side validation, spam guards (honeypot + minimum submit
  time), and two delivery modes: backend endpoint or email draft fallback.
- Optional full-stack backend in `api/` (Vercel + Supabase + Resend) that keeps
  credentials out of the browser.
- Private admin dashboard at `/admin` with contact management, download tracking, and
  first-party analytics, protected by Supabase Auth and server-side authorization.
- Per-page SEO metadata, sitemap, robots file, and a custom 404.
- 137 automated tests covering validation, forms, routing, accessibility structure,
  themes, projects, services, skills, backend helpers, and the admin shell.

## Tech stack

| Area     | Choice                                               |
| -------- | ---------------------------------------------------- |
| UI       | React 19 + TypeScript 5.9                             |
| Routing  | React Router 7                                       |
| Build    | Vite 8                                               |
| Styling  | Tailwind CSS 3.4 + custom CSS tokens                  |
| Icons    | Lucide React (with custom GitHub/LinkedIn marks)      |
| Fonts    | Self-hosted Inter Variable and Space Grotesk Variable |
| Backend  | Vercel serverless functions (TypeScript)              |
| Database | Supabase PostgreSQL with Row Level Security           |
| Auth     | Supabase Auth (admin only, no public registration)    |
| Email    | Resend HTTP API                                      |
| Testing  | Vitest 5, Testing Library, jsdom                      |
| Linting  | ESLint 9, typescript-eslint, jsx-a11y, React Hooks    |

No animation, state-management, or UI framework is used.

## Requirements

- Node.js 22.12+ or 24 LTS
- npm 10+

## Getting started

```bash
npm install
npm run dev
```

Open <http://localhost:5173>.

### Scripts

| Command              | Purpose                                              |
| -------------------- | ---------------------------------------------------- |
| `npm run dev`        | Start the Vite development server with HMR           |
| `npm run build`      | Type-check and create the production build in `dist` |
| `npm run preview`    | Serve the production build locally                   |
| `npm run typecheck`  | Run TypeScript project checks                        |
| `npm run typecheck:api` | Type-check the Vercel backend functions           |
| `npm run lint`       | Run ESLint across the repository                     |
| `npm run test`       | Run the Vitest suite once                            |
| `npm run test:watch` | Run Vitest in watch mode                             |
| `npm run check`      | Typecheck, lint, test, and build in sequence          |

## Project structure

```text
.github/                 GitHub Actions workflow for GitHub Pages
api/                     Vercel serverless backend
  _lib/                  Shared server helpers (env, auth, HTTP, validation, analytics)
  admin/                 Protected admin endpoints
  track/                 Public page-view and download tracking
  _legacy/               Previous contact function, kept for reference (not routed)
docs/                    Backend documentation
public/                  Favicons, OG image, manifest, robots, sitemap, 404
supabase/                SQL migration, admin seed example, backend setup guide
src/
  admin/                 Private admin dashboard (auth, API client, pages)
  assets/                Profile placeholder artwork and project screenshots
  components/
    contact/             Contact form
    layout/              Header, mobile menu, footer, back-to-top, scroll reset
    projects/            Project card and media placeholder
    seo/                 Page-specific metadata
    services/            Service card
    skills/              Skill card
    ui/                  Buttons, logo, icons, reveal, page hero, CTA band, theme toggle
  config/                All editable content (see below)
  hooks/                 Theme, in-view reveal, focus trap, scroll lock, page views
  lib/                   Analytics tracking helpers
  pages/                 One component per public route
  sections/              Home hero and the process section
  styles/                Tailwind entry, design tokens, component utilities
  types/                 Shared TypeScript interfaces
  utils/                 Validation, mailto builder, environment, class names
tests/                   Vitest unit, component, routing, backend, and a11y tests
```

## Configuration

Update content in `src/config/` rather than editing page markup.

| File               | Controls                                                                     |
| ------------------ | ---------------------------------------------------------------------------- |
| `site.ts`          | Brand, owner, role, hero copy, contact copy, navigation, page-title helper   |
| `social-links.ts`  | GitHub/LinkedIn URLs, WhatsApp number and message, optional location         |
| `about.ts`         | About copy, focus areas, principles, learning journey                         |
| `education.ts`     | Education timeline records                                                   |
| `experience.ts`    | Employment, internships, freelance, and independent records                  |
| `achievements.ts`  | Achievements and certificates                                                |
| `skills.ts`        | Skill categories and per-skill proficiency levels                            |
| `services.ts`      | Service catalog, deliverables, availability, visibility                      |
| `projects.ts`      | Public projects, links, screenshots, features, challenges                    |
| `contact.ts`       | Project type and budget options for the form                                  |
| `process.ts`       | The six-step working process                                                 |

### Placeholders that need owner input

- `site.ts`: contact email and mobile are configured; update `url` if the deployment domain changes.
- `social-links.ts`: LinkedIn URL (hidden until provided), WhatsApp number, optional location.
- `skills.ts`: proficiency levels are `null` ("To confirm") until set to
  `beginner`, `learning`, `intermediate`, or `advanced`.
- `projects.ts`: live demo URLs (none published) and the AT Tech Portfolio repository link.
- `achievements.ts`: currently empty.
- `education.ts`: institution names, dates, and results for the education records.
- Profile portrait (`src/assets/profile-placeholder.svg`) and project screenshots.

### Project links and downloads

Each entry in `projects.ts` keeps three destinations separate: `links.github`, `links.live`, and
`download`. Leave any of them empty to hide the action instead of showing a dead link.
`repositoryNote` should state what the repository actually contains (for example
"Full source available" or "ZIP archive only"), and `download.fileName` must match the archive
name exactly - spaces are URL-encoded in the download URL. Live demo buttons appear only when a
real deployed demo exists.

## Contact delivery architecture

The browser never holds email credentials. There are two supported modes:

1. **Form endpoint (recommended).** Set `VITE_CONTACT_ENDPOINT` to a trusted form
   service (for example a Formspree endpoint) or to the included serverless function
   (`/api/contact`). The form POSTs JSON and shows success only after the service
   confirms it.
2. **Email draft fallback.** With no endpoint, submitting opens a pre-filled draft in
   the visitor's email app. The page states clearly that the website did not send
   anything. If the contact address is still a placeholder, the form refuses instead of
   opening a draft to nowhere.

The backend (`api/contact.ts`) adds server-side validation, a honeypot check,
best-effort rate limiting, duplicate protection, Supabase storage, and Resend email
delivery using server-only environment variables. If email delivery fails, the message
is kept in the database with `email_status = 'failed'` so the admin can follow up.

Create `.env.local` (ignored by Git):

```dotenv
VITE_API_BASE_URL=
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_BASE_PATH=
```

`VITE_*` variables are **public** in the browser bundle. Server secrets
(`SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`) belong in the Vercel environment only.
No email provider account is connected by this repository. See `docs/BACKEND.md` and
`supabase/README.md`.

## Backend, admin, and analytics

- **Backend:** TypeScript Vercel functions in `api/` (contact, tracking, admin).
- **Database:** Supabase PostgreSQL with RLS (`supabase/migrations/`).
- **Email:** Resend HTTP API, server-side only.
- **Auth:** Supabase Auth; the `/admin` dashboard has no public registration.
- **Analytics:** first-party page views and ZIP download events only - no IP addresses,
  fingerprinting, or personal data.
- **Admin dashboard:** `/admin` with overview cards, messages, downloads (CSV export),
  and analytics, all backed by real database records.

Full endpoint and deployment documentation: [`docs/BACKEND.md`](docs/BACKEND.md).

## Content and privacy rules

- Add only projects approved for public display to `projects.ts`.
- Never add private or unreleased products, their screenshots, or repository links.
- Do not claim a feature, role, client, certificate, or skill level that is not verified.

## SEO

- `PageMeta` sets per-route title, description, Open Graph/Twitter tags, robots, and an
  optional canonical URL when `site.url` is configured.
- `public/sitemap.xml` and `public/robots.txt` are configured for
  `https://ayaantabani.github.io/AT-Tech/`.
- `public/404.html` restores deep links on GitHub Pages (path, query, and hash) before the
  SPA starts; the SPA also renders a custom 404 for unknown routes.
- Because this is a client-rendered SPA, crawlers must execute JavaScript to see
  page-specific metadata. Pre-rendering is a possible future improvement.

## Testing

```bash
npm run check
```

The 137 tests cover:

- Contact validation rules, select options, and email edge cases.
- Mailto URL construction and placeholder-email detection.
- Form validation, error focus, inquiry prefill, mailto success, placeholder refusal,
  endpoint success, failure recovery, and honeypot handling.
- Theme switching and persistence.
- All six main routes plus the project detail route, active nav state, per-page titles,
  and the 404 page.
- Services (20 cards, inquiry navigation, process steps).
- Skills (categories, unconfirmed levels, no percentage ratings, project links).
- Projects: cards, separate GitHub/ZIP actions, placeholder handling, all detail
  routes, ZIP URL encoding, repository labels, and unknown slugs.
- Contact channels and the extended form.
- Backend helpers: payload validation, date ranges, search sanitization, analytics
  aggregation, rate limiting, admin authorization, CSV escaping, and email delivery
  with a mocked provider.
- Admin shell configuration notice and chart empty/zero states.
- Accessible list structure and logo naming.

## Deployment

Full step-by-step setup, verification, and rollback: [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

### Vercel

1. Push the repository to GitHub and import it in Vercel.
2. Build command `npm run build`, output directory `dist`.
3. `vercel.json` rewrites SPA routes to `index.html` while leaving `api/` routes alone.
4. Add `VITE_CONTACT_ENDPOINT` (and any server variables) in Project Settings.
5. Deploy, then update `site.url`, the sitemap, and robots with the real domain.

### GitHub Pages

The planned deployment is <https://ayaantabani.github.io/AT-Tech/> (project site for the
`AT-Tech` repository), so the base path is `/AT-Tech/`:

```bash
VITE_BASE_PATH=/AT-Tech/ npm run build
```

The router derives its basename from Vite's `BASE_URL` automatically.

`.github/workflows/deploy.yml` runs `npm ci`, `npm run check`, the base-path build, and
deploys `dist` through the official Pages actions. In the repository settings, set
**Pages → Source** to **GitHub Actions**.

GitHub Pages has no SPA rewrites. `public/404.html` stores the requested URL, redirects to
the site root, and an inline script in `index.html` restores the original path, query, and
hash before React Router starts - so deep links and refreshes work. The `.nojekyll` file
keeps the deployed output untouched by Jekyll. `robots.txt` inside a project sub-path is
ignored by crawlers (they only read the domain root), so the sitemap should be submitted
manually.

## Known limitations

- LinkedIn stays hidden until the real profile URL is provided.
- The profile portrait and some project screenshots are still placeholders.
- Skill proficiency levels are intentionally unconfirmed.
- Email delivery requires a Resend API key and a verified sender; without them the
  message is stored but not emailed.
- Admin and analytics need Supabase credentials and the Vercel API; the UI shows an
  honest configuration notice otherwise.
- Rate limiting is in-memory per warm serverless instance.
- Client-rendered metadata is not ideal for crawlers that do not execute JavaScript.
- No live demos are published for the listed projects. Three repositories contain
  only a ZIP archive, so their source is not browsable on GitHub.

## License

Personal portfolio project. All rights reserved.
