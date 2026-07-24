# HW10 Redux Middleware — 八股 Q&A

### 1. What is Redux Middleware?

Middleware is an extension point between **dispatching an action** and **the
moment it reaches the reducer**. Each middleware is a higher-order function
with the signature `store => next => action => result`; it can inspect the
action, run side effects (logging, API calls, routing), transform/delay/swallow
the action, or dispatch new actions, then pass control on with `next(action)`.
Reducers must stay pure, so middleware is where all side-effect logic belongs.

```js
const logger = (store) => (next) => (action) => {
  console.log('dispatching', action)
  const result = next(action) // hand off to the next middleware / reducer
  console.log('next state', store.getState())
  return result
}
```

### 2. Describe the timing of redux middleware functions executed in middle of FLUX flow

The FLUX flow is `View → dispatch(action) → Reducer → Store → View`. Middleware
runs **after `dispatch(action)` is called but before the reducer receives the
action**:

```
View --dispatch(action)--> [ middleware1 → middleware2 → … ] --> reducer --> new state --> View re-render
```

Multiple middleware form a chain (in the order they were applied). Each one
calls `next(action)` to forward the action inward; the last `next` is the
store's real `dispatch`, which invokes the reducer. If a middleware never calls
`next`, the action never reaches the reducer. Anything a middleware dispatches
itself re-enters the chain from the beginning.

### 3. How to apply middleware to redux store?

- **Plain redux:** pass `applyMiddleware(...)` as the store enhancer:

  ```js
  import { createStore, applyMiddleware } from 'redux'
  const store = createStore(rootReducer, applyMiddleware(sagaMiddleware, logger))
  ```

- **Redux Toolkit (modern way):** use the `middleware` option of
  `configureStore`:

  ```js
  const store = configureStore({
    reducer: { dog: dogReducer },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ thunk: false }).concat(sagaMiddleware),
  })
  sagaMiddleware.run(rootSaga) // saga only: run after the store is created
  ```

### 4. What is redux-saga?

redux-saga is a redux middleware for managing **side effects** (async API
calls, timers, listening to actions). Sagas are written as **generator
functions** that `yield` plain effect-description objects (`call`, `put`,
`select`, `takeLatest`…); the middleware interprets those descriptions and
executes them. Because a saga never executes the side effect itself — it only
yields a description of it — the logic reads like synchronous code, and it is
trivially unit-testable. Sagas also get powerful concurrency primitives:
cancellation, debounce, race, parallel tasks.

### 5. What is generator function and how to use it?

A generator function (`function*`) can **pause and resume**. Each `yield`
suspends execution and hands a value out; calling `.next(value)` resumes it and
makes `value` the result of the paused `yield` expression.

```js
function* counter() {
  const x = yield 1        // pauses here, 1 goes out
  yield x + 1              // resumes with whatever next(x) passed in
}
const it = counter()       // calling it returns an iterator, runs nothing yet
it.next()                  // { value: 1, done: false }
it.next(10)                // { value: 11, done: false }  (x = 10)
it.next()                  // { value: undefined, done: true }
```

`it.throw(err)` throws `err` at the paused `yield`, which is how redux-saga
delivers a failed promise into the saga's `try/catch`. This
pause/resume-with-a-value protocol is exactly what lets the saga middleware
"drive" a saga: it takes each yielded effect, performs it, and feeds the result
back in.

### 6. What's the advantage and disadvantage of using redux-saga compared with redux-thunk?

**redux-saga advantages**

- Components dispatch plain actions only; all async orchestration lives in one
  place instead of inside thunk creators.
- Easy to test: sagas yield plain objects, so tests assert on effect
  descriptions without mocking `fetch`/axios or awaiting real promises.
- Rich concurrency control out of the box: `takeLatest` (auto-cancel stale
  requests), `debounce`, `throttle`, `race`, task cancellation — hard to do
  correctly with thunks.
- Complex flows (login flow, polling, retry, watch multiple actions) read as
  straightforward sequential code.

**redux-saga disadvantages**

- Steeper learning curve: generators, effect creators, fork model.
- More boilerplate and an extra dependency for what is often a simple
  fetch-then-store need — thunk (included by default in Redux Toolkit, and the
  basis of `createAsyncThunk`) is simpler for small apps.
- Harder to type well with TypeScript than async/await thunks.

Rule of thumb: thunk for simple CRUD fetching, saga when you need cancellation,
sequencing, or complex event-driven flows.

### 7. How to create and run a saga middleware?

Three steps: create the middleware, attach it to the store, then `run` the root
saga (running must happen **after** the middleware is attached):

```js
import createSagaMiddleware from 'redux-saga'
import { configureStore } from '@reduxjs/toolkit'
import rootSaga from './rootSaga'

const sagaMiddleware = createSagaMiddleware()          // 1. create
const store = configureStore({
  reducer: rootReducer,
  middleware: (gdm) => gdm({ thunk: false }).concat(sagaMiddleware), // 2. attach
})
sagaMiddleware.run(rootSaga)                           // 3. run
```

### 8. Compare `takeLatest` vs `takeEvery`

Both spawn a worker saga each time a matching action is dispatched; they differ
in what happens to **in-flight workers**:

- `takeEvery(pattern, worker)` — runs a worker for **every** action,
  concurrently. Nothing is cancelled, and responses can resolve out of order.
  Good when every event matters (e.g. logging each click, adding items).
- `takeLatest(pattern, worker)` — starts a new worker and **cancels the
  previous one** if it is still running, so only the latest request "wins".
  Good for fetch-on-click / search-as-you-type, where a stale response must
  never overwrite the newest one (this homework uses it for the dog fetch).

### 9. Compare `fork` vs `spawn`

Both start a task **without blocking** the parent saga (unlike `call`, which
waits). The difference is attachment:

- `fork` creates an **attached** child: the parent waits for all forked
  children before it finishes, an error in the child **bubbles up and aborts
  the parent** (and its siblings), and cancelling the parent cancels the child.
- `spawn` creates a **detached** task at the root: its errors don't touch the
  parent, and it keeps running even if the parent is cancelled. Use it to
  isolate independent watchers so one crashing saga can't take down the rest.

### 10. How to call a function in a saga middleware function?

Use the `call` effect: `yield call(fn, ...args)`. The middleware invokes the
function; if it returns a promise, the saga suspends until it resolves and the
resolved value becomes the result of the `yield` (a rejection is thrown into
the saga, catchable with `try/catch`):

```js
function* fetchDogWorker() {
  try {
    const url = yield call(fetchRandomDog)      // yield call(fn, arg1, arg2…)
    yield put(fetchDogSucceeded(url))
  } catch (error) {
    yield put(fetchDogFailed(error.message))
  }
}
```

Use `apply(context, fn, args)` when the function needs a `this`. The reason to
prefer `call(fn)` over just `fn()` is testability: `call` yields a plain
description object that tests can assert on without executing the request.

### 11. How to acquire redux store value in a saga middleware function?

Use the `select` effect with a selector: `const value = yield select(selector,
...args)`. The middleware runs `selector(getState(), ...args)` and returns the
result. `yield select()` with no arguments returns the entire state.

```js
import { select } from 'redux-saga/effects'

function* fetchDogWorker() {
  const previousUrl = yield select(selectDogImage) // read from the store
  // … use previousUrl, e.g. re-roll if the API returned the same image
}
```
