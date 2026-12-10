const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
  const c = await prisma.priceObservation.count({
    where: { date: new Date('2026-08-25T00:00:00.000Z'), price: null }
  });
  console.log('Null prices:', c);
}
check().finally(() => prisma.$disconnect());
