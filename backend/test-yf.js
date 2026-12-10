const yahooFinance = require('yahoo-finance2').default;
async function run() {
  try {
    const data = await yahooFinance.chart('NIFTYBEES.NS', { period1: '2026-09-09', period2: '2026-10-05' });
    console.log(data);
  } catch(e) {
    console.log(e);
  }
}
run();
