const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { ValidationEngine } = require('./dist/services/ValidationEngine');
const { CalculationEngine } = require('./dist/services/CalculationEngine');

async function test() {
  const i = await prisma.instrument.findUnique({ where: { id: 222 } });
  console.log('instrument', i);
  const obs = await prisma.priceObservation.findFirst({ where: { instrumentId: 222, date: new Date('2026-08-16T18:30:00.000Z') } });
  console.log('obs', obs);
  const dm = await prisma.dailyMetric.findFirst({ where: { instrumentId: 222, date: new Date('2026-08-16T18:30:00.000Z') } });
  console.log('dm', dm);
}
test().finally(() => prisma.$disconnect());
