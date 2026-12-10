process.env.TZ = 'Asia/Kolkata';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import prisma from './db';

dotenv.config();

import instrumentsRouter from './routes/instruments';
import calendarRouter from './routes/calendar';
import searchRouter from './routes/search';
import apiRoutes from './routes/api';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api', apiRoutes);
app.use('/api/instruments', instrumentsRouter);
app.use('/api/calendar', calendarRouter);
app.use('/api/search', searchRouter);

app.get('/api/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', db: 'connected' });
  } catch (error) {
    res.status(500).json({ status: 'error', db: 'disconnected' });
  }
});

async function onStartup() {
  try {
    const versionResult: any = await prisma.$queryRawUnsafe(`PRAGMA user_version;`);
    const currentVersion = versionResult?.[0]?.user_version ?? 0;
    if (currentVersion < 1) {
      console.log('Applying migration v1: Resetting all favourites to 0');
      await prisma.$executeRawUnsafe(`UPDATE Instrument SET isFavourite = 0, favouriteCreatedAt = NULL;`);
      await prisma.$executeRawUnsafe(`PRAGMA user_version = 1;`);
      console.log('Migration v1 applied successfully: all favourites cleared.');
    } else {
      // Safety check: if ALL instruments are marked as favourite (corrupted state), reset them
      const favCountResult: any = await prisma.$queryRawUnsafe(`SELECT COUNT(*) as count FROM Instrument WHERE isFavourite = 1;`);
      const totalCountResult: any = await prisma.$queryRawUnsafe(`SELECT COUNT(*) as count FROM Instrument;`);
      const favCount = favCountResult?.[0]?.count ?? 0;
      const totalCount = totalCountResult?.[0]?.count ?? 0;
      if (totalCount > 0 && favCount === totalCount) {
        console.log('Detected corruption: 100% of instruments were starred. Resetting all favourites to 0.');
        await prisma.$executeRawUnsafe(`UPDATE Instrument SET isFavourite = 0, favouriteCreatedAt = NULL;`);
      }
    }
  } catch (e: any) {
    console.warn('Startup check error (non-fatal):', e.message);
  }
}

app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  await onStartup();
});
