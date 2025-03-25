import { connectDB } from './config/db.js';
import app from './app.js';
import { env } from './config/env.js';

const start = async () => {
  // Only connect to DB if MONGO_URI is defined or let's connect locally by default
  await connectDB();
  
  app.listen(env.PORT, () => {
    console.log(`Server running in ${env.NODE_ENV} mode on port ${env.PORT}`);
  });
};

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
