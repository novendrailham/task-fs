import { execSync } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';
import path from 'node:path';

/**
 * Runs once before the whole test suite.
 *
 * Starts from a clean, dedicated test database (test.db) and applies the
 * committed migrations to it via `prisma migrate deploy` (non-destructive),
 * so tests exercise the exact same schema/migrations as production and never
 * touch the development database.
 */
export default function setup(): void {
  // Remove any leftover test artifacts from a previous run. These files are
  // owned by the test suite and safe to delete.
  const prismaDir = path.resolve(process.cwd(), 'prisma');
  for (const file of ['test.db', 'test.db-journal']) {
    const target = path.join(prismaDir, file);
    if (existsSync(target)) rmSync(target);
  }

  execSync('npx prisma migrate deploy', {
    stdio: 'inherit',
    env: { ...process.env, DATABASE_URL: 'file:./test.db' },
  });
}
