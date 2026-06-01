import dotenv from 'dotenv';
import app from './app.js';
import connectDB from './config/db.js';
import logger from './config/logger.js';

// Load environment variables
dotenv.config();

// Validate that environment variables are loaded
if (!process.env.MONGODB_URI) {
  logger.error('CRITICAL: MONGODB_URI is not set in environment variables!');
  process.exit(1);
}

// Connect to the Database
connectDB();

const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

const server = app.listen(PORT, () => {
  logger.info(`Products API Server is successfully running in [${NODE_ENV}] mode on port ${PORT}`);
});

// Handle unhandled promise rejections gracefully
process.on('unhandledRejection', (err) => {
  logger.error(`Unhandled Promise Rejection: ${err.message}`, { stack: err.stack });
  // Close server and exit gracefully
  server.close(() => {
    logger.info('API server closed due to unhandled promise rejection.');
    process.exit(1);
  });
});

// Handle uncaught exceptions gracefully
process.on('uncaughtException', (err) => {
  logger.error(`Uncaught Exception: ${err.message}`, { stack: err.stack });
  logger.info('Exiting process due to uncaught exception...');
  process.exit(1);
});
