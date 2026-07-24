# HW4 - JavaScript 2 Notes

## 1. 问答练习（八股）

### 1. What is the DOM?

The **DOM (Document Object Model)** is a programming interface for HTML/XML
documents. When a browser loads a page, it parses the HTML into a **tree of
objects** (nodes) — each element, attribute, and piece of text becomes a node.
JavaScript can read and change this tree, and the browser re-renders the page to
reflect the changes.

The DOM is **not** the HTML source and **not** JavaScript itself — it's a
language-agnostic API (exposed to JS via objects like `document`) that lets code
inspect and manipulate the live document structure, content, and styles.

### 2. How can you select an HTML element using JS?

```js
document.getElementById("myId");          // single element by id
document.getElementsByClassName("box");   // live HTMLCollection
document.getElementsByTagName("li");      // live HTMLCollection
document.querySelector(".box");           // first match for a CSS selector
document.querySelectorAll(".box");        // static NodeList of all matches
```

- **`querySelector` / `querySelectorAll`** take any CSS selector and are the most
  flexible / modern choice.
- `querySelectorAll` returns a **static** `NodeList` (snapshot); the
  `getElementsBy*` methods return **live** collections that update as the DOM
  changes.

### 3. What is a DOM event?

A **DOM event** is a signal that something has happened in the document — a user
action (click, keypress, mouse move, submit) or a browser action (page load,
resource error, timer). The browser creates an **`Event` object** describing what
happened (type, target element, coordinates, key pressed, etc.) and dispatches it
to any registered listeners, letting your code respond.

Common events: `click`, `submit`, `keydown`, `input`, `mouseover`, `load`,
`DOMContentLoaded`, `change`.

### 4. How do we register event handlers for a selected element?

The modern, preferred way is **`addEventListener`**:

```js
const btn = document.querySelector("#save");
btn.addEventListener("click", (event) => {
  console.log("clicked", event.target);
});
```

`addEventListener(type, handler, options)` lets you attach **multiple** handlers
to the same event and control the phase via options (`{ capture, once, passive }`).
Remove with `removeEventListener`.

Older / less-preferred ways:

```js
btn.onclick = (e) => {};             // property assignment — only ONE handler
<button onclick="doThing()">        // inline HTML attribute — avoid
```

### 5. Explain event delegation. Why is it important?

**Event delegation** is attaching a **single** listener to a common **parent**
element instead of many listeners on each child, and relying on **event
bubbling**: when a child is clicked, the event bubbles up to the parent, where
one handler inspects `event.target` to decide what to do.

```js
list.addEventListener("click", (e) => {
  const item = e.target.closest("li");
  if (item) console.log("clicked item", item.dataset.id);
});
```

Why it's important:

- **Performance / memory**: one listener instead of hundreds.
- **Dynamic elements**: children added *after* the listener is attached are
  automatically handled — no need to re-bind.
- **Less code** to manage and clean up.

### 6. What is event propagation? How many phases are there? In what order does it occur?

**Event propagation** is how an event travels through the DOM tree from/to the
element that triggered it. There are **3 phases**, in this order:

1. **Capturing phase** — the event travels from the `window`/`document` **down**
   through ancestors to the target.
2. **Target phase** — the event reaches the actual `event.target`.
3. **Bubbling phase** — the event travels back **up** from the target to the
   ancestors.

By default, `addEventListener` listens in the **bubbling** phase; pass
`{ capture: true }` to listen during the capturing phase.

### 7. Explain event bubbling and event capturing.

- **Bubbling** (default): the event fires on the **target first**, then on each
  **ancestor in turn going up** (target → parent → … → document). Most events
  bubble.
- **Capturing** (a.k.a. trickling): the opposite direction — the event is handled
  by the **outermost ancestor first** and travels **down** to the target. You opt
  in with `element.addEventListener(type, handler, { capture: true })`.

```
Capturing:  document → div → button   (top → down)
Bubbling:   button → div → document   (target → up)
```

### 8. What function prevents the bubbling behavior?

**`event.stopPropagation()`** — called inside a handler, it prevents the event
from continuing to propagate to other elements (stops further bubbling *and*
capturing).

`event.stopImmediatePropagation()` goes further: it also stops **other listeners
on the same element** from running. Note these do **not** prevent the default
action — that's `preventDefault()`.

### 9. What is an IIFE?

An **IIFE (Immediately Invoked Function Expression)** is a function that is
**defined and executed at once**:

```js
(function () {
  const secret = 42; // private — not leaked to the outer scope
  console.log("runs immediately");
})();

// arrow form
(() => {
  // ...
})();
```

The wrapping parentheses turn the function into an *expression*, and the trailing
`()` invokes it immediately. Its main use (historically, pre-ES6 modules) was to
create a **private scope** to avoid polluting the global namespace.

### 10. What is the use of the `preventDefault` method?

**`event.preventDefault()`** cancels the browser's **default action** for an
event, while letting the event still propagate.

Common uses:

- Stop a form `submit` from reloading the page (to handle it with JS/AJAX).
- Stop an `<a>` link from navigating.
- Prevent a checkbox from toggling, or a key from typing a character.

```js
form.addEventListener("submit", (e) => {
  e.preventDefault(); // don't reload the page
  // ...handle data
});
```

It's independent of `stopPropagation()`: `preventDefault` stops the *default
behavior*, `stopPropagation` stops the *travel* through the DOM.

### 11. Can you name some of the new ES6 features?

- **`let` / `const`** — block-scoped variable declarations.
- **Arrow functions** — concise syntax, lexical `this`.
- **Template literals** — `` `Hello ${name}` `` with interpolation & multiline.
- **Destructuring** — `const { a, b } = obj; const [x, y] = arr;`.
- **Default / rest / spread** — `f(a = 1)`, `...args`, `[...arr]`, `{...obj}`.
- **Classes** — `class`, `extends`, `super`.
- **Modules** — `import` / `export`.
- **Promises** — native async primitive.
- **Enhanced object literals** — shorthand properties/methods, computed keys.
- **`Map` / `Set`**, **Symbols**, **iterators & generators** (`function*`),
  **`for...of`**.
