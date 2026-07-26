// Catches anything that reaches next(err), or unexpected throws,
// so the API always responds with clean JSON instead of leaking a stack trace.
function errorHandler(err, req, res, next) {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
}

// Catches any request to a route that doesn't exist -> 404, not a silent hang.
function notFoundHandler(req, res) {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found` });
}

module.exports = { errorHandler, notFoundHandler };
