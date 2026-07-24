# HW11 Notes — JavaScript Backend Part 1 (API, Node, Express)

## 1. What is an API? What problem does it solve between frontend and backend?

An API (Application Programming Interface) is a contract that defines how one piece of
software can talk to another — which endpoints exist, what inputs they accept, and what
outputs they return. Between frontend and backend, the API decouples the two sides: the
frontend doesn't need to know how data is stored or computed, it only needs to know the
agreed request/response shapes. This lets teams work in parallel, lets multiple clients
(web, mobile, other services) share one backend, and lets either side change its internal
implementation without breaking the other, as long as the contract stays stable. A common
pitfall is treating the API as an afterthought — changing response shapes without
versioning breaks every client at once.

## 2. What is JSON? What data types can JSON represent?

JSON (JavaScript Object Notation) is a lightweight, text-based data interchange format
derived from JavaScript object literal syntax, but it is language-independent. It can
represent six types: strings, numbers, booleans, `null`, objects (unordered key/value
pairs with string keys), and arrays (ordered lists). Notably it cannot represent
`undefined`, functions, `Date`, `Map`/`Set`, `BigInt`, or `NaN`/`Infinity` — dates are
usually serialized as ISO strings, and `JSON.stringify` silently drops `undefined` values
and functions, which is a common source of surprises.

## 3. What are common JSON format mistakes?

Frequent mistakes: using single quotes instead of double quotes for strings and keys;
leaving a trailing comma after the last item in an object or array; forgetting to quote
keys (`{name: "a"}` is valid JS but invalid JSON); adding comments (JSON has none);
using `undefined`, `NaN`, or `Infinity` as values; and concatenating multiple JSON
documents in one file. Another practical pitfall is sending a JSON body without the
`Content-Type: application/json` header, so the server's body parser never runs and
`req.body` is empty.

## 4. What is RESTful API? What does "resource" mean in REST?

REST (Representational State Transfer) is an architectural style for HTTP APIs: you model
your domain as resources addressed by URLs, manipulate them with the standard HTTP methods
(GET/POST/PUT/PATCH/DELETE), use status codes to communicate outcomes, and keep requests
stateless (each request carries everything the server needs). A "resource" is any named
entity the API exposes — a user, an order, a collection of users — identified by a URI like
`/users/42`. The URL names the *thing* (noun), and the HTTP method expresses the *action*
(verb), so `DELETE /users/42` is RESTful while `POST /deleteUser?id=42` is not.

## 5. What is CRUD? How does CRUD map to HTTP methods?

CRUD stands for the four basic persistence operations: Create, Read, Update, Delete.
In a REST API they map to HTTP methods: Create → `POST /users`, Read → `GET /users` or
`GET /users/:id`, Update → `PUT /users/:id` (full replace) or `PATCH /users/:id` (partial),
Delete → `DELETE /users/:id`. The mapping matters because methods carry semantics — caches,
proxies, and browsers assume GET is safe and PUT/DELETE are idempotent — so using
`GET /deleteUser` can lead to link prefetchers deleting your data.

## 6. What is the difference between POST, PUT, and PATCH?

`POST` creates a new subordinate resource under a collection (server usually assigns the
id) and is neither safe nor idempotent — sending it twice creates two resources. `PUT`
replaces the *entire* resource at a known URL with the request body; any field you omit is
gone, and repeating the same PUT yields the same final state (idempotent). `PATCH` applies
a *partial* update — only the fields present in the body change — and is not guaranteed
idempotent by spec (though simple field-merge PATCHes usually are). A common bug is using
PUT but only sending changed fields, silently wiping the rest of the resource.

## 7. What does idempotent mean in HTTP? Which common methods are idempotent?

An operation is idempotent when performing it once or many times leaves the server in the
same state — retries are safe. `GET`, `HEAD`, `OPTIONS`, `PUT`, and `DELETE` are
idempotent (deleting an already-deleted resource may return 404, but the state is the
same); `POST` and, by spec, `PATCH` are not. This matters for reliability: clients,
proxies, and retry logic can automatically re-send idempotent requests after a timeout,
but retrying a POST can double-charge a payment — which is why payment APIs add
idempotency keys.

## 8. List common HTTP status codes in 2xx, 3xx, 4xx, and 5xx. When would you use each category?

- **2xx — success**: `200 OK` (general success), `201 Created` (resource created, e.g. POST),
  `204 No Content` (success with empty body, e.g. DELETE).
