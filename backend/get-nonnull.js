const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function run() {
  const metrics = await prisma.dailyMetric.findMany({
    where: { date: new Date('2026-10-02T00:00:00.000Z'), price: { not: null } },
    include: { instrument: true }
  });
  console.log(`Non-null for Oct 2: ${metrics.map(m=>m.instrument.symbol).join(', ')}`);
}
run().finally(()=>prisma.$disconnect());
