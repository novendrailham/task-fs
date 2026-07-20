# AI Usage

This document is a transparent account of how AI tooling was used to build this
project, as required by the assessment. I remain responsible for all submitted code.

## Which AI tools were used

- **Claude (Anthropic), via the Claude Code agent** — the primary tool, used for
  architecture, scaffolding, implementation, tests, and documentation.

## What AI assisted with

AI was used heavily, under my direction, for:

- **Architecture & design** — choosing the layered structure (routes → controller →
  service → Prisma), the DTO/mapper boundary, and isolating the status state machine
  as a pure, testable module.
- **Backend implementation** — the Express app, Zod validation schemas, Prisma
  schema/migration/seed, the error-handling and admin-authorization middleware.
- **Frontend implementation** — the Next.js App Router pages, SWR data hooks,
  React Hook Form + Zod forms, the admin-mode context, and the Tailwind UI.
- **Second backend** — the Laravel `StatsController`, routes, the read-only `tickets`
  DB connection, and its feature tests.
- **Tests & docs** — the Vitest/Supertest and PHPUnit suites, this file, and the
  README.

I directed the technology choices (Node main API + Laravel second backend + SQLite),
the feature scope, and reviewed/adjusted the output at each step.

## An example where AI output was incorrect and needed improvement

**Problem.** The first version of the backend test setup
(`backend/tests/global-setup.ts`) created the test database with:

```ts
execSync('npx prisma db push --force-reset --skip-generate', { ... });
```

This was wrong for two reasons that only surfaced when I actually ran `npm test`:

1. It **failed at runtime** — `--force-reset` is a destructive operation and was
   blocked by a safety guard, aborting the whole test run.
2. Even without the guard, using `db push` bypasses the committed migrations, so the
   tests would not have exercised the same schema path as production.

**Fix.** I replaced it with a non-destructive approach: delete the throwaway
`test.db` file (a test artifact the suite owns) and then apply the real committed
migrations with `prisma migrate deploy`:

```ts
for (const file of ['test.db', 'test.db-journal']) {
  const target = path.join(prismaDir, file);
  if (existsSync(target)) rmSync(target);
}
execSync('npx prisma migrate deploy', { env: { ...process.env, DATABASE_URL: 'file:./test.db' } });
```

After the change, all 21 backend tests passed, and the tests now run against the exact
migrations used in production.

**A second, smaller catch:** the Laravel export initially assumed ticket timestamps
were ISO strings. Before trusting that, I inspected the actual SQLite storage and found
Prisma stores `DateTime` as **epoch milliseconds** (e.g. `1784573062439`). The exporter
was updated to convert them with `Carbon::createFromTimestampMs(...)`, which I then
confirmed produced correct ISO-8601 dates in the CSV/JSON output.

## How I reviewed and tested AI-generated code

- **Automated tests** — ran the full suites and kept them green: 21 backend tests
  (unit + integration + validation/authorization) and 3 Laravel feature tests.
- **Type checking & builds** — `tsc --noEmit` and `next build` both pass with no
  errors; the backend also compiles via `tsc`.
- **Manual smoke testing** — exercised every endpoint with `curl`: health, list with
  status filter + pagination, create (both a `400` validation failure and a `201`
  success with email normalization), and admin actions returning `401` without a token
  and `200` with the correct token.
- **Cross-service verification** — started the Laravel service and confirmed it
  returned correct statistics and a well-formed CSV/JSON export computed from the real
  seeded data in the Node.js database.
- **Manual code review** — read through the generated code for correctness, security
  (constant-time token comparison, parameterized queries via Prisma/query builder, no
  committed secrets), consistent error handling, and clear separation of concerns.
  Where the AI's first attempt was wrong (see above), I understood why and corrected it
  rather than accepting it.
