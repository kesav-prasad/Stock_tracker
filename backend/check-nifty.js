const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function run() {
  const metric = await prisma.dailyMetric.findFirst({
    where: { instrument: { symbol: 'NIFTYBEES' }, date: new Date('2026-09-28T18:30:00.000Z') }
  });
  console.log(`NIFTYBEES metric for Sept 29: ${!!metric}`);
  const allMetrics = await prisma.dailyMetric.findMany({
    where: { date: new Date('2026-09-28T18:30:00.000Z') }
  });
  console.log(`Total metrics for Sept 29: ${allMetrics.length}`);
}
run().finally(()=>prisma.$disconnect());
