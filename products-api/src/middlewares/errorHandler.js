import logger from '../config/logger.js';

/**
 * Centered error handler middleware for Express
 */
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log the full error internally
  logger.error(`${err.name || 'Error'}: ${err.message}`, { stack: err.stack });

  // 1. Mongoose Bad ObjectId (Cast Error)
  if (err.name === 'CastError') {
    const message = `Resource not found with id of ${err.value}`;
    error = { statusCode: 400, message };
  }

  // 2. Mongoose Duplicate Key (e.g. duplicate product name or SKU)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const val = err.keyValue[field];
    const message = `Duplicate field value entered: ${field} = '${val}'. Please use another value!`;
    error = { statusCode: 400, message };
  }

  // 3. Mongoose Validation Error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map((val) => val.message);
    error = { statusCode: 400, message, fields: Object.keys(err.errors) };
  }

  // Define response properties
  const statusCode = error.statusCode || err.statusCode || 500;
  const message = error.message || 'Internal Server Error';

  res.status(statusCode).json({
    success: false,
    error: {
      status: statusCode,
      message: Array.isArray(message) ? message.join(', ') : message,
      details: error.fields ? error.message : undefined, // List of fields that failed validation
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    },
  });
};

export default errorHandler;
