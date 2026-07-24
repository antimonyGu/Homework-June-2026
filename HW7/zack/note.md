# HW7 React Hooks — 八股 Q&A

### 1. How do we do prop types check?

Two common approaches:

- **`prop-types` package** (runtime, for plain JS projects). Attach a
  `Component.propTypes` object; React warns in the console during development
  when a prop has the wrong type or a required prop is missing.

  ```jsx
  import PropTypes from 'prop-types'

  function Greeting({ name, age }) {
    return <p>{name} is {age}</p>
  }
  Greeting.propTypes = {
    name: PropTypes.string.isRequired,
    age: PropTypes.number,
  }
  ```

- **TypeScript** (compile-time, preferred in modern projects). Define an
  interface/type for the props and get static checking + editor autocomplete
  with zero runtime cost.

  ```tsx
  type GreetingProps = { name: string; age?: number }
  function Greeting({ name, age }: GreetingProps) { /* ... */ }
  ```

### 2. What is Prop drilling?

Passing data from a parent down through **many intermediate components** that
don't use it, just so a deeply nested child can receive it. It makes components
tightly coupled and hard to refactor. Solutions: **Context API**, component
composition (passing JSX as `children`), or a state manager (Redux, Zustand).

### 3. How are we going to render a variable as a react component?

Store the component in a **capitalized** variable/identifier and use it as a JSX
tag. React treats lowercase tags as DOM elements, so the variable must be
capitalized (or assigned to one).

```jsx
const Tag = isLink ? 'a' : 'button'          // string → DOM element
const Comp = someCondition ? Foo : Bar        // component reference
return (
  <>
    <Tag>native element</Tag>
    <Comp {...props} />
  </>
)
```

You can also build a map/registry: `const map = { icon: Icon, text: Text }` then
`const Chosen = map[type]` and render `<Chosen />`.

### 4. What is HOC and why we need it?

A **Higher-Order Component** is a function that takes a component and returns a
new, enhanced component: `const Enhanced = withX(Wrapped)`. It's a pattern for
**reusing cross-cutting logic** (auth guards, data fetching, localStorage,
logging, theming) without repeating it in every component.

```jsx
function withLoading(Component) {
  return function Wrapped({ isLoading, ...rest }) {
    if (isLoading) return <Spinner />
    return <Component {...rest} />
  }
}
```

We need it to keep components DRY and focused. (In modern React, **custom
hooks** often replace HOCs for logic reuse, but HOCs are still useful for
wrapping rendering/behavior.)

### 5. How to properly render an SVG element as a react component?

- **As a component (recommended for control):** import the SVG so a bundler
  turns it into a React component (e.g. Vite's `?react` / SVGR, or CRA's
  named import). This lets you pass props like `className`, `fill`, `width`.

  ```jsx
  import Logo from './logo.svg?react'   // Vite + vite-plugin-svgr
  <Logo className="w-6 h-6 fill-current" />
  ```

- **As an image (no styling of internals):** `import url from './logo.svg'`
  then `<img src={url} alt="logo" />`.

- **Inline JSX:** paste the `<svg>…</svg>` markup directly (remember to convert
  attributes to camelCase, e.g. `fill-rule` → `fillRule`).

Inlining as a component is "proper" because it keeps the SVG stylable and
accessible (`role`, `aria-label`) and avoids an extra network request.

### 6. What is lazy loading and what does it help?

Lazy loading defers loading code (or resources) until it's actually needed. In
React, `React.lazy()` + `<Suspense>` code-splits a component into a separate
bundle that's only downloaded when the component first renders.

```jsx
const Settings = React.lazy(() => import('./Settings'))
<Suspense fallback={<Spinner />}>
  <Settings />
</Suspense>
```

It **reduces the initial bundle size**, so the app loads and becomes
interactive faster; users only pay to download features they visit.

### 7. List several react hooks that you use most and what do they do?

