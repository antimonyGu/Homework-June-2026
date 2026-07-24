# HW7 · React Hooks

A Vite + React 19 app implementing the two HW7 coding exercises with hooks.

## Features

### 🐶 Random Dog (`src/dog/`)

- Functional component using `useState` / `useEffect` / `useCallback`.
- Fetches a random dog image from https://dog.ceo/api/breeds/image/random.
- **Loading** spinner while the request is in flight.
- **Error** handling with a user-friendly message.
- **"Get Another Dog"** button (disabled while loading).
- **Extra credit:** the request goes through `dogApi.js`, which uses **Axios**
  behind a **Factory pattern** (`createApiClient`) — the transport is built by a
  factory and returns a small `get()` interface, so callers don't depend on
  axios directly.

### 📝 Todo List (`src/todo/`)

- Add (top of list), edit (Enter to save, Esc to cancel), delete (with confirm),
  and toggle complete (strikethrough styling).
- Input validation: empty / whitespace-only todos are rejected with feedback.
- Filters (**All / Active / Completed**) and a "N items left" count.
- Stable `crypto.randomUUID()` keys — no index keys, no console warnings.
- Accessibility: `aria-label`s, `aria-pressed`, `aria-invalid`, `role="alert"`.
- **Extra credit:**
  - Custom hook **`useTodos()`** encapsulates all list logic.
  - **`useReducer`** with `ADD` / `DELETE` / `TOGGLE` / `EDIT` /
    `CLEAR_COMPLETED` actions (`todoReducer.js`).
  - **Unit tests** with Vitest + React Testing Library.
- **Bonus:**
  - Styled with **Tailwind CSS v4**.
  - **localStorage** persistence under the `"todo-list"` key.

## Scripts

```bash
npm install       # install dependencies
npm run dev       # start the dev server
npm run build     # production build
npm test          # run unit tests (Vitest)
npm run test:watch
```

## Structure

```
src/
  App.jsx                 # tab shell (Dog / Todo)
  dog/
    dogApi.js             # Axios factory + fetchRandomDog()
    DogViewer.jsx
  todo/
    todoReducer.js        # pure reducer (unit tested)
    useLocalStorage.js    # generic persistence hook
    useTodos.js           # custom hook: state + actions + filters
    TodoApp.jsx
    TodoItem.jsx
    todoReducer.test.js
    TodoApp.test.jsx
  test/setup.js           # jest-dom + localStorage stub for tests
```
