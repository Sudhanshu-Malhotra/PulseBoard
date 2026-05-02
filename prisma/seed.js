const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');
  const hashedPassword = await bcrypt.hash('password123', 10);
  
  const user = await prisma.user.upsert({
    where: { email: 'demo@pulseboard.com' },
    update: {},
    create: {
      email: 'demo@pulseboard.com',
      name: 'Demo Admin',
      password: hashedPassword,
      role: 'ADMIN',
    },
  });

  const project = await prisma.project.create({
    data: {
      name: 'Q3 Website Redesign',
      description: 'Revamping the core landing pages for better conversion.',
      ownerId: user.id,
      members: {
        create: {
          userId: user.id,
          role: 'ADMIN'
        }
      }
    }
  });

  await prisma.task.createMany({
    data: [
      { title: 'Create wireframes', description: 'Design landing page wireframes', status: 'DONE', priority: 'HIGH', projectId: project.id, assigneeId: user.id },
      { title: 'Implement hero section', description: 'Use shadcn UI for hero', status: 'IN_PROGRESS', priority: 'URGENT', projectId: project.id, assigneeId: user.id },
      { title: 'Setup database schema', description: 'Prisma + MySQL configuration', status: 'TODO', priority: 'MEDIUM', projectId: project.id },
      { title: 'Write Demo Script', description: 'Prepare 3-minute recording script for assignment.', status: 'TODO', priority: 'HIGH', projectId: project.id, assigneeId: user.id }
    ]
  });

  console.log('Database seeded! You can login with demo@pulseboard.com / password123');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
