const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function test() {
  const h = await prisma.holiday.findMany();
  console.log(h);
}
test().finally(() => prisma.$disconnect());
