const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
  const c = await prisma.priceObservation.findMany({ 
    take: 10,
    orderBy: { timestamp: 'desc' }
  });
  console.log(c);
}
check().finally(() => prisma.$disconnect());
