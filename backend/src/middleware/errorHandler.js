const AppError = require('../utils/AppError');

exports.notFound = (req, res, next) => next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`));

// Central error-handling middleware (also handles AI API failures thrown as AppError 502)
exports.errorHandler = (err, req, res, next) => {
  let status = err.statusCode || 500;
  let message = err.message || 'Something went wrong';
  const extra = err.extra || {};

  if (err.name === 'CastError') { status = 400; message = `Invalid ${err.path}: ${err.value}`; }
  else if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join(', ');
  }
  else if (err.code === 11000) { status = 409; message = `Duplicate value for: ${Object.keys(err.keyValue).join(', ')}`; }
  else if (err.name === 'TokenExpiredError') { status = 401; message = 'Token expired'; }
  else if (err.name === 'JsonWebTokenError') { status = 401; message = 'Invalid token'; }
  else if (err.type === 'entity.parse.failed') { status = 400; message = 'Invalid JSON body'; }

  if (status >= 500) console.error(err);

  res.status(status).json({
    success: false,
    message: status >= 500 && !err.isOperational ? 'Internal server error' : message,
    ...extra,
  });
};
