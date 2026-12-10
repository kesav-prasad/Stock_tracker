const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
  const c = await prisma.dailyMetric.count({ where: { status: 'MISSING' } });
  console.log('Missing count:', c);
}
check().finally(() => prisma.$disconnect());
