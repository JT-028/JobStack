# Job Logs Tracker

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
- **Auth** — email/password + Google OAuth via Better Auth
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
- A [Neon](https://neon.tech) account with project `job-logs-tracker` set up
- A Google OAuth app (for social login)

### Installation

```bash
git clone https://github.com/JT-028/job-logs-tracker.git
cd job-logs-tracker
npm install
```

### Environment variables

Copy the example file and fill in your values:

```bash
cp .env.example .env.local
```

See `.env.example` for all required variables.

### Database

Run migrations:

```bash
npm run db:migrate
```

To open Drizzle Studio (DB browser):

```bash
npm run db:studio
```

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

## Contributing

Pull requests are welcome. Open an issue first for any significant changes.

## License

[MIT](LICENSE)
