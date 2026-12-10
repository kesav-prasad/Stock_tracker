const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function test() {
  const [year, month, day] = '2026-09-30'.split('-').map(Number);
  const targetStart = new Date(Date.UTC(year, month - 1, day - 1, 12, 0, 0));
  const targetEnd = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  const metrics = await prisma.dailyMetric.findMany({
      where: {
        date: {
          gte: targetStart,
          lte: targetEnd
        },
        price: { not: null }
      },
      include: {
        instrument: { select: { symbol: true } }
      }
    });
  console.log(`Found ${metrics.length} metrics for 2026-09-30`);
}
test().then(()=>process.exit(0));
