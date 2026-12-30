/**
 * asyncHandler wrapper.
 *
 * Wraps an async Express route handler so that rejected promises are
 * forwarded to Express's error-handling middleware via `next()`, avoiding
 * unhandled rejection crashes.
 *
 * @param {Function} handler - The async Express route handler to wrap.
 * @returns {Function} A wrapped Express middleware function.
 */
export default function asyncHandler(handler) {
  return function wrappedHandler(req, res, next) {
    return Promise.resolve(handler(req, res, next)).catch(next);
  };
}
