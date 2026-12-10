const { MarketCalendarService } = require('./dist/services/MarketCalendarService');
async function run() {
  const isTradeDay = await MarketCalendarService.isValidTradingSession(new Date('2026-10-02T18:30:00.000Z'));
  console.log(`Oct 2 is valid? ${isTradeDay}`);
}
run();
