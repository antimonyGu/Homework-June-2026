/**
 * Task 5: all custom middleware for the middleware lab.
 *
 * Exported:
 *   requestId    - attaches a unique id to req.requestId (runs first so every
 *                  log line and error response can include it)
 *   requestLogger- logs method, URL, status code, response time, request id
 *   auth         - validates "Authorization: Bearer <token>", 401 on failure
 *   requireRole  - factory: 403 unless the authenticated user has the role
 *   rateLimiter  - extra credit: simple in-memory fixed-window rate limiter
 *   notFound     - JSON 404 for unmatched routes
 *   errorHandler - consistent JSON error format (must have 4 params!)
 */

import crypto from 'crypto';

// Fake token store standing in for a real session/JWT system.
const TOKENS = {
  'student-token': { name: 'Carol', role: 'student' },
  'mentor-token': { name: 'Bob', role: 'mentor' },
  'admin-token': { name: 'Alice', role: 'admin' },
};

/** 2. Generate a unique id and attach it to req.requestId. */
export function requestId(req, res, next) {
  req.requestId = crypto.randomUUID();
  res.setHeader('X-Request-Id', req.requestId);
  next();
}

/** 1. Log method, URL, status code, and response time (with the request id). */
export function requestLogger(req, res, next) {
  const start = Date.now();
  // The status code only exists after the response is sent, so log on 'finish'.
  res.on('finish', () => {
    console.log(
      `[${req.requestId}] ${req.method} ${req.originalUrl} ${res.statusCode} - ${Date.now() - start}ms`
    );
  });
  next();
}

/** 3. Read "Authorization: Bearer <token>"; reject missing/invalid with 401. */
export function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({
      error: { message: 'Missing or malformed Authorization header (expected "Bearer <token>")', requestId: req.requestId },
    });
  }

  const user = TOKENS[token];
  if (!user) {
    return res.status(401).json({
      error: { message: 'Invalid token', requestId: req.requestId },
    });
  }

  req.user = user;
  next();
}

/** 4. Factory: only let through users whose role matches. Must run after auth. */
export function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({
        error: { message: `Requires role "${role}"`, requestId: req.requestId },
      });
    }
    next();
  };
}

/**
 * Extra credit 1: in-memory fixed-window rate limiter.
 * Allows `max` requests per `windowMs` per client IP, then answers 429.
 */
export function rateLimiter({ windowMs = 60_000, max = 30 } = {}) {
  const hits = new Map(); // ip -> { count, windowStart }

  return (req, res, next) => {
    const now = Date.now();
    const entry = hits.get(req.ip);

    if (!entry || now - entry.windowStart >= windowMs) {
      hits.set(req.ip, { count: 1, windowStart: now });
      return next();
    }

    entry.count += 1;
    if (entry.count > max) {
      const retryAfterSec = Math.ceil((entry.windowStart + windowMs - now) / 1000);
      res.setHeader('Retry-After', retryAfterSec);
      return res.status(429).json({
        error: { message: 'Too many requests, slow down', requestId: req.requestId },
      });
    }
    next();
  };
}

/** 5. JSON 404 for any route nothing else matched. Registered after all routes. */
export function notFound(req, res) {
  res.status(404).json({
    error: { message: `Route not found: ${req.method} ${req.originalUrl}`, requestId: req.requestId },
  });
}

/**
 * 6. Central error handler — consistent JSON error format.
 * Express recognizes error middleware ONLY by its 4-parameter signature
 * (err, req, res, next); removing `next` would turn this into a normal
 * middleware that never receives errors.
 */
export function errorHandler(err, req, res, next) {
  console.error(`[${req.requestId}] ERROR:`, err.message);
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Internal server error',
      requestId: req.requestId,
    },
  });
}
