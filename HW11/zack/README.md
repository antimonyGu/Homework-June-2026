# HW11 — JavaScript Backend Part 1 (API, Node, Express)

- `note.md` — answers to the 22 Q&A questions.
- `coding/` — the 6 coding tasks (details below).
- Peer mock recording: _to be added after the peer mock session_.

## Setup

Requires Node.js 18+ (developed on Node 26). Install once from the `coding/` directory —
one shared `package.json` covers all tasks (only tasks 4–6 need dependencies:
`express`, `helmet`, `cors`):

```bash
cd coding
npm install
```

All commands below are run from `coding/`. Each server uses its own default port
(3003–3006), so they can all run at the same time; override with `PORT=xxxx`.

---

## Task 1 — JSON Request Validator (`1-json-validator/`)

Validates a JSON file: syntax, root type (object/array), and business rules for a user
object (`name`, `email`, `role` must be non-empty strings). Extra credit: `--pretty`
output and validating an array of users.

```bash
node 1-json-validator/validate-json.js 1-json-validator/samples/valid-user.json
# Valid JSON

node 1-json-validator/validate-json.js 1-json-validator/samples/invalid-syntax.json
# Invalid JSON syntax: Expected double-quoted property name ... (trailing comma)

node 1-json-validator/validate-json.js 1-json-validator/samples/invalid-business.json
# Valid JSON syntax, but invalid business data:
#   - user: missing required field "email"
#   - user: field "role" must be a non-empty string

# Extra credit: array of users + pretty printing
node 1-json-validator/validate-json.js 1-json-validator/samples/valid-users-array.json --pretty
```

Exit code is `0` for valid input and `1` for any failure, so it composes with shell scripts.

## Task 2 — File Summary Tool (`2-file-summary/`)

Prints name, extension, absolute path, size, line count, and word count using only
`fs/promises` + `path` (no sync APIs). Extra credit: pass a directory to summarize all
`.txt`/`.md` files inside it, sorted by size (largest first).

```bash
node 2-file-summary/file-summary.js 2-file-summary/samples/notes.txt   # one file
node 2-file-summary/file-summary.js 2-file-summary/samples             # directory mode
node 2-file-summary/file-summary.js missing.txt                        # clean ENOENT error
```

## Task 3 — Native Node HTTP Server (`3-native-http/`, port 3003)

REST-like server built on the raw `http` module — manual routing, manual body parsing,
and a `sendJson` helper. Uses status codes 200/201/400/404/405. Extra credit:
`?role=` filtering and request logging with response time.

```bash
node 3-native-http/server.js
```

```bash
curl localhost:3003/health                          # {"status":"ok"}
curl localhost:3003/api/time                        # ISO timestamp
curl localhost:3003/api/users                       # user list
curl "localhost:3003/api/users?role=admin"          # filtered (extra credit)
curl localhost:3003/api/users/2                     # one user, 404 if missing
curl -X POST localhost:3003/api/users \
  -H 'Content-Type: application/json' \
  -d '{"name":"Dave","email":"dave@example.com","role":"student"}'   # 201
curl -X POST localhost:3003/api/users -d '{bad'     # 400 invalid JSON
curl -X DELETE localhost:3003/health                # 405
```

## Task 4 — Express User Directory API (`4-express-users/`, port 3004)

Full CRUD over in-memory users (`id`, `name`, `email`, `role`, `createdAt`), with routes
split into a Router module (`routes/users.js`, extra credit). List responses include a
`pagination` block; errors are always `{ "error": { "message", "details?" } }`.

```bash
node 4-express-users/server.js
```

```bash
curl "localhost:3004/users?page=1&limit=2"          # pagination (req.query)
curl "localhost:3004/users?role=mentor"             # role filter
curl "localhost:3004/users?q=ali"                   # keyword search (extra credit)
curl localhost:3004/users/3                         # req.params
curl -X POST localhost:3004/users -H 'Content-Type: application/json' \
  -d '{"name":"Dave","email":"dave@example.com","role":"student"}'      # req.body, 201
curl -X PUT localhost:3004/users/4 -H 'Content-Type: application/json' \
  -d '{"name":"Dave II","email":"dave2@example.com","role":"mentor"}'   # full replace
curl -X PATCH localhost:3004/users/4 -H 'Content-Type: application/json' \
  -d '{"role":"admin"}'                                                 # partial update
curl -X DELETE localhost:3004/users/4               # 204
```

