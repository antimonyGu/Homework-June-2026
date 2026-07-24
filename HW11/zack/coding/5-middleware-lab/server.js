/**
 * Task 5: Express Middleware Lab
 *
 * Middleware execution order (registration order == execution order):
 *
 *   1. helmet()        - sets security-related response headers   (extra credit)
 *   2. cors()          - sets CORS headers for cross-origin calls (extra credit)
 *   3. requestId       - FIRST custom middleware, so every later log/error
 *                        can reference req.requestId
 *   4. requestLogger   - starts the response timer, logs on finish
 *   5. rateLimiter     - rejects clients that exceed the request budget (extra credit)
 *   6. express.json()  - parses JSON bodies before any route reads req.body
 *   7. routes          - /public is open; /profile adds `auth`;
 *                        /admin/reports adds `auth` THEN `requireRole('admin')`
 *                        (order inside a route's middleware list matters too:
 *                        requireRole needs req.user, which auth sets)
 *   8. notFound        - runs only when no route above matched
 *   9. errorHandler    - LAST; receives anything passed to next(err)
 *
 * Run:  node server.js   (default port 3005, override with PORT env var)
 *
 * Try:
 *   curl http://localhost:3005/public
 *   curl http://localhost:3005/profile                                   # 401
 *   curl -H "Authorization: Bearer student-token" http://localhost:3005/profile
 *   curl -H "Authorization: Bearer student-token" http://localhost:3005/admin/reports  # 403
 *   curl -H "Authorization: Bearer admin-token"   http://localhost:3005/admin/reports
 *   curl http://localhost:3005/error-demo                                # sync next(err)
 *   curl http://localhost:3005/error-demo?async=1                        # async error
 */

import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import {
  requestId,
  requestLogger,
  auth,
  requireRole,
  rateLimiter,
  notFound,
  errorHandler,
} from './middleware.js';

const PORT = process.env.PORT || 3005;
const app = express();

// --- global middleware (see execution-order comment above) ---
app.use(helmet());
app.use(cors());
app.use(requestId);
app.use(requestLogger);
app.use(rateLimiter({ windowMs: 60_000, max: 30 }));
app.use(express.json());

// --- routes ---

// No auth required.
app.get('/public', (req, res) => {
  res.json({ message: 'Hello from a public route', requestId: req.requestId });
});

// auth runs before the handler; without a valid Bearer token this is a 401.
app.get('/profile', auth, (req, res) => {
  res.json({ message: `Hello ${req.user.name}`, role: req.user.role, requestId: req.requestId });
});

// auth first (sets req.user), then requireRole checks it — 403 for non-admins.
app.get('/admin/reports', auth, requireRole('admin'), (req, res) => {
  res.json({
    message: 'Top-secret admin report',
    generatedFor: req.user.name,
    requestId: req.requestId,
  });
});

// Demonstrates both error paths reaching errorHandler:
//   /error-demo          -> synchronous error passed with next(err)
//   /error-demo?async=1  -> error thrown inside async work, forwarded manually
//                           (in Express 4 an uncaught async rejection would
//                           NOT reach errorHandler — see Task 6's asyncHandler)
app.get('/error-demo', (req, res, next) => {
  if (req.query.async) {
    setTimeout(() => {
      try {
        throw new Error('Async demo error (thrown 100ms later)');
      } catch (err) {
        next(err);
      }
    }, 100);
    return;
  }
  next(new Error('Sync demo error (passed via next(err))'));
});

// --- tail of the pipeline ---
app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Middleware lab listening on http://localhost:${PORT}`);
});
