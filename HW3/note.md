# HW3 - JavaScript 1 Notes

## 1. 问答练习（八股）

### 1. What is dynamic typing?

Dynamic typing means a variable's type is determined at **runtime**, not at
compile time, and the same variable can hold values of different types over its
lifetime. You don't declare a type; the type travels with the value.

```js
let x = 42;      // x is a number
x = "hello";     // now x is a string — no error
x = true;        // now x is a boolean
```

JavaScript is dynamically typed (and weakly typed — it also coerces types
automatically). Contrast with statically typed languages (Java, C++, TypeScript)
where types are checked ahead of time.

### 2. Explain the difference between var, let, & const.

| | `var` | `let` | `const` |
|---|---|---|---|
| Scope | function-scoped | block-scoped | block-scoped |
| Hoisting | hoisted, initialized to `undefined` | hoisted but in TDZ | hoisted but in TDZ |
| Re-declaration | allowed | not allowed | not allowed |
| Re-assignment | allowed | allowed | not allowed |

- **`var`** is function-scoped and attaches to the global object when declared at
  the top level. Avoid it in modern code.
- **`let`** is block-scoped (`{}`) and can be reassigned.
- **`const`** is block-scoped and cannot be **reassigned**. Note: the *binding*
  is constant, not the value — a `const` object/array can still be mutated
  (its properties/elements can change).

TDZ (Temporal Dead Zone): with `let`/`const`, accessing the variable before its
declaration throws a `ReferenceError`.

### 3. What is immutability? What data types in JS are immutable?

**Immutability** means a value cannot be changed after it is created. Any
"modification" produces a brand-new value instead of altering the original.

In JS, **primitive values are immutable**: `string`, `number`, `boolean`,
`bigint`, `symbol`, `undefined`, and `null`. When you do
`str.toUpperCase()` you get a *new* string; the original is untouched.

**Reference types are mutable**: `object`, `array`, `function`. Their contents
can be changed in place. (You can freeze objects with `Object.freeze()` for a
shallow immutability.)

Note the distinction between the value being immutable and the variable being
reassignable — `let s = "a"; s = "b";` reassigns the binding but never mutates
the string `"a"` itself.

### 4. What is the difference between == and ===?

- **`===` (strict equality)** compares value **and** type, with no type
  coercion. `1 === "1"` is `false`.
- **`==` (loose equality)** performs **type coercion** before comparing, so
  operands of different types are converted to a common type first.
  `1 == "1"` is `true`.

Loose equality has surprising rules (`0 == ""`, `null == undefined`,
`[] == ![]`), so the best practice is to always use `===` (and `!==`). One
common intentional use of `==`: `x == null` checks for both `null` and
`undefined` at once.

### 5. What is the difference between undefined and null?

- **`undefined`**: a variable has been declared but not assigned a value, a
  function returns nothing, or an object property/array index doesn't exist. It
  is the language's "default absence of value." `typeof undefined === "undefined"`.
- **`null`**: an **intentional** absence of value that a developer assigns to
  say "empty on purpose." `typeof null === "object"` (a long-standing bug in the
  language).

`null == undefined` is `true` (loose), but `null === undefined` is `false`.

### 6. List falsy values in JS.

There are exactly **8** falsy values (everything else is truthy):

1. `false`
2. `0`
3. `-0`
4. `0n` (BigInt zero)
5. `""` (empty string)
6. `null`
7. `undefined`
8. `NaN`

Notable truthy gotchas: `"0"`, `"false"`, `[]`, `{}`, and functions are all
**truthy**.

### 7. Explain hoisting in JavaScript.

**Hoisting** is JavaScript's behavior of moving declarations to the top of their
scope during the compile phase, before code executes.

- **`var` declarations** are hoisted and initialized to `undefined`, so you can
  reference them before the line they're declared on (you get `undefined`, not
  an error).
- **`function` declarations** are hoisted entirely (name + body), so you can
  call them before they appear in the source.
- **`let` / `const`** are hoisted but **not initialized** — they sit in the
  Temporal Dead Zone until their declaration runs, so accessing them early
  throws a `ReferenceError`.
- **Function expressions / arrow functions** assigned to `var`/`let`/`const`
  follow the variable's rules, not the function-declaration rule.

```js
console.log(a); // undefined
var a = 1;

foo();          // works
function foo() {}

console.log(b); // ReferenceError (TDZ)
let b = 2;
```

### 8. Explain variable shadowing in JavaScript.

**Shadowing** happens when a variable declared in an inner scope has the same
name as a variable in an outer scope. The inner variable "shadows" (hides) the
outer one within that inner scope; the outer variable is untouched.

```js
let x = 1;
function f() {
  let x = 2;   // shadows the outer x
  console.log(x); // 2
}
f();
console.log(x);   // 1
```

