const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
  const i = await prisma.instrument.findFirst({ where: { symbol: 'NIFTYBEES' } });
  const obs = await prisma.priceObservation.findFirst({ where: { instrumentId: i.id, date: new Date('2026-08-25T00:00:00.000Z') } });
  console.log(obs);
}
check().finally(() => prisma.$disconnect());
