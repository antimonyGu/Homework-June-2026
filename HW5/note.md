# HW5 - JavaScript 3 Notes

## 1. 问答练习（八股）

### 1. What are the differences between `call`, `apply` & `bind`?

All three let you set the `this` value of a function explicitly.

- **`call`** — invokes the function **immediately**, passing arguments
  **individually**: `fn.call(thisArg, a, b, c)`.
- **`apply`** — invokes the function **immediately**, passing arguments as an
  **array**: `fn.apply(thisArg, [a, b, c])`.
- **`bind`** — does **not** invoke the function; it returns a **new function**
  with `this` (and optionally some leading arguments) permanently bound. You call
  that returned function later: `const bound = fn.bind(thisArg, a); bound(b);`

```js
function greet(greeting, punct) {
  return `${greeting}, ${this.name}${punct}`;
}
const user = { name: "Ada" };

greet.call(user, "Hi", "!");        // "Hi, Ada!"  (immediate)
greet.apply(user, ["Hi", "!"]);     // "Hi, Ada!"  (immediate, array args)
const bound = greet.bind(user, "Hi");
bound("!");                          // "Hi, Ada!"  (deferred)
```

Mnemonic: **A**pply → **A**rray, **C**all → **C**omma-separated, **bind** →
returns a bound copy.

### 2. Explain the `this` keyword in JavaScript.

`this` is a reference determined by **how a function is called** (its call site),
not where it's defined. The main rules:

- **Global / standalone call** — `this` is the global object (`window`) in
  non-strict mode, or `undefined` in strict mode.
- **Method call** — `obj.method()`: `this` is the object before the dot (`obj`).
- **Constructor call** — `new Fn()`: `this` is the newly created instance.
- **Explicit binding** — `call` / `apply` / `bind` set `this` manually.
- **Arrow functions** — have **no own `this`**; they capture `this`
  lexically from the enclosing scope at definition time.

```js
const obj = {
  name: "obj",
  regular() { return this.name; },       // "obj"
  arrow: () => this?.name,               // lexical — not obj
};
```

### 3. Explain the Event Loop in JavaScript.

JavaScript is **single-threaded** with one **call stack**. The event loop is the
mechanism that lets it handle asynchronous work without blocking.

Flow:
1. Synchronous code runs on the **call stack**.
2. Async operations (timers, I/O, fetch) are handed off to the **browser/Web
   APIs**, which do the work off the main thread.
3. When they finish, their callbacks are queued:
   - **Microtask queue** — Promise callbacks (`.then`), `queueMicrotask`,
     `MutationObserver`.
   - **Macrotask (task) queue** — `setTimeout`, `setInterval`, DOM events, I/O.
4. The **event loop** waits until the call stack is empty, then **drains all
   microtasks**, then takes **one macrotask**, and repeats.

Microtasks always run before the next macrotask.

```js
console.log("1");
setTimeout(() => console.log("2"), 0);
Promise.resolve().then(() => console.log("3"));
console.log("4");
// Output: 1, 4, 3, 2
```

### 4. What are closures?

A **closure** is a function bundled together with references to its surrounding
**lexical scope**. An inner function "remembers" and keeps access to the
variables of the outer function even after the outer function has returned.

```js
function makeCounter() {
  let count = 0;                 // enclosed variable
  return function () {
    count += 1;                  // still accessible after makeCounter returns
    return count;
  };
}
const counter = makeCounter();
counter(); // 1
counter(); // 2
```

Uses: data privacy / encapsulation, function factories, maintaining state in
callbacks and event handlers.

### 5. What is asynchronous code in JavaScript? How does JavaScript achieve it?

**Asynchronous code** is code whose result is not available immediately — it
starts an operation (network request, timer, file read) and continues running
other code, handling the result later via a callback/Promise instead of blocking
and waiting.

