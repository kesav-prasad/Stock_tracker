const { MarketCalendarService } = require('./dist/services/MarketCalendarService');
async function run() {
  const target = await MarketCalendarService.getPreviousTradingSession(new Date('2026-10-04T00:00:00.000Z'));
  console.log(`Previous for Oct 4: ${target.toISOString()}`);
}
run();
