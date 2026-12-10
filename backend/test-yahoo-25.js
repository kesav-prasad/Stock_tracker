const { YahooFinanceDataProvider } = require('./dist/providers/YahooFinanceDataProvider');
async function test() {
  const p = new YahooFinanceDataProvider();
  const obs = await p.getObservation('NIFTYBEES', new Date('2026-08-25T00:00:00.000Z'), 'NIFTYBEES.NS');
  console.log(obs);
}
test();
