# Support Ticket System

A small, full-stack support ticket application. Users can create and view tickets;
administrators can update status, respond, and filter. Built for the Full-Stack
Developer Technical Assessment.

| Layer | Technology |
| --- | --- |
| **Frontend** | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, SWR, React Hook Form + Zod |
| **Main API** | Node.js + TypeScript, Express, Prisma ORM, Zod, Vitest + Supertest |
| **Second backend** | PHP 8 + Laravel 13 (ticket statistics & CSV/JSON export) |
| **Database** | SQLite (relational) with Prisma migrations, relationships & seed data |

---

## Table of contents

- [Architecture](#architecture)
- [Repository layout](#repository-layout)
- [Prerequisites](#prerequisites)
- [Quick start](#quick-start)
- [Environment variables](#environment-variables)
- [Database: migrations & seeding](#database-migrations--seeding)
- [Running the apps](#running-the-apps)
- [Running the tests](#running-the-tests)
- [API reference](#api-reference)
- [Authorization model](#authorization-model)
- [Security notes](#security-notes)
- [Known limitations](#known-limitations)
- [What I'd improve with more time](#what-id-improve-with-more-time)
- [Estimated time spent](#estimated-time-spent)
- [AI usage](#ai-usage)

---

## Architecture

Three independently runnable services in one repository:

```
┌───────────────────────┐        HTTP/JSON        ┌────────────────────────────┐
│  Next.js frontend      │  ───────────────────▶   │  Node.js main API (Express)│
│  localhost:3000        │  ◀───────────────────   │  localhost:4000            │
│  (React, SWR, RHF+Zod) │                          │  (Prisma + Zod validation) │
└───────────────────────┘                          └────────────┬───────────────┘
                                                                │ Prisma
                                                                ▼
                                                   ┌────────────────────────────┐
                                                   │  SQLite  backend/prisma/    │
                                                   │          dev.db             │
                                                   └────────────┬───────────────┘
                                                                │ read-only
                                                                ▼
                                                   ┌────────────────────────────┐
                                                   │  Laravel stats service      │
                                                   │  localhost:8000             │
                                                   │  GET /api/stats, /export    │
                                                   └────────────────────────────┘
```

- The **Node.js API** owns the schema and all writes.
- The **Laravel service** is the required "second backend technology". It reads the
  same SQLite database **read-only** to compute ticket statistics and export data.
  It is standalone and does not need to connect to the main app to function.
- The **frontend** talks only to the Node.js API.

### Design decisions

- **Layered backend** — `routes → controller → service → Prisma`, with a mapper that
  converts DB models to DTOs. Domain logic (the status state machine) is isolated in
  a pure, dependency-free module so it is trivially unit-testable.
- **Validation everywhere** — a single Zod schema per input validates on the server
  (authoritative) and is mirrored on the client for instant feedback.
- **Consistent responses** — success payloads are wrapped in `{ data, ... }`; every
  error returns `{ error: { code, message, details? } }`.
- **Status state machine** — statuses can only move along allowed transitions
  (e.g. `RESOLVED → OPEN` is rejected with `409`), enforced by the API.

---

## Repository layout

```
task-fs/
├── backend/                 # Node.js + TypeScript main API
│   ├── prisma/
│   │   ├── schema.prisma     # Ticket + Response models (1-to-many)
│   │   ├── migrations/       # Committed SQL migrations
│   │   └── seed.ts           # Sample seed data
│   ├── src/
│   │   ├── app.ts            # Express app factory
│   │   ├── index.ts          # Server entrypoint
│   │   ├── config/env.ts     # Zod-validated environment config
│   │   ├── middleware/       # error handler, 404, require-admin (authz)
│   │   ├── modules/tickets/  # routes, controller, service, schema, mapper, state machine
│   │   └── utils/            # HttpError, asyncHandler
│   └── tests/                # unit, integration, validation/authorization
├── frontend/                # Next.js + React + TypeScript
│   └── src/
│       ├── app/             # routes: /, /tickets/new, /tickets/[id]
│       ├── components/      # ui/, layout/, tickets/
│       ├── context/         # AdminContext (admin-mode token)
│       ├── hooks/           # SWR data hooks + debounce
│       └── lib/             # api client, types, validation, constants
├── stats-service/           # PHP + Laravel second backend
│   ├── app/Http/Controllers/StatsController.php
│   ├── routes/api.php        # GET /api/stats, GET /api/stats/export
│   └── tests/Feature/StatsTest.php
├── AI-USAGE.md
└── README.md
```

---

## Prerequisites

- **Node.js** ≥ 20 (developed on 22) and npm
- **PHP** ≥ 8.2 (developed on 8.4) with the `pdo_sqlite` extension (bundled by default)
- **Composer** ≥ 2
- SQLite — no separate install needed; Prisma and PHP use file-based SQLite

---

## Quick start

Clone the repo, then set up each service. The **backend must be set up first** because
the Laravel stats service reads the database it creates.

### 1) Main API (Node.js) — required first

```bash
cd backend
cp .env.example .env          # then edit ADMIN_TOKEN if you like
npm install                   # also generates the Prisma client
npm run db:migrate            # apply migrations -> creates prisma/dev.db
npm run db:seed               # load sample tickets
npm run dev                   # http://localhost:4000
```

### 2) Frontend (Next.js)

```bash
cd frontend
cp .env.example .env.local     # NEXT_PUBLIC_API_URL=http://localhost:4000
npm install
npm run dev                    # http://localhost:3000
```

### 3) Stats service (Laravel) — the second backend

```bash
cd stats-service
cp .env.example .env
composer install
php artisan key:generate
php artisan serve --port=8000  # http://localhost:8000/api/stats
```

> The stats service reads `backend/prisma/dev.db` by default (configurable via
> `TICKETS_DB_PATH`). Run steps 1's migrate + seed first so the file exists.

---

## Environment variables

### `backend/.env`

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `4000` | API port |
| `NODE_ENV` | `development` | `development` \| `test` \| `production` |
| `CORS_ORIGIN` | `http://localhost:3000` | Allowed frontend origin |
| `DATABASE_URL` | `file:./dev.db` | SQLite path (relative to `prisma/`) |
| `ADMIN_TOKEN` | `dev-admin-secret-change-me` | Secret for admin actions (`x-admin-token` header). **Change this.** |

### `frontend/.env.local`

| Variable | Default | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000` | Base URL of the Node.js API |

### `stats-service/.env`

| Variable | Default | Description |
| --- | --- | --- |
| `TICKETS_DB_PATH` | `../backend/prisma/dev.db` | Path to the main API's SQLite DB (read-only). Commented out by default so the fallback applies. |

No real secrets are committed. `.env` files are git-ignored; only `.env.example`
templates are tracked.

---

## Database: migrations & seeding

Prisma owns the schema. Two related tables with a 1-to-many relationship and cascade
delete:

- `tickets` — id, subject, description, status, priority, requesterName, requesterEmail, timestamps
- `ticket_responses` — id, message, authorName, isStaff, ticketId → tickets(id)

| Command (in `backend/`) | Effect |
| --- | --- |
| `npm run db:migrate` | Apply committed migrations (`prisma migrate deploy`) |
| `npm run db:migrate:dev` | Create a new migration during development |
| `npm run db:seed` | Insert sample tickets & responses (idempotent) |
| `npm run db:reset` | Drop, re-migrate and re-seed (dev only) |

---

## Running the apps

| Service | Directory | Command | URL |
| --- | --- | --- | --- |
| Main API | `backend` | `npm run dev` | http://localhost:4000 |
| Frontend | `frontend` | `npm run dev` | http://localhost:3000 |
| Stats service | `stats-service` | `php artisan serve --port=8000` | http://localhost:8000 |

Production builds: `npm run build && npm start` (backend), `npm run build && npm start`
(frontend).

---

## Running the tests

**Backend (Vitest + Supertest)** — unit, integration and validation/authorization:

```bash
cd backend
npm test
```

Covers: status state-machine (unit), full CRUD over HTTP against a dedicated
`test.db` (integration), and input-validation + admin-authorization (401/403/200).

**Stats service (PHPUnit):**

```bash
cd stats-service
php artisan test --filter=StatsTest
```

Covers: aggregation correctness and CSV/JSON export against a temporary database.

---

## API reference

Base URL: `http://localhost:4000`. All bodies are JSON.

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | – | Health probe |
| `GET` | `/api/tickets` | – | List tickets (filter/search/paginate) |
| `POST` | `/api/tickets` | – | Create a ticket |
| `GET` | `/api/tickets/:id` | – | Ticket details + responses |
| `PATCH` | `/api/tickets/:id/status` | **admin** | Update status |
| `POST` | `/api/tickets/:id/responses` | **admin** | Add a response |

**List query params:** `status`, `priority`, `search`, `page`, `pageSize`, `sort`
(`newest`\|`oldest`).

**Create body:**

```json
{
  "subject": "Cannot log in",
  "description": "I get an error on sign in.",
  "requesterName": "Jane Doe",
  "requesterEmail": "jane@example.com",
  "priority": "HIGH"
}
```

**Status codes:** `200` OK · `201` Created · `400` validation error · `401` missing
admin token · `403` wrong admin token · `404` not found · `409` invalid status
transition · `500` unexpected.

**Error shape:**

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "…", "details": [ { "path": "subject", "message": "…" } ] } }
```

### Stats service (Laravel) — `http://localhost:8000`

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/stats` | Totals, counts by status/priority, resolved %, avg responses |
| `GET` | `/api/stats/export?format=csv\|json` | Export all tickets (CSV default) |

---

## Authorization model

Admin-only actions (status updates and responses) require a shared secret sent as the
`x-admin-token` header, compared in constant time on the server.

- **In the API:** send `x-admin-token: <ADMIN_TOKEN>`.
- **In the UI:** click **Admin mode** in the header and paste the token (the dev
  default is `dev-admin-secret-change-me`). The token is kept in `localStorage` and
  attached to admin requests. Admin controls (status buttons, response form) only
  appear in admin mode.

Missing token → `401`; wrong token → `403`.

---

## Security notes

- **No credentials in the repo** — `.env` files are git-ignored; only `.env.example`
  templates (with placeholder values) are committed.
- **Input validation** on every request via Zod; the client validation is a
  convenience only — the server is authoritative.
- **SQL injection safe** — all DB access goes through Prisma (parameterized) / the
  Laravel query builder; no string-built SQL.
- **Constant-time token comparison** (`crypto.timingSafeEqual`) for the admin secret.
- **Hardening** — `helmet` security headers, JSON body-size limit, and CORS locked to
  the configured frontend origin.
- **Fail-fast config** — the API refuses to boot with an invalid/missing environment.

---

## Known limitations

- **Admin auth is a single shared secret**, not per-user accounts/roles. It
  demonstrates authorization awareness but is not production identity management.
- **No rate limiting** on the API.
- **SQLite** is great for this scope but not for high write concurrency; the schema
  ports cleanly to Postgres/MySQL by swapping the Prisma datasource.
- **Pagination is offset-based** and there is no full-text search index (SQLite
  `LIKE`).
- The Laravel service assumes the main DB schema (it reads it read-only); a schema
  change in the API would need a matching update there.

## What I'd improve with more time

- Real authentication (JWT/session) with `user` vs `admin` roles and per-ticket
  ownership.
- Optimistic UI updates and toast notifications for admin actions.
- E2E tests (Playwright) and CI (GitHub Actions) running all suites + lint.
- OpenAPI/Swagger spec generated from the Zod schemas, and a typed client.
- Dockerify all three services with a single `docker compose up`.
- Attachments on tickets, email notifications, and audit logging.

## Estimated time spent

Roughly **6–7 hours**: ~2h backend + tests, ~2.5h frontend, ~1h Laravel service,
~1–1.5h database/design/docs/verification.

## AI usage

AI tooling was used throughout; see [AI-USAGE.md](./AI-USAGE.md) for the full,
transparent breakdown including a concrete example of incorrect AI output that had to
be corrected, and how the code was reviewed and tested.
