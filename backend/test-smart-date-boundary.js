const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const date = '2026-09-30'; 
  const [year, month, day] = date.split('-').map(Number);
  
  // The daily metric for a date (e.g., Sep 30) is stored as 00:00 IST of that date,
  // which is exactly 18:30 UTC of the PREVIOUS day.
  const targetEnd = new Date(Date.UTC(year, month - 1, day - 1, 18, 30, 0));

  console.log(`targetEnd for ${date} is: ${targetEnd.toISOString()}`);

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
    
  console.log(`Found ${result.length} prices.`);
  console.log('Sample:', result.slice(0, 3));
}
run().finally(() => prisma.$disconnect());
