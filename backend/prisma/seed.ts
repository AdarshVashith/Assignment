import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/auth/hash.ts';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  console.log('🌱 Seeding database...');

  // Clean up existing data
  await prisma.swapRequest.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();

  // Create users
  const alice = await prisma.user.create({
    data: {
      name: 'Alice',
      email: 'alice@example.com',
      passwordHash: await hashPassword('Alice123!'),
    },
  });

  const bob = await prisma.user.create({
    data: {
      name: 'Bob',
      email: 'bob@example.com',
      passwordHash: await hashPassword('Bob123!'),
    },
  });

  const charlie = await prisma.user.create({
    data: {
      name: 'Charlie',
      email: 'charlie@example.com',
      passwordHash: await hashPassword('Charlie123!'),
    },
  });

  console.log('✓ Created 3 users');

  // Create events for Alice
  const now = new Date();

  const aliceEvent1 = await prisma.event.create({
    data: {
      title: 'Team Standup',
      startTime: new Date(now.getTime() + 1 * 60 * 60 * 1000), // +1 hour
      endTime: new Date(now.getTime() + 1.5 * 60 * 60 * 1000), // +1.5 hours
      status: 'BUSY',
      ownerId: alice.id,
    },
  });

  const aliceEvent2 = await prisma.event.create({
    data: {
      title: 'Doctor Appointment',
      startTime: new Date(now.getTime() + 24 * 60 * 60 * 1000), // +1 day
      endTime: new Date(now.getTime() + 24.5 * 60 * 60 * 1000), // +1 day +30 min
      status: 'SWAPPABLE',
      ownerId: alice.id,
    },
  });

  // Create events for Bob
  const bobEvent1 = await prisma.event.create({
    data: {
      title: 'Client Meeting',
      startTime: new Date(now.getTime() + 2 * 60 * 60 * 1000), // +2 hours
      endTime: new Date(now.getTime() + 3 * 60 * 60 * 1000), // +3 hours
      status: 'SWAPPABLE',
      ownerId: bob.id,
    },
  });

  const bobEvent2 = await prisma.event.create({
    data: {
      title: 'Gym Session',
      startTime: new Date(now.getTime() + 48 * 60 * 60 * 1000), // +2 days
      endTime: new Date(now.getTime() + 49 * 60 * 60 * 1000), // +2 days +1 hour
      status: 'SWAPPABLE',
      ownerId: bob.id,
    },
  });

  // Create events for Charlie
  const charlieEvent1 = await prisma.event.create({
    data: {
      title: 'Project Review',
      startTime: new Date(now.getTime() + 3 * 60 * 60 * 1000), // +3 hours
      endTime: new Date(now.getTime() + 4 * 60 * 60 * 1000), // +4 hours
      status: 'BUSY',
      ownerId: charlie.id,
    },
  });

  const charlieEvent2 = await prisma.event.create({
    data: {
      title: 'Dentist Appointment',
      startTime: new Date(now.getTime() + 72 * 60 * 60 * 1000), // +3 days
      endTime: new Date(now.getTime() + 72.5 * 60 * 60 * 1000), // +3 days +30 min
      status: 'SWAPPABLE',
      ownerId: charlie.id,
    },
  });

  console.log('✓ Created 6 events');

  // Create a swap request to show the flow
  const swapRequest = await prisma.swapRequest.create({
    data: {
      mySlotId: aliceEvent2.id,
      theirSlotId: bobEvent1.id,
      requesterId: alice.id,
      responderId: bob.id,
      status: 'PENDING',
    },
  });

  // Mark the slots as SWAP_PENDING
  await prisma.event.update({
    where: { id: aliceEvent2.id },
    data: { status: 'SWAP_PENDING' },
  });

  await prisma.event.update({
    where: { id: bobEvent1.id },
    data: { status: 'SWAP_PENDING' },
  });

  console.log('✓ Created 1 pending swap request');

  console.log('\n✅ Database seeded successfully!');
  console.log('\n📝 Demo Credentials:');
  console.log('  Alice: alice@example.com / Alice123!');
  console.log('  Bob:   bob@example.com / Bob123!');
  console.log('  Charlie: charlie@example.com / Charlie123!');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });