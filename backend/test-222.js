const { PrismaClient } = require('@prisma/client');
const { YahooFinanceDataProvider } = require('./dist/providers/YahooFinanceDataProvider');
const prisma = new PrismaClient();

async function test() {
  const p = new YahooFinanceDataProvider();
  const obs = await p.getObservation('KPITTECH', new Date('2026-08-14T00:00:00Z'), 'NSE:KPITTECH');
  console.log(obs);
}
test();
