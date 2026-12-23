# CampusMart

CampusMart is a multi-vendor campus marketplace foundation for a university lab project. It
provides a shared Next.js App Router structure, contracts, database schema, and quality tooling
for two teams to build features in parallel.

## Tech stack

- Next.js 16 App Router and React 19
- TypeScript strict mode
- Tailwind CSS and shadcn/ui
- PostgreSQL and Prisma
- Zod
- Vitest and Playwright
- npm

## Prerequisites

- Node.js 22 or newer
- npm
- Docker Desktop or another Docker-compatible runtime
- Git

## Setup

```bash
git clone https://github.com/hasana157/CampusMart.git
cd CampusMart
npm install
cp .env.example .env.local
docker compose up -d
npm run db:migrate
npm run db:seed
npm run dev
```

On Windows PowerShell, copy `.env.example` with `Copy-Item .env.example .env.local`.

## Scripts

| Script                | Purpose                                  |
| --------------------- | ---------------------------------------- |
| `npm run dev`         | Start the development server             |
| `npm run build`       | Create a production build                |
| `npm run start`       | Start the production server              |
| `npm run lint`        | Run ESLint                               |
| `npm run typecheck`   | Run TypeScript without emitting files    |
| `npm test`            | Run Vitest unit tests                    |
| `npm run test:e2e`    | Run Playwright tests                     |
| `npm run db:migrate`  | Create and apply a development migration |
| `npm run db:generate` | Generate the Prisma client               |
| `npm run db:seed`     | Run the seed stub                        |
| `npm run db:studio`   | Open Prisma Studio                       |
| `npm run analyze`     | Build with bundle analysis enabled       |

## Environment variables

| Variable              | Purpose                                            |
| --------------------- | -------------------------------------------------- |
| `DATABASE_URL`        | PostgreSQL connection used by the application      |
| `DIRECT_URL`          | Direct PostgreSQL connection for migration tooling |
| `AUTH_SECRET`         | Secret for future authentication                   |
| `REVALIDATE_SECRET`   | Secret for future revalidation endpoints           |
| `NEXT_PUBLIC_APP_URL` | Public application URL                             |

## Database

- PostgreSQL is the application database. The local development service is defined in
  `docker-compose.yml`.
- Prisma owns the schema, migrations, client generation, and deterministic seed data.
- `prisma/schema.prisma` defines users, roles, vendors, categories, products, images, orders,
  order items, reviews, and wishlists.
- Set `DATABASE_URL` for application queries and `DIRECT_URL` for migration tooling.
- Run `npm run db:migrate` for development migrations, `npm run db:generate` after schema
  changes, `npm run db:seed` to recreate deterministic demo data, and
  `npm run db:verify-seed` to check the seeded row counts.
- `npm run db:reset` is restricted to localhost database names containing `campusmart` or
  `test`.

## Authentication

- Login and registration use server actions with bcrypt password hashing.
- Successful authentication creates a signed, HTTP-only `cm_session` cookie with a seven-day
  lifetime.
- `AUTH_SECRET` signs session tokens. Production requires a secret of at least 32 characters.
- `src/proxy.ts` protects account, vendor, and admin routes and redirects users to the
  appropriate role home.
- Server components use `getSession()` and `requireRole()` for session and role checks.
- Login destinations are validated with `safeRedirect()` so external redirects are rejected.

## Deployment

- CI starts PostgreSQL 17, applies migrations with `npx prisma migrate deploy`, seeds the
  database, then runs lint, typecheck, unit tests, and a production build.
- Configure `DATABASE_URL`, `DIRECT_URL`, and `AUTH_SECRET` in the target environment.
- Before starting the application, run `npm run db:generate`, apply migrations, and build the
  Next.js application.
- Start the production server with `npm run start` and confirm `/api/health` returns HTTP 200.
- Do not commit `.env`, `.env.local`, or other environment files.

## Folder structure

```text
src/
  app/                  App Router routes and route-group layouts
  components/ui/        shadcn/ui components
  components/shop/      Shop component ownership area
  components/layout/    Layout component ownership area
  lib/
    db.ts               Prisma singleton
    queries/            Read queries owned by Member 1
    actions/            Server Actions owned by Member 2
    auth/               Session helpers owned by Member 2
    validation/         Zod schemas
  types/                Shared application types
prisma/                 Prisma schema and seed stub
tests/unit/             Vitest tests
tests/e2e/              Playwright tests
scripts/                Project scripts
docs/                   Architecture documentation
```

## Team ownership

### Member 1

Routing, layouts, public pages, rendering strategies, SEO, admin area, and front-end performance.

### Member 2

Database, auth, protected vendor/buyer areas, server actions, concurrency, query optimisation,
and deployment.

## Contracts

The shared contract stubs are intentionally fake:

- `getSession()` returns `null`; `requireRole()` redirects to `/login`.
- Reservation, wishlist, and review actions return `{ ok: false, error: "Not implemented" }`.
- Query helpers return typed mock Prisma model data.
- Cache tags expose `products`, `categories`, `product:{id}`, and `vendor:{slug}`.
- `apiError(code, message)` returns a consistent `{ error: { code, message } }` shape.

Do not implement real features in the shared foundation.

## Branch and PR workflow

- `main` is the stable default branch.
- Create `develop` from `main`.
- Create feature branches from `develop`.
- Open pull requests against `develop`; only reviewed, passing work is merged.
- Use conventional commits, for example `chore: add contract stubs`.
- Keep changes inside the assigned ownership area and request teammate review.

## Project placeholders

- Deployed URL: TBD
- Test report: TBD
