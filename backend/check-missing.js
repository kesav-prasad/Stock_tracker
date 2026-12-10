const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function run() {
  const metrics = await prisma.dailyMetric.findMany({
    where: { date: new Date('2026-10-01T18:30:00.000Z') }, // Oct 2
    include: { instrument: true }
  });
  console.log(`Metrics for Oct 2: ${metrics.length}`);
  
  const nullPrices = metrics.filter(m => m.price === null);
  console.log(`Null prices for Oct 2: ${nullPrices.length}`);
  if (nullPrices.length > 0) {
    console.log(`Some nulls: ${nullPrices.slice(0,5).map(m=>m.instrument.symbol).join(', ')}`);
  }

  const metricsOct1 = await prisma.dailyMetric.findMany({
    where: { date: new Date('2026-09-30T18:30:00.000Z') }, // Oct 1
    include: { instrument: true }
  });
  console.log(`Metrics for Oct 1: ${metricsOct1.length}`);
  const nullPricesOct1 = metricsOct1.filter(m => m.price === null);
  console.log(`Null prices for Oct 1: ${nullPricesOct1.length}`);
}
run().finally(()=>prisma.$disconnect());