Validation: `role` must be `student`/`mentor`/`admin`; PUT requires all fields, PATCH
accepts any subset (but at least one); invalid ids, unknown users, and malformed JSON
bodies return 400/404 with the consistent error shape.

## Task 5 — Express Middleware Lab (`5-middleware-lab/`, port 3005)

All six middleware live in `middleware.js`; `server.js` wires them up.

**Middleware execution order** (registration order = execution order):

1. `helmet()` — security headers (extra credit)
2. `cors()` — CORS headers (extra credit)
3. `requestId` — first custom middleware, so every later log/error can include the id
4. `requestLogger` — starts the timer, logs `[id] METHOD url status - Nms` on finish
5. `rateLimiter` — in-memory fixed window, 30 req/min per IP → 429 (extra credit)
6. `express.json()`
7. routes — `/profile` adds `auth` (401), `/admin/reports` adds `auth` **then**
   `requireRole('admin')` (403) — per-route order matters too, since `requireRole`
   reads the `req.user` that `auth` sets
8. `notFound` — JSON 404, only reached when no route matched
9. `errorHandler` — last; catches everything passed to `next(err)`; 4 params required

```bash
node 5-middleware-lab/server.js
```

```bash
curl localhost:3005/public
curl localhost:3005/profile                                              # 401 (no token)
curl -H "Authorization: Bearer student-token" localhost:3005/profile     # 200
curl -H "Authorization: Bearer student-token" localhost:3005/admin/reports  # 403
curl -H "Authorization: Bearer admin-token"   localhost:3005/admin/reports  # 200
curl localhost:3005/error-demo              # sync error via next(err)
curl "localhost:3005/error-demo?async=1"    # async error forwarded to next(err)
curl localhost:3005/nope                    # JSON 404
for i in $(seq 1 40); do curl -s -o /dev/null -w "%{http_code} " localhost:3005/public; done
# ... 200s turn into 429s once the 30/min budget is spent
```

Valid demo tokens: `student-token`, `mentor-token`, `admin-token`. Every response and
log line carries the request id (also returned as the `X-Request-Id` header).

**Extra credit — helmet & cors:**
- **helmet** sets defensive HTTP response headers: `Content-Security-Policy`,
  `X-Content-Type-Options: nosniff`, `Strict-Transport-Security`, etc. It mitigates
  whole classes of attacks (XSS, MIME sniffing, clickjacking) with one line.
- **cors** answers browser preflight (`OPTIONS`) requests and sets
  `Access-Control-Allow-*` headers so frontends served from a *different origin*
  (e.g. `localhost:5173` in dev) are allowed to call this API. Without it the browser
  blocks the response; it is a browser-enforced policy, not server-side security.

## Task 6 — Async Error Handling Refactor (`6-async-refactor/`, port 3006)

`asyncHandler(fn)` wraps every async route and forwards Promise rejections to
`next(err)`, so no route needs its own `try/catch` and every async error reaches the
global error middleware. A `process.on('unhandledRejection')` hook logs anything that
still slips through.

```javascript
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
```

```bash
node 6-async-refactor/server.js
```

```bash
curl localhost:3006/slow-success    # 200 after ~300ms
curl localhost:3006/slow-fail       # throws after 300ms → 500 from error middleware
curl localhost:3006/read-file       # async fs/promises read of sample.txt
curl localhost:3006/event-order     # extra credit, see below
```

**Extra credit — observed `/event-order` output:**

```json
{
  "executionOrder": ["synchronous", "process.nextTick", "Promise.then", "setTimeout(0)"]
}
```

Why: synchronous code always runs to completion first; then Node fully drains the
`process.nextTick` queue; then the Promise microtask queue (`.then` callbacks); and only
then does the event loop advance to its timers phase, where the `setTimeout(..., 0)`
callback finally runs.
