import app from './app.js';
import dotenv from 'dotenv';
import { initializeDatabase } from './config/db.js';

dotenv.config();

const PORT = process.env.PORT || 5001;

async function startServer() {
  await initializeDatabase();
  app.listen(PORT, () => {
    console.log(`Backend server running on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
