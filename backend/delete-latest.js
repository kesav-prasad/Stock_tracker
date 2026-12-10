const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function run() {
  await prisma.dailyMetric.deleteMany({
    where: { date: new Date('2026-09-02T18:30:00.000Z') }
  });
  console.log("Deleted");
}
run().finally(()=>prisma.$disconnect());
