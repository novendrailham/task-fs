import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Sample seed data. Idempotent: clears existing rows first so re-running
 * `npm run db:seed` always produces the same known dataset.
 */
type SeedResponse = { message: string; authorName: string; isStaff: boolean };
type SeedTicket = {
  subject: string;
  description: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  requesterName: string;
  requesterEmail: string;
  responses?: SeedResponse[];
};

const tickets: SeedTicket[] = [
  {
    subject: 'Cannot reset my account password',
    description:
      'When I click the "Forgot password" link I never receive the reset email. I have checked my spam folder.',
    status: 'OPEN',
    priority: 'HIGH',
    requesterName: 'Alice Johnson',
    requesterEmail: 'alice.johnson@example.com',
  },
  {
    subject: 'Invoice shows the wrong billing amount',
    description:
      'My latest invoice charged me twice for the Pro plan. Order reference #A-10432. Please advise.',
    status: 'IN_PROGRESS',
    priority: 'HIGH',
    requesterName: 'Marcus Lee',
    requesterEmail: 'marcus.lee@example.com',
    responses: [
      {
        message:
          'Thanks for flagging this, Marcus. I can see the duplicate charge and have escalated it to billing.',
        authorName: 'Support Agent Priya',
        isStaff: true,
      },
    ],
  },
  {
    subject: 'Feature request: dark mode for the dashboard',
    description:
      'It would be great to have a dark theme option in the analytics dashboard for late-night work.',
    status: 'OPEN',
    priority: 'LOW',
    requesterName: 'Sofia Ramirez',
    requesterEmail: 'sofia.ramirez@example.com',
  },
  {
    subject: 'Mobile app crashes on startup (Android 14)',
    description:
      'After the latest update the Android app crashes immediately on launch. Device: Pixel 7, Android 14.',
    status: 'IN_PROGRESS',
    priority: 'HIGH',
    requesterName: 'David Kim',
    requesterEmail: 'david.kim@example.com',
    responses: [
      {
        message: 'We reproduced the crash and a fix is scheduled for the 2.4.1 patch release.',
        authorName: 'Support Agent Tom',
        isStaff: true,
      },
      {
        message: 'Thanks for the quick response — glad it is being worked on!',
        authorName: 'David Kim',
        isStaff: false,
      },
    ],
  },
  {
    subject: 'Export to CSV is missing the "created date" column',
    description:
      'When exporting tickets to CSV the created date column is blank for every row. Excel and Google Sheets both show it empty.',
    status: 'RESOLVED',
    priority: 'MEDIUM',
    requesterName: 'Emma Wilson',
    requesterEmail: 'emma.wilson@example.com',
    responses: [
      {
        message: 'This was a formatting bug in the export job. It has been fixed and deployed.',
        authorName: 'Support Agent Priya',
        isStaff: true,
      },
    ],
  },
  {
    subject: 'How do I add a teammate to my workspace?',
    description:
      'I want to invite a colleague to collaborate but I cannot find the option in settings. Could you point me to it?',
    status: 'RESOLVED',
    priority: 'LOW',
    requesterName: 'Liam Brown',
    requesterEmail: 'liam.brown@example.com',
    responses: [
      {
        message:
          'Go to Settings → Members → "Invite teammate" and enter their email. Let me know if that helps!',
        authorName: 'Support Agent Tom',
        isStaff: true,
      },
    ],
  },
  {
    subject: 'API rate limit seems lower than documented',
    description:
      'The docs say 1000 requests/min but I am getting throttled at around 600. Is there an account-specific limit?',
    status: 'OPEN',
    priority: 'MEDIUM',
    requesterName: 'Noah Garcia',
    requesterEmail: 'noah.garcia@example.com',
  },
  {
    subject: 'Two-factor authentication codes are rejected',
    description:
      'My authenticator app codes are always rejected even though the device clock is correct and synced.',
    status: 'IN_PROGRESS',
    priority: 'HIGH',
    requesterName: 'Olivia Martinez',
    requesterEmail: 'olivia.martinez@example.com',
  },
];

async function main(): Promise<void> {
  console.log('🌱  Seeding database...');

  // Clear existing data (responses first because of the FK relationship).
  await prisma.response.deleteMany();
  await prisma.ticket.deleteMany();

  for (const { responses, ...ticket } of tickets) {
    await prisma.ticket.create({
      data: {
        ...ticket,
        ...(responses && responses.length > 0
          ? { responses: { create: responses } }
          : {}),
      },
    });
  }

  const ticketCount = await prisma.ticket.count();
  const responseCount = await prisma.response.count();
  console.log(`✅  Seeded ${ticketCount} tickets and ${responseCount} responses.`);
}

main()
  .catch((error) => {
    console.error('❌  Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
