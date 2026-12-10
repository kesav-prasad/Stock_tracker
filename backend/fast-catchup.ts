import { PrismaClient } from '@prisma/client';
import yahooFinance from 'yahoo-finance2';
import { formatInTimeZone } from 'date-fns-tz';
import { startOfDay, addDays, isAfter, isEqual, isBefore } from 'date-fns';
import { CalculationEngine } from './src/services/CalculationEngine';
import { SeriesEngine } from './src/services/SeriesEngine';
import { MarketCalendarService } from './src/services/MarketCalendarService';
import { ArchiveService } from './src/services/ArchiveService';

const prisma = new PrismaClient();

// Format symbol for Yahoo Finance
function formatSymbol(symbol: string, providerSymbol?: string | null): string {
  if (providerSymbol) return providerSymbol;
  return symbol.endsWith('.NS') || symbol.endsWith('.BO') ? symbol : `${symbol}.NS`;
}

async function run() {
  console.log("Starting FAST catchup...");
  const latestMetric = await prisma.dailyMetric.findFirst({ orderBy: { date: 'desc' } });
  if (!latestMetric) return console.log("No metrics found.");
  
  const startDate = addDays(new Date(latestMetric.date), 1);
  let targetDate = startOfDay(new Date());
  
  if (startDate > targetDate) return console.log("Already caught up.");

  const period1Str = formatInTimeZone(startDate, 'Asia/Kolkata', 'yyyy-MM-dd');
  const period2Str = formatInTimeZone(addDays(targetDate, 1), 'Asia/Kolkata', 'yyyy-MM-dd');
  console.log(`Fetching chunk ${period1Str} to ${period2Str}...`);

  const instruments = await prisma.instrument.findMany({ where: { isActive: true } });
  const allQuotes = new Map<number, any>();

  // Fetch all quotes in parallel batches
  const batchSize = 10;
  for (let i = 0; i < instruments.length; i += batchSize) {
    const batch = instruments.slice(i, i + batchSize);
    await Promise.all(batch.map(async (inst) => {
      try {
        const symbol = formatSymbol(inst.symbol, inst.providerSymbol);
        const chartData = await yahooFinance.chart(symbol, { period1: period1Str, period2: period2Str });
        const quotes = chartData?.quotes || [];
        allQuotes.set(inst.id, quotes);
      } catch (err) {
        console.error(`Failed to fetch ${inst.symbol}:`, err);
        allQuotes.set(inst.id, []);
      }
    }));
    console.log(`Fetched ${Math.min(i + batchSize, instruments.length)} / ${instruments.length}`);
    await new Promise(res => setTimeout(res, 500)); // Short pause between batches
  }

  // Now process day by day in memory
  let currentDate = startDate;
  while (currentDate.getTime() <= targetDate.getTime()) {
    const isTradeDay = await MarketCalendarService.isValidTradingSession(currentDate);
    if (!isTradeDay) {
      currentDate = addDays(currentDate, 1);
      continue;
    }
    
    console.log(`Processing date: ${currentDate.toISOString()}`);
    
    // Check series boundary
    const currentSeries = await SeriesEngine.getCurrentSeries(currentDate);
    let dbSeries = await prisma.series.findFirst({ where: { referenceDate: currentSeries.referenceDate } });
    if (!dbSeries) {
      dbSeries = await prisma.series.create({ data: currentSeries });
    }

    const oldSeries = await prisma.series.findFirst({
      where: { isFinalized: false, expectedExpiryDate: { lt: currentDate } }
    });

    if (oldSeries) {
      console.log(`Finalizing old series ${oldSeries.expectedExpiryDate}...`);
      await ArchiveService.finalizeSeries(oldSeries.id, process.env.ARCHIVE_DIR || './archives');
    }

    // Prepare batch inserts for this date
    const dateStr = formatInTimeZone(currentDate, 'Asia/Kolkata', 'yyyy-MM-dd');
    const newMetrics = [];
    const newObservations = [];
    
    // We need previous session close to calculate todayChange
    // We can get it from the last metric in DB for this instrument
    
    for (const inst of instruments) {
      const quotes = allQuotes.get(inst.id) || [];
      const quote = quotes.find((q: any) => formatInTimeZone(new Date(q.date), 'Asia/Kolkata', 'yyyy-MM-dd') === dateStr);
      
      const rawPrice = quote?.close ?? null;
      if (rawPrice === null) continue;

      const previousMetric = await prisma.dailyMetric.findFirst({
        where: { instrumentId: inst.id, date: { lt: currentDate } },
        orderBy: { date: 'desc' }
      });
      
      const prevClose = previousMetric?.price ?? null;
      const todayChange = prevClose ? CalculationEngine.calculateTodayChange(rawPrice, prevClose) : null;
      
      // Get reference prices
      const refMetric = await prisma.dailyMetric.findFirst({
        where: { instrumentId: inst.id, date: currentSeries.referenceDate }
      });
      const refPrice = refMetric?.price ?? rawPrice;
      const seriesChange = CalculationEngine.calculateSeriesChange(rawPrice, refPrice);

      const ytdRefMetric = await prisma.dailyMetric.findFirst({
        where: { instrumentId: inst.id, date: { gte: new Date('2026-01-01') } },
        orderBy: { date: 'asc' }
      });
      const ytdRefPrice = ytdRefMetric?.price ?? rawPrice;
      const ytdChange = CalculationEngine.calculateYtdChange(rawPrice, ytdRefPrice);

      newObservations.push({
        instrumentId: inst.id,
        date: currentDate,
        price: rawPrice
      });

      newMetrics.push({
        instrumentId: inst.id,
        seriesId: dbSeries.id,
        date: currentDate,
        price: rawPrice,
        referencePrice: refPrice,
        previousClosePrice: prevClose,
        todayChange,
        seriesChange,
        ytdReferenceDate: new Date('2026-01-01'),
        ytdReferencePrice: ytdRefPrice,
        ytdChange,
        status: 'VERIFIED'
      });
    }

    if (newObservations.length > 0) {
      await prisma.priceObservation.createMany({ data: newObservations, skipDuplicates: true });
    }
    if (newMetrics.length > 0) {
      await prisma.dailyMetric.createMany({ data: newMetrics, skipDuplicates: true });
    }
    
    currentDate = addDays(currentDate, 1);
  }
  
  console.log("FAST Catchup complete!");
}

run().catch(console.error).finally(() => prisma.$disconnect());
