# HW9 Redux Fundamental — 八股 Q&A

### 1. What is the Flux architecture?

Flux is an application architecture pattern (introduced by Facebook) for
managing data flow in UI apps. Its core idea is **unidirectional data flow**:

```
Action → Dispatcher → Store → View → (user interaction creates new Action) → ...
```

- **Action**: a plain object describing "what happened" (e.g. a click).
- **Dispatcher**: a central hub that receives every action and forwards it to
  the stores (Redux later removed this piece — the store itself dispatches).
- **Store**: holds application state and business logic; updates itself in
  response to actions and emits a change event.
- **View**: React components that re-render when the store changes.

Because data only flows one direction, state changes are predictable and easy
to trace — unlike two-way binding (e.g. old MVC) where a view can mutate a
model that mutates other views. **Redux is an implementation/refinement of
Flux** with a single store, pure reducer functions, and no dispatcher.

### 2. Explain what the Redux store, actions, reducers are and what they do.

- **Store**: the single object tree that holds the whole app's state — the one
  source of truth. It exposes `getState()`, `dispatch(action)`, and
  `subscribe(listener)`. There is exactly **one** store per app.
- **Action**: a plain JavaScript object that describes an event/intention,
  with a mandatory `type` field and an optional payload:
  `{ type: 'counter/increment' }`, `{ type: 'counter/setValue', payload: 5 }`.
  Actions are usually produced by **action creators** (functions that return
  actions) so they're reusable and testable.
- **Reducer**: a **pure function** `(state, action) => newState`. It computes
  the next state from the previous state and the action, without mutating the
  old state and without side effects (no API calls, no `Math.random()`, etc.).
  The reducer also defines the **initial state** via its default parameter.

### 3. Describe the work flow of Redux

1. The UI (or an effect) calls `dispatch(action)` — usually via an action
   creator, e.g. `dispatch(increment())`.
2. The store passes the current state and the action to the **root reducer**.
3. The reducer(s) compute and return a **new** state object (immutably).
4. The store replaces its state with the returned state and notifies all
   subscribers.
5. `react-redux` (via `useSelector` / `connect`) compares the selected slice
   of state; components whose selected data changed **re-render** with the
   new values.
6. The user interacts with the new UI, dispatching the next action — the
   cycle repeats. Data always flows one way: `View → Action → Reducer →
   Store → View`.

### 4. How do you create/configure a store in redux?

**Modern way — Redux Toolkit** (recommended):

```js
import { configureStore, createSlice } from '@reduxjs/toolkit'

const counterSlice = createSlice({
  name: 'counter',
  initialState: { value: 0 },
  reducers: {
    increment: (state) => { state.value += 1 },
    decrement: (state) => { state.value -= 1 },
  },
})

export const store = configureStore({
  reducer: { counter: counterSlice.reducer }, // combined automatically
})
```

`configureStore` automatically combines slice reducers, adds the `redux-thunk`
middleware, enables Redux DevTools, and adds development checks for accidental
state mutation / non-serializable values.

**Legacy way — plain redux**: `createStore(rootReducer)` (with
`combineReducers` and `applyMiddleware` done by hand). It still works but is
marked deprecated in favor of RTK.

Finally, make the store available to React by wrapping the app:

```jsx
<Provider store={store}><App /></Provider>
```

### 5. Explain how to use `connect()`

`connect()` is the classic **higher-order component** API from `react-redux`
(pre-hooks). It connects a component to the store:

```jsx
import { connect } from 'react-redux'

function Counter({ count, onIncrement }) {
  return <button onClick={onIncrement}>{count}</button>
}

const mapStateToProps = (state) => ({ count: state.counter.value })
const mapDispatchToProps = { onIncrement: increment }

export default connect(mapStateToProps, mapDispatchToProps)(Counter)
```

`connect(mapStateToProps, mapDispatchToProps)` returns a wrapper function;
calling it with your component returns a new **connected component** that
subscribes to the store, injects state and dispatch functions **as props**,
and re-renders the wrapped component only when the mapped props change. It is
still common in class components and legacy codebases; new code usually uses
the `useSelector`/`useDispatch` hooks instead.

### 6. What is `mapDispatchToProps` and what does it do?

The **second argument to `connect()`**. It defines which action-dispatching
functions get injected into the component as props, so the component can fire
actions without knowing about `dispatch` or the store.

Two forms:

- **Function form**: `(dispatch) => ({ onIncrement: () => dispatch(increment()) })`
- **Object shorthand** (preferred): `{ onIncrement: increment }` — each action
  creator is automatically wrapped in `dispatch(...)`.

The component then just calls `props.onIncrement()` like any callback, which
keeps it decoupled from Redux and easy to test.

### 7. What is `mapStateToProps` and what does it do?

The **first argument to `connect()`**. It is a function
`(state, ownProps?) => props` that selects the pieces of the store state the
component needs and injects them as props:

```js
const mapStateToProps = (state) => ({ count: state.counter.value })
```

Providing it makes the component **subscribe to the store**: it runs on every
dispatched action, and if the returned object is shallowly different from last
time, the component re-renders with the fresh data. Keep it fast and selective
— returning only what the component needs avoids unnecessary re-renders.

### 8. how do we use `useSelector` and `useDispatch`?

The hooks API from `react-redux` (v7.1+) — the modern replacement for
`connect()` in functional components:

```jsx
import { useSelector, useDispatch } from 'react-redux'
import { increment } from './counterSlice'

function Counter() {
  const count = useSelector((state) => state.counter.value)
  const dispatch = useDispatch()

  return <button onClick={() => dispatch(increment())}>{count}</button>
}
```

- **`useSelector(selectorFn)`**: subscribes the component to the store and
  returns the selected value. When an action is dispatched it re-runs the
  selector and re-renders the component only if the result changed
  (reference equality `===` by default; a custom equality function like
  `shallowEqual` can be passed as the second argument). Select the smallest
  piece of state you need, and avoid returning new object/array literals
  directly from the selector.
- **`useDispatch()`**: returns the store's `dispatch` function; call it with
  an action (usually from an action creator) to trigger a state update.

Both must be used inside components rendered under `<Provider store={...}>`.
