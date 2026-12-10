const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
  const obsList = await prisma.priceObservation.findMany({
    where: { 
      date: {
        gte: new Date('2026-08-24T00:00:00.000Z'),
        lte: new Date('2026-08-26T00:00:00.000Z')
      }
    },
    take: 5
  });
  console.log(obsList);
}
check().finally(() => prisma.$disconnect());
