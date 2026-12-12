export function notFound(_req, res) {
  res.status(404).json({ success: false, message: 'Route not found.', errors: [] });
}

export function errorHandler(err, _req, res, _next) {
  let status = err.status || 500;
  let message = err.message || 'Something went wrong.';
  let errors = [];
  if (err.type === 'entity.too.large') {
    status = 413;
    message = 'Request body is too large.';
  } else if (err instanceof SyntaxError && 'body' in err) {
    status = 400;
    message = 'Request body must contain valid JSON.';
  } else if (err.name === 'ValidationError') {
    status = 400;
    errors = Object.values(err.errors).map(({ path, message: detail }) => ({ field: path, message: detail }));
    message = 'Please check the submitted values.';
  } else if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid resource ID.';
  } else if (err.code === 11000) {
    status = 409;
    message = 'That value is already in use.';
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    status = 401;
    message = 'Your session is invalid or expired. Please sign in again.';
  }
  if (status >= 500) message = process.env.NODE_ENV === 'production' ? 'Something went wrong.' : message;
  if (status >= 500) console.error(err);
  res.status(status).json({ success: false, message, errors });
}
