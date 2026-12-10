const YahooFinance = require('yahoo-finance2').default;
const yahoo = new YahooFinance();
async function test() {
  const chartData = await yahoo.chart('NIFTYBEES.NS', {
        period1: '2026-09-02',
        period2: '2026-09-03',
  });
  console.log(JSON.stringify(chartData.quotes, null, 2));
}
test();
