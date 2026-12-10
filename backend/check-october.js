const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function run() {
  const series = await prisma.series.findFirst({
    where: { expectedExpiryDate: new Date('2026-10-26T18:30:00.000Z') },
    include: { dailyMetrics: true }
  });
  console.log(`Series created: ${!!series}`);
  console.log(`Metrics count: ${series ? series.dailyMetrics.length : 0}`);
  
  const latestMetric = await prisma.dailyMetric.findFirst({
    orderBy: { date: 'desc' }
  });
  console.log(`Latest metric globally: ${latestMetric?.date}`);
  console.log(`Latest price: ${latestMetric?.price}`);
}
run().finally(()=>prisma.$disconnect());
