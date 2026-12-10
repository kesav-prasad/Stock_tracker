const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
  const i = await prisma.instrument.findUnique({ where: { id: 222 } });
  console.log(i);
}
check().finally(() => prisma.$disconnect());
