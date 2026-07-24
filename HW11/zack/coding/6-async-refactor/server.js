/**
 * Task 6: Async Error Handling Refactor
 *
 * Problem: in Express 4, a rejected Promise inside an async route handler is
 * NOT caught by Express — without try/catch in every route the request hangs
 * and the rejection becomes an unhandledRejection.
 *
 * Solution: wrap every async handler in asyncHandler(fn), which catches the
 * rejection and forwards it to next(err), so ALL async errors reach the
 * global error middleware — no per-route try/catch anywhere in this file.
 *
 * Routes:
 *   GET /slow-success  waits 300ms, returns success
 *   GET /slow-fail     waits 300ms, throws — lands in error middleware
 *   GET /read-file     reads ./sample.txt asynchronously, returns content
 *   GET /event-order   extra credit: setTimeout vs Promise.then vs
 *                      process.nextTick execution order (results in README)
 *
 * Run:  node server.js   (default port 3006, override with PORT env var)
 */

import express from 'express';
import { readFile } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3006;
const app = express();

// Requirement 4: global safety net. With asyncHandler in place nothing should
// reach this in normal operation — it catches the bugs we DIDN'T anticipate.
process.on('unhandledRejection', (reason) => {
  console.error('[unhandledRejection]', reason);
});

/**
 * Requirement 1: asyncHandler(fn).
 * Runs the handler, and if the returned Promise rejects (or fn throws
 * synchronously — Promise.resolve().then() catches that too), forwards the
 * error to next(err) so Express's error middleware handles it.
 */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// --- routes: note there is no try/catch in any of them (requirement 2) ---

app.get('/slow-success', asyncHandler(async (req, res) => {
  await sleep(300);
  res.json({ message: 'Finished after 300ms', ok: true });
}));

app.get('/slow-fail', asyncHandler(async (req, res) => {
  await sleep(300);
  // Without asyncHandler this rejection would never reach the error
  // middleware: the request would hang and Node would report an
  // unhandledRejection instead.
  throw new Error('Something exploded after 300ms');
}));

app.get('/read-file', asyncHandler(async (req, res) => {
  const content = await readFile(path.join(__dirname, 'sample.txt'), 'utf8');
  res.type('text/plain').send(content);
}));

// Extra credit: microtask vs macrotask ordering. The route fires all four,
// collects the order they actually ran in, and returns it. Observed output
// is documented in the README.
app.get('/event-order', asyncHandler(async (req, res) => {
  const order = [];

  const done = new Promise((resolve) => {
    setTimeout(() => {
      order.push('setTimeout(0)');
      resolve(); // setTimeout runs last of the four, so it closes the race
    }, 0);
    Promise.resolve().then(() => order.push('Promise.then'));
    process.nextTick(() => order.push('process.nextTick'));
    order.push('synchronous');
  });

  await done;
  res.json({
    executionOrder: order,
    explanation:
      'sync code first; then the nextTick queue; then the Promise microtask queue; timers only on the next event-loop turn',
  });
}));

// --- global error middleware: the single place async errors end up ---
app.use((err, req, res, next) => {
  console.error(`[error] ${req.method} ${req.originalUrl}:`, err.message);
  res.status(err.status || 500).json({ error: { message: err.message } });
});

app.listen(PORT, () => {
  console.log(`Async refactor demo listening on http://localhost:${PORT}`);
});
