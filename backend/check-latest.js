const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function run() {
  const latest = await prisma.dailyMetric.findFirst({
    orderBy: { date: 'desc' }
  });
  console.log(latest.date);
}
run().finally(()=>prisma.$disconnect());
