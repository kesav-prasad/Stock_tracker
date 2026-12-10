const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
  const s = await prisma.series.findMany();
  console.log(s);
}
check().finally(() => prisma.$disconnect());
