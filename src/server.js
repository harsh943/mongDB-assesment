import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import morgan from 'morgan';
import { connectToDatabase, getDb, ensureCollections } from './services/db.js';
import profilesRouter from './routes/profiles.js';

const app = express();
const port = process.env.PORT || 4000;

app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/profiles', profilesRouter);

async function start() {
  await connectToDatabase();
  await ensureCollections();
  app.locals.db = getDb();
  app.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`Server listening on http://localhost:${port}`);
  });
}

start().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Failed to start server:', err);
  process.exit(1);
});


