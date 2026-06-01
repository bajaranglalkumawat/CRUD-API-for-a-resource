import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import logger from './config/logger.js';
import productRoutes from './routes/product.routes.js';
import errorHandler from './middlewares/errorHandler.js';

const app = express();

// Basic Security Middlewares
app.use(helmet());
app.use(cors());

// Custom logging integration between Morgan (HTTP requests) and Winston
const morganStream = {
  write: (message) => logger.info(message.trim()),
};
app.use(morgan(':method :url :status :res[content-length] - :response-time ms', { stream: morganStream }));

// Body Parsing Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve API documentation/routing home
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to the Products CRUD API. Refer to README.md or use /api/products endpoints.',
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'UP',
    timestamp: new Date().toISOString(),
    uptime: `${process.uptime().toFixed(2)}s`,
  });
});

// Mount Routes
app.use('/api/products', productRoutes);

// Catch 404 (Route not found) and pass it to the error handler
app.use((req, res, next) => {
  const error = new Error(`Route not found - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
});

// Centralized error handler
app.use(errorHandler);

export default app;
