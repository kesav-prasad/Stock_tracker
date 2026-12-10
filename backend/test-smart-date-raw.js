const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const date = '2026-10-04'; // a Sunday
  const [year, month, day] = date.split('-').map(Number);
  const targetEnd = new Date(Date.UTC(year, month - 1, day, 18, 30, 0));

  const result = await prisma.$queryRaw`
    SELECT i.symbol, d.price
    FROM DailyMetric d
    JOIN Instrument i ON d.instrumentId = i.id
    INNER JOIN (
      SELECT instrumentId, MAX(date) as maxDate
      FROM DailyMetric
      WHERE date <= ${targetEnd} AND price IS NOT NULL
      GROUP BY instrumentId
    ) latest ON d.instrumentId = latest.instrumentId AND d.date = latest.maxDate
  `;
  
  console.log(`Found ${result.length} prices. Sample:`, result.slice(0, 3));
}
run().finally(() => prisma.$disconnect());
