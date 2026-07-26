const express = require('express');
const tasksRouter = require('./routes/tasks');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

const app = express();

// Parse incoming JSON bodies. Malformed JSON throws here automatically,
// which our error handler below turns into a clean 400 instead of a crash.
app.use(express.json());

// Minimal request logger — helpful while developing, cheap to keep.
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.originalUrl}`);
  next();
});

// Health check — lets you (or a monitoring tool) confirm the server is alive
// without touching real data.
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', uptime: process.uptime() });
});

app.use('/api/tasks', tasksRouter);

// Catch requests to routes that don't exist.
app.use(notFoundHandler);

// Catch malformed JSON bodies and any other thrown/forwarded errors.
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Malformed JSON in request body' });
  }
  errorHandler(err, req, res, next);
});

module.exports = app;
