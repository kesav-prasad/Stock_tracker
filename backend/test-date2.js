const { MarketCalendarService } = require('./dist/services/MarketCalendarService');
const { startOfDay } = require('date-fns');

async function test() {
    let date = new Date();
    let targetDate = startOfDay(date);
    console.log('original targetDate:', targetDate.toISOString());
    const isValidSession = await MarketCalendarService.isValidTradingSession(targetDate);
    console.log('isValidSession:', isValidSession);
    
    if (!isValidSession) {
      targetDate = await MarketCalendarService.getPreviousTradingSession(targetDate);
      console.log('fallback targetDate:', targetDate.toISOString());
    }
}
test();
