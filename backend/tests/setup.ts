import { afterAll, beforeEach } from 'vitest';
import { prisma } from '../src/lib/prisma';

/** Reset all tables before each test for full isolation. */
beforeEach(async () => {
  await prisma.response.deleteMany();
  await prisma.ticket.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});