JavaScript itself is single-threaded, so it achieves async behavior by
**offloading** long-running work to the **runtime environment** (browser Web APIs
or Node's libuv). When the work completes, its callback is placed on a queue and
the **event loop** schedules it back onto the call stack once the stack is empty.
The programming interfaces for this are **callbacks**, **Promises**, and
**async/await**.

### 6. What is `async` & `await`? How do we use them?

`async` / `await` is **syntactic sugar over Promises** that lets you write
asynchronous code that reads like synchronous code.

- **`async`** before a function makes it always return a **Promise**.
- **`await`** pauses execution inside an `async` function until the awaited
  Promise settles, then resumes with its resolved value. It only blocks that
  function, not the whole thread.
- Errors are handled with **`try...catch`**.

```js
async function getUser(id) {
  try {
    const res = await fetch(`/users/${id}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data;
  } catch (err) {
    console.error("Failed:", err);
  }
}
```

### 7. How many HTTP methods are there? Explain each one.

There are **9** HTTP methods:

- **GET** — retrieve a resource; no body; safe and idempotent.
- **POST** — submit data / create a resource; not idempotent.
- **PUT** — create or **fully replace** a resource at a known URI; idempotent.
- **PATCH** — apply a **partial** update to a resource.
- **DELETE** — remove a resource; idempotent.
- **HEAD** — like GET but returns headers only, no body.
- **OPTIONS** — describe the communication options / allowed methods (used in
  CORS preflight).
- **CONNECT** — establish a tunnel to the server (e.g. HTTPS through a proxy).
- **TRACE** — echoes the received request for diagnostics.

#### a. Difference between POST and PUT

- **POST** creates a new resource; the server decides the URI. It is **not
  idempotent** — sending it twice creates two resources.
- **PUT** creates or replaces a resource at a **client-specified URI** and is
  **idempotent** — sending the same request multiple times yields the same
  result.

### 8. What is a Promise?

A **Promise** is an object representing the eventual result of an asynchronous
operation. It acts as a placeholder for a value that is not available yet and
lets you attach handlers (`.then`, `.catch`, `.finally`) that run once the
operation succeeds or fails — a cleaner alternative to nested callbacks.

```js
const p = new Promise((resolve, reject) => {
  setTimeout(() => resolve("done"), 1000);
});
p.then((val) => console.log(val)); // "done" after 1s
```

### 9. What is promise chaining?

**Promise chaining** is linking multiple `.then()` calls in sequence so async
operations run one after another. Each `.then` returns a **new Promise**, and
whatever you return from a handler becomes the input to the next one. A single
`.catch()` at the end handles errors from any step in the chain.

```js
fetch("/user")
  .then((res) => res.json())
  .then((user) => fetch(`/posts/${user.id}`))
  .then((res) => res.json())
  .then((posts) => console.log(posts))
  .catch((err) => console.error(err));
```

### 10. Explain the three states of a Promise.

- **Pending** — initial state; the operation hasn't completed yet.
- **Fulfilled (resolved)** — the operation completed successfully; the Promise
  has a resulting value.
- **Rejected** — the operation failed; the Promise has a reason (error).

Once a Promise moves from **pending** to either fulfilled or rejected it is
**settled** and its state/value can never change again.

### 11. What is the use of `Promise.all`? How is it different from `Promise.allSettled`?

- **`Promise.all([...])`** runs multiple promises **in parallel** and resolves
  with an array of all their results **only if every promise fulfills**. If
  **any** promise rejects, it **short-circuits** and rejects immediately with
  that first error (other results are lost).
- **`Promise.allSettled([...])`** also runs them in parallel but **always
  fulfills** — after **all** promises settle — with an array of objects
  describing each outcome: `{ status: "fulfilled", value }` or
  `{ status: "rejected", reason }`. It never rejects.

Use `all` when you need every result and any failure should abort; use
`allSettled` when you want the results of every promise regardless of individual
failures.

### 12. What is a callback function?

A **callback** is a function passed as an argument to another function, to be
**called later** — either synchronously (e.g. `array.map(cb)`) or asynchronously
when some operation completes (e.g. `setTimeout(cb, 1000)`,
`element.addEventListener("click", cb)`). It's the foundational pattern for async
JavaScript that Promises and async/await build upon.

### 13. Difference between 401 and 403 error codes.

- **401 Unauthorized** — the request lacks **valid authentication**. The server
  doesn't know who you are (missing/invalid/expired credentials). "Log in first."
- **403 Forbidden** — the server **knows who you are** but you **don't have
  permission** to access the resource. Authenticating differently won't help.
  "I know you, but you're not allowed."

### 14. What does `response.json()` do when fetching an API?

`response.json()` reads the response **body stream to completion** and **parses
it as JSON**, returning a **Promise** that resolves to the resulting JavaScript
object/array. Because it returns a Promise, you must `await` it or chain a
`.then()`:

```js
const res = await fetch(url);
const data = await res.json(); // parsed JS object
```

Note: `fetch` only rejects on network failure — `res.ok` / `res.status` should be
checked before parsing to handle HTTP errors like 404.

### 15. Difference between a cookie, `sessionStorage` and `localStorage`.

| Feature | Cookie | sessionStorage | localStorage |
|---|---|---|---|
| Capacity | ~4 KB | ~5–10 MB | ~5–10 MB |
| Sent to server | **Yes**, with every HTTP request | No | No |
| Lifetime | Set by `Expires`/`Max-Age` | Until the **tab/session** closes | **Persists** until explicitly cleared |
| Scope | Per domain/path | Per tab (per origin) | Per origin (shared across tabs) |
| Accessible by JS | Yes (unless `HttpOnly`) | Yes | Yes |

Summary: use **cookies** for data the server needs (auth tokens/sessions);
**sessionStorage** for temporary per-tab data; **localStorage** for client-side
data that should persist across sessions.

### 16. What is the output of the following code?

```js
(function (a) {
  return (function () {
    console.log(a);
    a = 23;
  })();
})(45);
```

**Output: `45`**

The outer IIFE is called with `a = 45`. The inner IIFE forms a **closure** over
the outer `a`, so `console.log(a)` prints the current value **`45`**. The
assignment `a = 23` happens **after** the log, so it doesn't affect the printed
value (and the result is discarded anyway).
