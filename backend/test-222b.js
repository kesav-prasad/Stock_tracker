const { PrismaClient } = require('@prisma/client');
const { YahooFinanceDataProvider } = require('./dist/providers/YahooFinanceDataProvider');

async function test() {
  const p = new YahooFinanceDataProvider();
  
  // Test targetDate for Aug 17 (startOfDay)
  const targetDate = new Date('2026-08-16T18:30:00.000Z'); 
  
  // DataIngestionService calls getLatestObservation if targetDate === today
  const obs = await p.getLatestObservation('KPITTECH', 'NSE:KPITTECH');
  console.log(obs);
}
test();
