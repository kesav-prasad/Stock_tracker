const { SeriesEngine } = require('./dist/services/SeriesEngine.js');
async function run() {
  const current = await SeriesEngine.getCurrentSeries(new Date());
  console.log(current);
}
run();
