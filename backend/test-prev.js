const { MarketCalendarService } = require('./dist/services/MarketCalendarService');
async function run() {
  const d = new Date('2026-10-04T00:00:00.000Z');
  let curr = d;
  for (let i=0; i<3; i++) {
    curr = require('date-fns').subDays(curr, 1);
    const isValid = await MarketCalendarService.isValidTradingSession(curr);
    console.log(`Checking ${curr.toISOString()}: ${isValid}`);
  }
}
run();
