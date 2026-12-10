import 'dotenv/config';
import mongoose from 'mongoose';
import { app } from './app.js';

const { PORT = 5000, MONGODB_URI } = process.env;

try {
  if (!MONGODB_URI) throw new Error('MONGODB_URI is not set (see .env.example)');
  await mongoose.connect(MONGODB_URI);
  app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
} catch (err) {
  console.error('Startup failed:', err.message);
  process.exit(1);
}
