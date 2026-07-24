/**
 * Task 3: Native Node HTTP Server (no Express)
 *
 * Routes:
 *   GET  /health          -> { "status": "ok" }
 *   GET  /api/time        -> current ISO timestamp
 *   GET  /api/users       -> in-memory user list (extra credit: ?role=admin filter)
 *   GET  /api/users/:id   -> one user by id (404 if missing)
 *   POST /api/users       -> create a user from the JSON request body
 *
 * Status codes used: 200, 201, 400, 404, 405.
 * Extra credit: query-parameter filtering + request logging with response time.
 *
 * Run:  node server.js   (default port 3003, override with PORT env var)
 */

import http from 'http';

const PORT = process.env.PORT || 3003;

// ---------------------------------------------------------------------------
// In-memory data
// ---------------------------------------------------------------------------
let nextId = 4;
const users = [
  { id: 1, name: 'Alice', email: 'alice@example.com', role: 'admin' },
  { id: 2, name: 'Bob', email: 'bob@example.com', role: 'mentor' },
  { id: 3, name: 'Carol', email: 'carol@example.com', role: 'student' },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Requirement 4: one small helper for every JSON response. */
function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

/** Collects the request body stream and parses it as JSON (rejects on bad JSON). */
function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      try {
        resolve(raw === '' ? {} : JSON.parse(raw));
      } catch {
        reject(new Error('Request body is not valid JSON'));
      }
    });
    req.on('error', reject);
  });
}

// ---------------------------------------------------------------------------
// Route handlers
// ---------------------------------------------------------------------------

function handleListUsers(res, url) {
  // Extra credit: /api/users?role=admin
  const role = url.searchParams.get('role');
  const result = role ? users.filter((u) => u.role === role) : users;
  sendJson(res, 200, result);
}

function handleGetUser(res, idSegment) {
  const id = Number(idSegment);
  if (!Number.isInteger(id)) {
    return sendJson(res, 400, { error: 'User id must be an integer' });
  }
  const user = users.find((u) => u.id === id);
  if (!user) {
    return sendJson(res, 404, { error: `User ${id} not found` });
  }
  sendJson(res, 200, user);
}

async function handleCreateUser(req, res) {
  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    return sendJson(res, 400, { error: err.message });
  }

  const { name, email, role } = body;
  const missing = ['name', 'email', 'role'].filter((f) => !body[f]);
  if (missing.length > 0) {
    return sendJson(res, 400, { error: `Missing required field(s): ${missing.join(', ')}` });
  }

  const user = { id: nextId++, name, email, role };
  users.push(user);
  sendJson(res, 201, user);
}

// ---------------------------------------------------------------------------
// Server: manual routing on method + pathname
// ---------------------------------------------------------------------------

const server = http.createServer(async (req, res) => {
  const start = Date.now();
  // Extra credit: log method, URL, status code, and response time.
  res.on('finish', () => {
    console.log(`${req.method} ${req.url} ${res.statusCode} - ${Date.now() - start}ms`);
  });

  const url = new URL(req.url, `http://${req.headers.host}`);
  const { pathname } = url;
  const userIdMatch = pathname.match(/^\/api\/users\/([^/]+)$/);

  try {
    if (pathname === '/health') {
      if (req.method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed' });
      return sendJson(res, 200, { status: 'ok' });
    }

    if (pathname === '/api/time') {
      if (req.method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed' });
      return sendJson(res, 200, { time: new Date().toISOString() });
    }

    if (pathname === '/api/users') {
      if (req.method === 'GET') return handleListUsers(res, url);
      if (req.method === 'POST') return handleCreateUser(req, res);
      return sendJson(res, 405, { error: 'Method not allowed' });
    }

    if (userIdMatch) {
      if (req.method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed' });
      return handleGetUser(res, userIdMatch[1]);
    }

    sendJson(res, 404, { error: `Route not found: ${pathname}` });
  } catch (err) {
    console.error('Unexpected error:', err);
    sendJson(res, 500, { error: 'Internal server error' });
  }
});

server.listen(PORT, () => {
  console.log(`Native HTTP server listening on http://localhost:${PORT}`);
});
