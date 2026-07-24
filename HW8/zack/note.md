# HW8: Unit Test — 问答练习

## 1. What is Jest?

Jest is a JavaScript testing framework developed by Meta. It is "batteries included": a single install gives you a test runner, an assertion library (`expect`), built-in mocking (`jest.fn`, `jest.mock`, timers), snapshot testing, and code-coverage reporting, so you don't have to assemble separate tools like Mocha + Chai + Sinon + Istanbul. Tests run in parallel in isolated sandboxes, and it works with jsdom so React components can be tested without a real browser.

> Note: our project uses **Vitest**, which is API-compatible with Jest (`describe` / `it` / `expect` / `vi.mock` instead of `jest.mock`) but runs on Vite, so it reuses the app's build pipeline and is faster.

## 2. What is a test case in Jest?

A test case is a single unit of testing declared with `test()` or its alias `it()`. It takes a description and a function containing assertions; the case passes if the function runs without any assertion failing or error being thrown. Related cases are grouped with `describe()` blocks, which can share setup/teardown via `beforeEach` / `afterEach`.

```js
describe('sum', () => {
  it('adds two numbers', () => {
    expect(sum(1, 2)).toBe(3)
  })
})
```

## 3. What does `expect` do in Jest?

`expect(value)` wraps a value and returns an "expectation" object with matcher methods (`.toBe`, `.toEqual`, `.toHaveBeenCalled`, `.toThrow`, …). The matcher compares the actual value against the expected one; if the comparison fails, the test fails with a readable diff. For async code you can chain `.resolves` / `.rejects`, and `.not` inverts any matcher.

## 4. What is the difference between `.toBe()` and `.toEqual()`?

- `.toBe(x)` checks **referential identity** (`Object.is`) — the same primitive value or the exact same object reference.
- `.toEqual(x)` checks **deep structural equality** — it recursively compares all fields of objects and arrays, ignoring which instance they are.

```js
expect({ a: 1 }).toEqual({ a: 1 }) // ✅ same shape
expect({ a: 1 }).toBe({ a: 1 })    // ❌ different references
```

Use `.toBe` for primitives and identity checks, `.toEqual` for comparing object/array contents.

## 5. How do you test if a React component renders correctly?

Use React Testing Library: `render(<Component />)` mounts the component into jsdom, then query the output the way a user would perceive it — `screen.getByRole`, `getByText`, `getByLabelText` — and assert with jest-dom matchers like `.toBeInTheDocument()`, `.toHaveAttribute()`, `.toBeDisabled()`.

```js
render(<DogViewer />)
const img = await screen.findByRole('img', { name: 'A random dog' })
expect(img).toHaveAttribute('src', DOG_URL)
```

Prefer role/label queries over test IDs or implementation details, so tests keep passing when internals are refactored but fail when actual user-visible behavior breaks.

## 6. How do you simulate a button click in a test?

Two options:

- `fireEvent.click(button)` — dispatches a single DOM click event.
- `userEvent.click(button)` (preferred) — simulates the full interaction (pointer events, focus, then click), which is closer to a real user.

```js
const user = userEvent.setup()
render(<DogViewer />)
await user.click(screen.getByRole('button', { name: 'Get Another Dog' }))
expect(fetchRandomDog).toHaveBeenCalledTimes(2)
```

## 7. How do you mock a function with Jest?

- `jest.fn(impl?)` creates a standalone mock function that records its calls (`mock.calls`) and can be given return values: `.mockReturnValue`, `.mockResolvedValue`, `.mockRejectedValue`, `.mockImplementation`.
- `jest.mock('./module')` replaces an entire module with mocks (optionally with a factory that returns the fake implementation) — this is how you cut off network calls, e.g. mocking axios or an API layer.
- `jest.spyOn(obj, 'method')` wraps an existing method so you can observe calls and restore the original later.

In Vitest the same APIs are `vi.fn`, `vi.mock`, `vi.spyOn`. Example from this homework:

```js
vi.mock('./dogApi', () => ({ fetchRandomDog: vi.fn() }))
fetchRandomDog.mockResolvedValue('https://images.dog.ceo/breeds/husky/n1.jpg')
```

Then assert with `expect(fn).toHaveBeenCalledWith(...)` / `toHaveBeenCalledTimes(n)`, and reset between tests with `mockReset()` or `clearAllMocks()`.

## 8. What is `snapshot test` and how do you utilize it?

A snapshot test serializes a value (typically a component's rendered output) and saves it to a `__snapshots__/*.snap` file on the first run. On later runs, the new output is compared against the stored snapshot; any difference fails the test. If the change is intentional, you update the snapshot with `jest --updateSnapshot` (`-u`).

```js
import { render } from '@testing-library/react'

it('matches snapshot', () => {
  const { container } = render(<DogViewer />)
  expect(container.firstChild).toMatchSnapshot()
})
```

`toMatchInlineSnapshot()` stores the snapshot inside the test file itself. Snapshots are great for catching unintended UI changes cheaply, but they are brittle and easy to blindly update — use them for stable presentational output, and prefer explicit assertions for behavior.

---

## Coding 部分

Unit tests for the Dog Image Viewer live in the HW7 project:

- `HW7/zack/react-hooks-app/src/dog/dogApi.test.js` — mocks **axios** (`vi.mock('axios')`), tests the `createApiClient` factory (data unwrapping, error-normalizing interceptor: HTTP status / error message / network fallback) and `fetchRandomDog` (success, non-success status, missing message, missing body).
- `HW7/zack/react-hooks-app/src/dog/DogViewer.test.jsx` — mocks the **dogApi module**, tests the component: fetch-on-mount, loading spinner + disabled button, successful image render, error message + generic fallback, refetch on button click, recovery after error.

Run with:

```bash
npm test              # all tests
npm run test:coverage # with coverage report
```

Coverage for `src/dog`: **100% statements / branches / functions / lines** (28/28, 23/23, 9/9, 27/27).
