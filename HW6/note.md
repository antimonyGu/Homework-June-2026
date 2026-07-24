# HW6 - React Fundamentals Notes

## 1. 问答练习（八股）

### 1. What is a SPA?

A **SPA (Single Page Application)** is a web app that loads a single HTML
document once and then dynamically rewrites the current page with JavaScript as
the user interacts, instead of requesting brand-new pages from the server.

- Navigation is handled on the client (e.g. React Router), so there is no
  full-page reload — only the parts that change re-render.
- The server typically serves static assets and JSON data via APIs.
- **Pros:** fast, app-like transitions after the initial load; less server
  rendering work.
- **Cons:** slower first load (large JS bundle), needs extra work for SEO and
  for the initial paint (often solved with SSR/SSG).

### 2. What is JSX?

**JSX (JavaScript XML)** is a syntax extension that lets you write HTML-like
markup directly inside JavaScript. It is **not** valid JS on its own — a
compiler (Babel / the TypeScript compiler) transforms it into
`React.createElement(...)` calls.

```jsx
const el = <h1 className="title">Hello {name}</h1>;
// compiles to:
const el = React.createElement("h1", { className: "title" }, "Hello ", name);
```

Key points:

- Expressions go inside `{}`.
- Attributes are camelCased (`className`, `onClick`, `htmlFor`).
- A component must return a **single root element** (or a `<>...</>` Fragment).

### 3. What is Virtual DOM?

The **Virtual DOM** is a lightweight in-memory JavaScript representation (a tree
of plain objects) of the real DOM. When state changes, React:

1. Builds a new virtual DOM tree from the render output.
2. **Diffs** it against the previous tree (reconciliation).
3. Computes the minimal set of real DOM mutations and applies only those.

Because touching the real DOM is expensive, batching and minimizing those
updates makes React fast and lets you write declarative "describe the UI for
this state" code instead of imperative DOM manipulation.

### 4. What does `ReactDOM.render()` do?

`ReactDOM.render(element, container)` mounts a React element/component tree into
a real DOM node (the container) and takes over managing that subtree.

```js
ReactDOM.render(<App />, document.getElementById("root"));
```

- On first call it creates the DOM for the element inside the container.
- On subsequent calls with the same container it **updates** (diffs) the
  existing tree rather than recreating it.

> Note: In **React 18+** `ReactDOM.render` is deprecated in favor of
> `createRoot`:
> ```js
> const root = ReactDOM.createRoot(document.getElementById("root"));
> root.render(<App />);
> ```
> which enables concurrent features.

### 5. What are props?

**Props** ("properties") are the read-only inputs passed **from a parent to a
child** component, similar to function arguments or HTML attributes.

- They are **immutable** inside the child — a component must never modify its own
  props.
- They enable **one-way (top-down) data flow**.
- They can be any value: strings, numbers, objects, arrays, functions
  (callbacks), even other React elements (`children`).

```jsx
<Counter initialValue={5} label="Score" />
```

### 6. How do prop updates affect rendering?

When a parent re-renders and passes **new prop values** to a child, React
re-renders that child with the new props (and its subtree, subject to
reconciliation / `React.memo`).

- Props flow **down**, so a change at the top can cascade to children.
- In a class component, changing props triggers the update lifecycle
  (`render`, `componentDidUpdate`, etc.).
- Note: a prop change does **not** reset a component's internal state — the
  component instance persists across re-renders (unless its `key` changes).

### 7. What is a state, and how do you update it? Can you mutate it directly?

**State** is data that a component **owns and manages internally**, and whose
change triggers a re-render.

- In a class component you update it with **`this.setState(...)`**; in a function
  component with the **`useState`** hook's setter.
- **You must NOT mutate it directly.** `this.state.count = 5` will not trigger a
  re-render and can cause bugs.

```js
// ❌ wrong — direct mutation
this.state.count = this.state.count + 1;

// ✅ correct — use setState, and use the updater form when the new
//    state depends on the old (setState is asynchronous/batched)
this.setState((prev) => ({ count: prev.count + 1 }));
```

For objects/arrays, create a **new** copy instead of mutating in place
(`[...arr]`, `{...obj}`).

### 8. Difference between a controlled and an uncontrolled component?

Both refer to how form inputs are managed:

- **Controlled component:** the input's value is driven by React state. The
  value comes from state (`value={...}`) and changes go through an
  `onChange` handler that calls `setState`. React is the single source of truth.
  ```jsx
  <input value={name} onChange={(e) => setName(e.target.value)} />
  ```
- **Uncontrolled component:** the DOM keeps its own internal value; you read it
  when needed via a **ref** (or `defaultValue` for the initial value).
  ```jsx
  <input defaultValue="Ada" ref={inputRef} />
  ```

