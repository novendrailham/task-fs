import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    // Environment for the test run. A dedicated SQLite file keeps tests
    // fully isolated from the development database.
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: 'file:./test.db',
      ADMIN_TOKEN: 'test-admin-token',
      CORS_ORIGIN: 'http://localhost:3000',
    },
    globalSetup: ['./tests/global-setup.ts'],
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.ts'],
    // Tests share one SQLite file, so run them serially to avoid races.
    fileParallelism: false,
    pool: 'forks',
    poolOptions: { forks: { singleFork: true } },
    testTimeout: 20000,
    hookTimeout: 30000,
  },
});
