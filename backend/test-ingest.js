const { PrismaClient } = require('@prisma/client');
const { DataIngestionService } = require('./dist/services/DataIngestionService');

async function test() {
  const service = new DataIngestionService();
  await service.ingestDataForDate(new Date());
}

test().then(() => console.log('Done')).catch(console.error);
