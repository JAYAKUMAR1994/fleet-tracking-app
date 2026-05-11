import { logger } from "../config/logger.js";

export const notFoundHandler = (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
};

export const errorHandler = (err, _req, res, _next) => {
  logger.error(err.message, { stack: err.stack });
  const status = err.statusCode || err.status || 500;
  res.status(status).json({
    message: status === 500 ? "Internal server error" : err.message,
    details: err.details
  });
};
