import mongoose from 'mongoose';
import logger from './logger.js';

/**
 * Connect to MongoDB and set up lifecycle listeners
 */
const connectDB = async () => {
  const mongodbUri = process.env.MONGODB_URI;

  if (!mongodbUri) {
    logger.error('MONGODB_URI environment variable is missing!');
    process.exit(1);
  }

  try {
    // Configure mongoose options if needed (defaults are fine in v6+)
    const conn = await mongoose.connect(mongodbUri);
    logger.info(`MongoDB Connected successfully to host: ${conn.connection.host}`);
  } catch (error) {
    logger.error(`Initial MongoDB connection error: ${error.message}`);
    process.exit(1);
  }

  // Handle connection events after initial connection
  mongoose.connection.on('error', (err) => {
    logger.error(`MongoDB connection error event: ${err.message}`);
  });

  mongoose.connection.on('disconnected', () => {
    logger.warn('MongoDB disconnected');
  });

  // Graceful shutdown listener
  process.on('SIGINT', async () => {
    try {
      await mongoose.connection.close();
      logger.info('MongoDB connection closed through app termination');
      process.exit(0);
    } catch (err) {
      logger.error(`Error closing MongoDB connection: ${err.message}`);
      process.exit(1);
    }
  });
};

export default connectDB;
