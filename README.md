# JobStack

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js&logoColor=white)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle-ORM-C5F74F?logo=drizzle&logoColor=black)](https://orm.drizzle.team)
[![Neon](https://img.shields.io/badge/Neon-PostgreSQL-00E699?logo=postgresql&logoColor=black)](https://neon.tech)
[![Better Auth](https://img.shields.io/badge/Better_Auth-✓-7C3AED)](https://better-auth.com)
[![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-✓-000000?logo=shadcnui&logoColor=white)](https://ui.shadcn.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A Kanban-style job-hunting tracker. Log applications, track results, and see your pipeline at a glance — across board, table, and stats views.

![screenshot](docs/screenshot.png)

## Features

- **Kanban board** — drag cards between status columns (Planning → Applied → Screening → Interviewing → Offer → Accepted / Rejected / Ghosted)
- **Table view** — sortable, filterable data table with inline status edits, bulk actions, and CSV export
- **Stats dashboard** — response rate, offer rate, applications over time, source breakdown, and response time distribution
- **Auth** — email/password + Google OAuth via Better Auth (email verification required; branded emails via Resend)
- **Fully responsive** — Kanban collapses to single-column swipe on mobile; table collapses to card-list view

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS v4 |
| UI | shadcn/ui + ReUI |
| Auth | Better Auth |
| Database | Neon PostgreSQL |
| ORM | Drizzle ORM |
| Drag-and-drop | @dnd-kit |
| Charts | Recharts |
| Forms | React Hook Form + Zod |

## Getting started

### Prerequisites

- Node.js ≥ 20
- A [Neon](https://neon.tech) account (Postgres) set up
- A Google OAuth app (for social login)

### Installation

```bash
git clone https://github.com/JT-028/JobStack.git
cd JobStack
npm install
```

### Environment variables

Copy the example file and fill in your values:

```bash
cp .env.example .env.local
```

See `.env.example` for all required variables.

Set `ADMIN_EMAILS` to one or more emails (comma-separated) that should be admins. That list is the source of truth:

- Matching signups become admins automatically
- On session sync (and via the script below), listed emails are promoted to admin and any other `admin` accounts are demoted to `user`
- Leave `ADMIN_EMAILS` empty only in local experiments — an empty list skips sync so it cannot wipe every admin
- Admin impersonation is disabled; resetting a user password from Admin → Users also revokes their sessions

```bash
npm run db:promote-admin
```

### Database

Run migrations:

```bash
npm run db:migrate
```

To open Drizzle Studio (DB browser):

```bash
npm run db:studio
```

### Roles

| Role | Access |
|---|---|
| Job hunter (`user`) | Board, table, stats, settings (own applications) |
| Admin (`admin`) | Same as hunter, plus **Admin → Users** to list users, change roles, and ban/unban |

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start dev server with Turbopack |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | ESLint |
| `npm run db:promote-admin` | Promote `ADMIN_EMAILS` accounts to admin |
| `npm run db:migrate` | Run Drizzle migrations |
| `npm run db:generate` | Generate migration files from schema changes |
| `npm run db:studio` | Open Drizzle Studio |

## Project structure

```
src/
  app/           # Next.js App Router pages and API routes
  components/    # Kanban, table, stats, forms, and shared UI
  lib/           # Auth, DB, schema, validation
  hooks/         # Custom React hooks
```

## Deploy to Vercel

This app is a standard Next.js project. Vercel auto-detects the framework — you do not need a `vercel.json`. Use a **separate Neon database** for production (do not point production at your local/dev DB).

### 1. Create a production Neon database

1. In [Neon](https://neon.tech), create a new project (or a dedicated production branch).
2. Copy both connection strings:
   - **Pooled** → `DATABASE_URL` (app runtime on Vercel)
   - **Direct / unpooled** → `DATABASE_URL_UNPOOLED` (migrations only)

### 2. Run migrations against production

From your machine (not from the Vercel build), point Drizzle at the **production** unpooled URL and migrate:

```bash
# Temporarily set prod credentials, then:
npm run db:migrate
```

`drizzle.config.ts` reads `DATABASE_URL_UNPOOLED` from `.env.local`. Use a short-lived override or a temporary env file — do not commit production secrets.

Optionally promote admins after the schema exists:

```bash
npm run db:promote-admin
```

### 3. Environment variables on Vercel

| Variable | Required | Notes |
|---|---|---|
| `DATABASE_URL` | Yes | Neon **pooled** URL |
| `BETTER_AUTH_SECRET` | Yes | New value for production (`openssl rand -base64 32`) |
| `BETTER_AUTH_URL` | Yes | Public origin, e.g. `https://your-app.vercel.app` |
| `NEXT_PUBLIC_APP_URL` | Yes | Same origin as `BETTER_AUTH_URL` |
| `ADMIN_EMAILS` | Recommended | Comma-separated admin emails |
| `RESEND_API_KEY` | Yes (for email auth) | Resend API key for verification + password reset emails |
| `EMAIL_FROM` | Recommended | e.g. `JobStack <noreply@yourdomain.com>` (dev: `JobStack <onboarding@resend.dev>`) |
| `DATABASE_URL_UNPOOLED` | No | Only if you migrate from Vercel/CI; prefer migrating locally |
| `GOOGLE_CLIENT_ID` | Optional | Google OAuth |
| `GOOGLE_CLIENT_SECRET` | Optional | Google OAuth |
| `NEXT_PUBLIC_GOOGLE_ENABLED` | Optional | Set to `true` to show the Google button on login |

**Email/password only:** omit the Google variables and leave `NEXT_PUBLIC_GOOGLE_ENABLED` unset.

**Google OAuth:** in Google Cloud Console, add:

- Authorized JavaScript origin: `https://your-app.vercel.app`
- Authorized redirect URI: `https://your-app.vercel.app/api/auth/callback/google`

Then set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `NEXT_PUBLIC_GOOGLE_ENABLED=true` on Vercel and redeploy.

### 4. Import the project in Vercel

1. Open [Vercel](https://vercel.com) → **Add New…** → **Project**.
2. Import `JT-028/JobStack` from GitHub.
3. Leave **Root Directory** as `/`. Framework Preset should be **Next.js**.
4. Build settings (defaults are fine):
   - Install: `npm install`
   - Build: `npm run build` (`next build`)
   - Node.js: **20.x** or newer (`engines.node` is `>=20`)
5. Add the Production environment variables from the table above **before** the first deploy (or redeploy after adding them).
6. Deploy.

If you did not know the `*.vercel.app` URL yet, set `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL` to that URL after the first deploy, then **redeploy** so auth uses the correct origin.

### 5. Custom domain

After attaching a domain in Vercel:

1. Update `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL` to `https://your-domain.com`.
2. Update Google OAuth origins/redirect URIs to match.
3. Redeploy.

### 6. Smoke test

- Register / log in (email/password)
- Open board, create an application, check table and stats
- If enabled: Google sign-in

## Contributing

Pull requests are welcome. Open an issue first for any significant changes.

## License

[MIT](LICENSE)
