import cors from 'cors';
import express from 'express';
import items from './routes/items.js';
import { errorHandler, notFound } from './middleware/errors.js';

export const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '10kb' }));
app.use('/api/items', items);
app.use(notFound);
app.use(errorHandler);
