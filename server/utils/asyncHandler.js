/**
 * Wraps an async route handler and forwards rejected promises to
 * Express's error handling middleware, avoiding repetitive try/catch.
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