- **`useState`** — local component state.
- **`useEffect`** — run side effects (fetching, subscriptions, DOM) after render.
- **`useContext`** — read a Context value without prop drilling.
- **`useRef`** — a mutable box that persists across renders (DOM refs, timers)
  without triggering re-renders.
- **`useMemo`** — memoize an expensive computed value.
- **`useCallback`** — memoize a function identity between renders.
- **`useReducer`** — manage complex state with an action-based reducer.

### 8. What is `useState` and what value we should pass in as prop?

`useState` declares a piece of local state and returns `[value, setValue]`.
You pass the **initial value** as its argument. It can be any type (primitive,
object, array). For an expensive initial value, pass a **function** (lazy
initializer) so it only runs on the first render:

```jsx
const [count, setCount] = useState(0)
const [list, setList] = useState(() => loadFromStorage()) // lazy init
```

Calling `setValue` (with a new value or an updater `prev => next`) schedules a
re-render.

### 9. What is the hook `useEffect` and why we need it?

`useEffect` lets you run **side effects** after the component renders — things
that reach outside the pure render output: data fetching, subscriptions,
timers, manual DOM manipulation, logging. Function components have no lifecycle
methods, so `useEffect` is how we synchronize a component with external systems.
It can optionally return a **cleanup function** that runs before the next effect
and on unmount.

```jsx
useEffect(() => {
  const id = setInterval(tick, 1000)
  return () => clearInterval(id) // cleanup
}, [])
```

### 10. What is dependency array in `useEffect`?

The second argument to `useEffect`. It tells React **when to re-run** the effect
by comparing (shallow / `Object.is`) each dependency to its previous value:

- **omitted** → runs after **every** render.
- **`[]`** → runs **once** after mount (and cleanup on unmount).
- **`[a, b]`** → runs after mount and whenever `a` or `b` changes.

You should include every reactive value the effect reads. Missing dependencies
cause stale values/bugs.

### 11. What is the lifecycle method `componentDidUpdate` equivalent hook?

`useEffect` with a **dependency array containing the values you care about**:

```jsx
useEffect(() => {
  // runs on mount AND whenever `value` changes
}, [value])
```

To mimic *only* update (skip the first mount) you use a `useRef` flag to detect
the first render and skip it.

### 12. What is the lifecycle method `componentDidMount` equivalent hook?

`useEffect` with an **empty dependency array** — it runs once after the first
render:

```jsx
useEffect(() => {
  fetchData()
}, [])
```

(Note: in React 18+ Strict Mode, effects run twice in development to surface
missing cleanup; production still runs once.)

### 13. What is the lifecycle method `componentWillUnmount` equivalent hook?

The **cleanup function returned from `useEffect`**. With `[]` deps it runs only
when the component unmounts:

```jsx
useEffect(() => {
  const sub = source.subscribe()
  return () => sub.unsubscribe() // componentWillUnmount equivalent
}, [])
```

### 14. What's the difference between `useCallback` and `useMemo`?

Both memoize based on a dependency array; the difference is **what** they return:

- **`useMemo(fn, deps)`** returns the **memoized value** that `fn()` computes.
- **`useCallback(fn, deps)`** returns the **memoized function itself**
  (identity), so it isn't recreated every render.

`useCallback(fn, deps)` is equivalent to `useMemo(() => fn, deps)`. Use
`useMemo` to avoid recomputing expensive values; use `useCallback` to keep a
stable function reference (e.g. passing callbacks to memoized `React.memo`
children or as effect dependencies).

### 15. What is `useContext` and the difference between `useContext` and `useState`?

`useContext(MyContext)` reads the current value of a React Context provided by
the nearest `<MyContext.Provider>` above it, letting deeply nested components
consume shared data **without prop drilling**.

Difference:

- **`useState`** creates and owns **local** state inside one component; it's the
  *source* of data.
- **`useContext`** only **consumes** a value shared across the tree; it doesn't
  create or update state by itself. A component re-renders when the context
  *value* changes (typically driven by a `useState`/`useReducer` in the
  provider).

In short: `useState` = own local state; `useContext` = subscribe to shared
state passed down via a Provider.