Controlled is preferred for validation, conditional UI, and predictable data
flow; uncontrolled can be simpler for quick/one-off reads or integrating
non-React code.

### 9. Explain the React component lifecycle.

A class component goes through three phases:

1. **Mounting** — the component instance is created and inserted into the DOM.
   `constructor` → `render` → `componentDidMount`.
2. **Updating** — re-renders due to new props or state.
   `render` → `componentDidUpdate`.
3. **Unmounting** — the component is removed from the DOM.
   `componentWillUnmount` (cleanup: cancel timers, subscriptions, listeners).

(In function components these phases are expressed with the `useEffect` hook.)

### 10. List some lifecycle methods and explain what they do

- **`constructor(props)`** — initialize state and bind methods. Runs once before
  mount.
- **`render()`** — pure function that returns the JSX to display. Must not cause
  side effects.
- **`componentDidMount()`** — runs once after the first render; ideal for data
  fetching, subscriptions, timers, and DOM measurements.
- **`componentDidUpdate(prevProps, prevState)`** — runs after every update
  (not the first render); react to prop/state changes, refetch, etc.
- **`componentWillUnmount()`** — runs right before removal; clean up timers,
  listeners, and subscriptions to avoid memory leaks.
- **`shouldComponentUpdate(nextProps, nextState)`** — return `false` to skip a
  re-render for performance.
- **`getDerivedStateFromProps` / `getSnapshotBeforeUpdate`** — less-common
  advanced hooks for syncing state to props and reading the DOM before it
  changes.

### 11. Execution order of constructor, render, and lifecycle methods?

**First mount:**

`constructor` → `render` → (React updates the DOM) → `componentDidMount`

**On update (new props/state):**

`render` → (DOM updated) → `componentDidUpdate`

**On unmount:**

`componentWillUnmount`

So `render` runs on every mount and update; `constructor` and
`componentDidMount` run only once at mount.

### 12. Describe the use case of lifecycle methods.

- **Data fetching** on mount → `componentDidMount`.
- **Re-fetch / respond to changed props** → `componentDidUpdate`.
- **Set up subscriptions, event listeners, timers** → `componentDidMount`, and
  **tear them down** → `componentWillUnmount` (prevent memory leaks).
- **Performance tuning** (skip needless renders) → `shouldComponentUpdate`.
- **Reading layout / scroll position before DOM changes** →
  `getSnapshotBeforeUpdate`.

### 13. What is React strict mode?

**`<React.StrictMode>`** is a development-only wrapper that helps surface
potential problems. It renders no visible UI and has **no effect in
production**.

- Warns about deprecated/unsafe lifecycle methods and legacy APIs.
- **Intentionally double-invokes** certain functions (render, state updaters,
  effects in React 18) to help you catch impure code and missing effect cleanup.
- Helps ensure components are resilient and side-effect-safe.

### 14. What are synthetic events and how are they different than DOM events?

A **SyntheticEvent** is React's cross-browser wrapper around the native DOM
event. It gives a consistent API (`e.target`, `e.preventDefault()`,
`e.stopPropagation()`) across all browsers.

Differences from native DOM events:

- **Normalized** — same interface everywhere, hiding browser quirks.
- **Delegation** — React attaches listeners at the root (historically
  `document`, since React 17 the root container) rather than on each node, which
  is more efficient.
- Access the underlying native event via `e.nativeEvent` when needed.
- (In React ≤16 synthetic events were **pooled** and reused, so you had to call
  `e.persist()` to keep them around asynchronously; pooling was removed in
  React 17.)

### 15. List some common events that you used most

- `onClick` — buttons, clickable elements.
- `onChange` — inputs, selects, textareas (controlled forms).
- `onSubmit` — form submission (with `e.preventDefault()`).
- `onInput`, `onBlur`, `onFocus` — input focus/typing handling and validation.
- `onKeyDown` / `onKeyUp` — keyboard shortcuts, "submit on Enter".
- `onMouseEnter` / `onMouseLeave` — hover interactions.

### 16. How do React handle errors?

React uses **Error Boundaries** — class components that catch JavaScript errors
thrown **during rendering, in lifecycle methods, and in constructors of their
child tree**, and display a fallback UI instead of crashing the whole app.

An error boundary implements one or both of:

- **`static getDerivedStateFromError(error)`** — update state to render a
  fallback UI.
- **`componentDidCatch(error, info)`** — log the error (e.g. to a reporting
  service).

```jsx
class ErrorBoundary extends React.Component {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error, info) {
    console.error(error, info);
  }
  render() {
    return this.state.hasError ? <h1>Something went wrong.</h1> : this.props.children;
  }
}
```

Limitations: error boundaries do **not** catch errors in event handlers
(use a normal `try/catch` there), asynchronous code, SSR, or errors thrown in
the boundary itself.