- **3xx — redirection**: `301 Moved Permanently`, `302 Found` (temporary redirect),
  `304 Not Modified` (client's cached copy is still valid).
- **4xx — client error** (the request is wrong): `400 Bad Request`, `401 Unauthorized`,
  `403 Forbidden`, `404 Not Found`, `405 Method Not Allowed`, `409 Conflict`,
  `429 Too Many Requests`.
- **5xx — server error** (the server failed): `500 Internal Server Error`,
  `502 Bad Gateway`, `503 Service Unavailable`.

Rule of thumb: 4xx means "fix your request and try again," 5xx means "it's our fault,
retrying later may help." Returning 200 with an error message in the body is a common
anti-pattern that breaks caching and client error handling.

## 9. What is the difference between 400, 401, 403, and 404?

`400 Bad Request` — the request itself is malformed (invalid JSON, missing/invalid fields).
`401 Unauthorized` — really means *unauthenticated*: we don't know who you are; credentials
are missing or invalid, and you should authenticate and retry. `403 Forbidden` — we know
who you are, but you don't have permission for this resource; re-authenticating won't help.
`404 Not Found` — the resource doesn't exist (also sometimes used instead of 403 to avoid
revealing that a resource exists). Memory hook: 401 = "who are you?", 403 = "I know you,
but no", 404 = "there's nothing here".

## 10. What is Node.js? Why is Node.js not a framework?

Node.js is a JavaScript *runtime* — an environment that executes JavaScript outside the
browser, built on Chrome's V8 engine plus libuv for the event loop and async I/O, with
core modules like `fs`, `http`, and `path`. It is not a framework because it doesn't
impose application structure or provide web abstractions like routing or middleware; it
just gives you the platform and low-level APIs. Frameworks such as Express, Fastify, or
NestJS are libraries built *on top of* Node that add those conventions. Analogy: Node is
to Express what the browser is to React.

## 11. Why can Node.js handle many concurrent requests even though JavaScript runs on a single main thread?

Because Node is built around non-blocking I/O: when a request needs disk, network, or
database access, Node hands the operation to the OS kernel (or libuv's thread pool) and
immediately returns to serving other requests, instead of holding a thread hostage while
waiting. When the I/O completes, a callback is queued and the event loop picks it up.
Since typical web workloads are I/O-bound — most "work" is waiting — one thread can
juggle thousands of in-flight requests. The catch: CPU-heavy work (image processing,
huge JSON parsing, crypto in a loop) blocks that single thread and stalls *everyone*,
which is what worker threads or clustering are for.

## 12. What is the Event Loop in Node.js?

The event loop is the mechanism (implemented by libuv) that lets single-threaded Node
process asynchronous events: it repeatedly cycles through phases — timers (`setTimeout`/
`setInterval` callbacks), pending callbacks, poll (waiting for and dispatching I/O events),
check (`setImmediate`), and close callbacks — running the queued callbacks in each phase.
Between every callback it also drains the microtask queues (`process.nextTick` first,
then resolved Promises). Synchronous code always runs to completion first; only then does
the loop advance, which is why one long synchronous computation freezes all pending timers
and I/O.

## 13. What is the execution order of synchronous code, process.nextTick, Promise.then, setTimeout, and setImmediate?

Order: (1) all synchronous code runs to completion; (2) the `process.nextTick` queue is
fully drained; (3) the Promise microtask queue (`.then`/`await` continuations) is drained;
(4) macrotasks run in event-loop phase order — `setTimeout(fn, 0)` in the timers phase,
then `setImmediate` in the check phase. So for code at the top level of a script:
sync → nextTick → Promise.then → setTimeout → setImmediate. One caveat: setTimeout vs
setImmediate ordering at the top level of a script is technically nondeterministic
(depends on loop startup time), but *inside an I/O callback* setImmediate always fires
before setTimeout. Task 6's `/event-order` route demonstrates this.

## 14. What kinds of operations can block the Node.js event loop?

Anything synchronous and long-running on the main thread: CPU-intensive computation
(tight loops, image/video processing, `JSON.parse`/`JSON.stringify` on huge payloads),
synchronous file APIs (`fs.readFileSync` and friends), synchronous crypto/compression
(`pbkdf2Sync`, `gzipSync`), catastrophic regex backtracking (ReDoS), and even an
accidentally infinite `while` loop. While the loop is blocked, no other request, timer,
or I/O callback can run — the whole server appears frozen. Mitigations: use the async
APIs, chunk big work, or offload to `worker_threads` / separate services.

## 15. What is the difference between CommonJS and ES Modules?

CommonJS (`require` / `module.exports`) is Node's original module system: modules load
synchronously at runtime, exports are copied values, and it only works in Node. ES Modules
(`import` / `export`) are the language standard: statically analyzable (enabling
tree-shaking and better tooling), loaded asynchronously, exports are live bindings, and
top-level `await` is allowed. In Node, `.mjs` files or a `"type": "module"` in
`package.json` opt into ESM (this homework uses ESM). Gotchas: ESM has no `__dirname`
(use `import.meta.url`), you can't `require()` from an ESM file, and mixing the two
systems is the source of many "ERR_REQUIRE_ESM" errors.

## 16. What are fs, path, and http core modules used for?

`fs` handles file-system operations — reading, writing, appending, deleting files and
directories, and reading file metadata (`stat`); the `fs/promises` variant returns
Promises so it composes with `async/await`. `path` manipulates file paths portably:
`path.join`/`resolve` build paths with the right separators, `basename`/`extname`/`dirname`
parse them — always prefer it over string concatenation so code works on Windows and
Unix alike. `http` lets you create HTTP servers (`http.createServer`) and make requests
without any framework; Express itself is built on top of it. Tasks 1–3 of this homework
use exactly these three modules.

## 17. What is the difference between callback, Promise, and async/await?

Callbacks are the oldest pattern: you pass a function to be invoked when the async work
finishes, conventionally `(err, result)` in Node — it works, but nesting leads to
"callback hell" and error handling is easy to forget. A Promise is an object representing
a future value with three states (pending/fulfilled/rejected); it enables flat `.then()`
chains, single `.catch()` error handling, and combinators like `Promise.all`.
`async/await` is syntax sugar over Promises: `await` pauses the async function until the
Promise settles, so async code reads like synchronous code and works with normal
`try/catch`. All three are the same underlying mechanism — an `async` function still
returns a Promise — the difference is ergonomics and error-handling style.

## 18. What is unhandledRejection? Why should backend services handle it?

An `unhandledRejection` occurs when a Promise rejects and nothing ever attaches a
`.catch()` (or the rejection escapes an `async` function that nobody awaits). In modern
Node this crashes the process by default, and even when it doesn't, it means an error
vanished silently — a request may hang forever with no response and no log. Backend
services should register `process.on('unhandledRejection', ...)` to log the reason (with
enough context to debug), report to monitoring, and typically shut down gracefully,
because after an unknown error the process state can't be trusted. The real fix is
upstream: route every async error into the framework's error handler (see Task 6's
`asyncHandler`), so the global hook is a safety net, not the primary mechanism.