**Illegal shadowing**: you cannot shadow a `let`/`const` with a `var` in a
nested block that reaches the same binding (e.g. redeclaring a `let` as `var`
inside a block referencing the outer scope throws a `SyntaxError`).

### 9. What are 3 ways to declare functions?

1. **Function declaration** — hoisted, has its own `this`:
   ```js
   function add(a, b) { return a + b; }
   ```
2. **Function expression** — not hoisted (follows variable rules), can be named
   or anonymous:
   ```js
   const add = function (a, b) { return a + b; };
   ```
3. **Arrow function** — concise, **no own `this`** (lexical `this`), no
   `arguments` object, cannot be used as a constructor:
   ```js
   const add = (a, b) => a + b;
   ```

(Other forms: `new Function()`, generator functions `function*`, and object
method shorthand.)

### 10. What is a callback function?

A **callback** is a function passed as an argument to another function, to be
"called back" (invoked) later — either synchronously or asynchronously — by that
function.

```js
// synchronous callback
[1, 2, 3].map(n => n * 2);

// asynchronous callback
setTimeout(() => console.log("done"), 1000);
button.addEventListener("click", handleClick);
```

Callbacks are the foundation of array iteration methods, event handling, and
older async code. Deeply nested async callbacks lead to "callback hell," which
Promises and `async/await` were introduced to solve.

### 11. What's the difference between primitive data types and reference data types in JS?

- **Primitives** (`string`, `number`, `boolean`, `bigint`, `symbol`,
  `undefined`, `null`): stored **by value** on the stack, immutable, and copied
  by value. Comparing two primitives compares their actual values.
  ```js
  let a = 1; let b = a; b = 2; // a is still 1
  ```
- **Reference types** (`object`, `array`, `function`): stored **by reference** —
  the variable holds a pointer to the value on the heap. Assignment copies the
  reference, so two variables can point to the **same** object; mutating through
  one is visible through the other. Equality compares references, not contents.
  ```js
  let o1 = { n: 1 };
  let o2 = o1; o2.n = 2; // o1.n is now 2
  { a: 1 } === { a: 1 }  // false (different references)
  ```

### 12. What's the difference between array for loop and forEach?

- **`for` loop**: a general-purpose loop. You can **`break`**, **`continue`**,
  or `return` out of it; you control the index and step; it works with `await`
  in the surrounding async function.
- **`forEach`**: an array method that runs a callback for each element. You
  **cannot `break`/`continue`** (only skip via `return` inside the callback,
  which just ends the current iteration), it always iterates the whole array,
  it returns `undefined`, and it **skips holes** in sparse arrays. It also
  doesn't `await` between iterations properly.

Use `for`/`for...of` when you need early exit or async sequencing; use
`forEach` for simple, side-effecting iteration over the whole array.

### 13. What's the difference between array map and forEach?

- **`map`** returns a **new array** of the same length, where each element is
  the return value of the callback. It's for **transforming** data and is
  chainable (`.map().filter()`). Pure/no-side-effect usage is intended.
- **`forEach`** returns **`undefined`** and is used purely for **side effects**
  (logging, mutating external state). It doesn't build anything.

Rule of thumb: need a transformed array back → `map`; just doing something for
each item → `forEach`.

### 14. What is the difference between array slice and splice?

- **`slice(start, end)`**: **non-mutating**. Returns a shallow **copy** of a
  portion of the array (`end` exclusive); the original is unchanged. Supports
  negative indices.
  ```js
  [1,2,3,4].slice(1, 3); // [2, 3] — original intact
  ```
- **`splice(start, deleteCount, ...items)`**: **mutates** the original array in
  place. Removes and/or inserts elements, and **returns the removed elements**.
  ```js
  const a = [1,2,3,4];
  a.splice(1, 2, "x"); // returns [2,3]; a is now [1,"x",4]
  ```

Mnemonic: **spl**ice **spl**its/**splices** the original (mutates); slice takes a
slice/copy.

### 15. What is an arguments object?

`arguments` is an **array-like** object available inside **non-arrow**
functions that holds all the arguments passed to the function, regardless of how
many parameters were declared.

```js
function sum() {
  // arguments = { 0: ..., 1: ..., length: N }
  return Array.from(arguments).reduce((a, b) => a + b, 0);
}
sum(1, 2, 3); // 6
```

- It's **array-like** (has `length` and indices) but **not a real array** — no
  `map`/`reduce` directly; convert with `Array.from(arguments)` or
  `[...arguments]`.
- **Arrow functions do not have their own `arguments`** — they inherit it
  lexically. Modern code prefers **rest parameters** (`...args`), which give a
  real array.
