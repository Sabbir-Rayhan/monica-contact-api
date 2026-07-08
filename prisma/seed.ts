import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const account = await prisma.account.create({
    data: { name: 'Test Account' },
  });

  const user = await prisma.user.create({
    data: {
      email: 'test@example.com',
      name: 'Test User',
      accountId: account.id,
    },
  });

  await prisma.contact.createMany({
    data: [
      {
        firstName: 'John',
        lastName: 'Doe',
        accountId: account.id,
        isFavorite: true,
        personalNote: 'Met at conference',
      },
      {
        firstName: 'Jane',
        lastName: 'Smith',
        accountId: account.id,
      },
      {
        firstName: 'Bob',
        lastName: 'Johnson',
        accountId: account.id,
        isFavorite: true,
      },
    ],
  });

  console.log('Seeded account, user and contacts.');
  console.log('Use this header in your API requests: x-user-id:', user.id);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