## 19. What is Express? What problem does it solve on top of Node's http module?

Express is a minimal web framework built on Node's `http` module. Raw `http` gives you a
single request handler and nothing else — you must manually parse the URL, dispatch on
method and path, read and parse the request body from a stream, and set headers yourself
(exactly what Task 3 of this homework does by hand). Express adds routing
(`app.get('/users/:id')` with automatic `req.params`), the middleware pipeline for
cross-cutting concerns (logging, auth, body parsing via `express.json()`), convenient
response helpers (`res.status(404).json(...)`), and centralized error handling. It's
unopinionated about structure, which is why it's often the first backend framework
people learn.

## 20. What is Express middleware? What happens if a middleware does not call next() or send a response?

Middleware is a function `(req, res, next)` that sits in the request pipeline: it can
inspect or modify `req`/`res`, end the request by sending a response, or pass control to
the next middleware by calling `next()` (or `next(err)` to jump to error middleware).
Express runs middleware in registration order, so order matters — `express.json()` must
come before routes that read `req.body`, and `auth` before the routes it protects. If a
middleware neither sends a response nor calls `next()`, the request simply hangs: the
client waits until it times out, because Express has no way to know the middleware is
done. That's one of the most common Express bugs (often a forgotten `next()` in an
`if` branch).

## 21. What is the difference between req.params, req.query, and req.body?

`req.params` holds named URL path segments declared in the route pattern: for
`GET /users/:id`, requesting `/users/7` gives `req.params.id === "7"` (always a string).
`req.query` holds the query string after `?`, used for optional filtering/pagination:
`/users?role=admin&page=2` gives `{ role: "admin", page: "2" }` — also strings, so
numbers need parsing. `req.body` is the parsed request payload (JSON, form data) on
POST/PUT/PATCH, and it's `undefined`/empty unless a body-parsing middleware like
`express.json()` ran first. Rule of thumb: params identify *which* resource, query
modifies *how* you read a collection, body carries *what* data to write.

## 22. How does Express handle errors? Why must error middleware have 4 parameters?

Synchronous errors thrown in a route, and any error passed to `next(err)`, skip all
remaining normal middleware and jump straight to error-handling middleware — functions
with the signature `(err, req, res, next)` registered last. The 4-parameter signature is
required because Express literally checks `fn.length === 4` to distinguish error
middleware from regular middleware; drop a parameter and Express treats it as a normal
handler that never runs for errors. The classic trap (in Express 4) is async routes:
a rejection inside an `async` handler is *not* caught automatically, so you must wrap
handlers with an `asyncHandler` that forwards rejections to `next(err)` — which is
exactly what Task 6 implements. (Express 5 forwards async rejections automatically.)
