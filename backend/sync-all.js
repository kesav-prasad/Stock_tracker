const { PrismaClient } = require('@prisma/client');
const { DataIngestionService } = require('./dist/services/DataIngestionService');

async function sync() {
  const service = new DataIngestionService();
  console.log("Starting full sync...");
  await service.ingestDataForDate(new Date());
  console.log("Sync complete!");
}

sync().catch(console.error);
