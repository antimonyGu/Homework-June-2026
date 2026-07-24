# HW2 - CSS Notes

## 1. 问答练习（八股）

### 1. What is CSS?

CSS (Cascading Style Sheets) is a stylesheet language used to describe the
presentation of an HTML (or XML) document. It controls how elements look and are
laid out — colors, fonts, spacing, sizing, positioning, animations, and
responsive behavior. It separates content (HTML) from presentation (CSS).

"Cascading" refers to the algorithm that decides which rule applies when multiple
rules target the same element, based on **origin/importance**, **specificity**,
and **source order**.

### 2. What is a block element? How is it different from inline and inline-block elements?

- **Block** (`display: block`, e.g. `<div>`, `<p>`, `<h1>`): starts on a new
  line and takes up the full available width by default. `width`, `height`,
  and all `margin`/`padding` values apply.
- **Inline** (`display: inline`, e.g. `<span>`, `<a>`): flows within a line and
  only takes up as much width as its content. `width`/`height` are ignored, and
  vertical `margin`/`padding` do not affect layout (horizontal ones do).
- **Inline-block** (`display: inline-block`): flows inline like an inline element
  (sits next to other content on the same line) but behaves like a block
  internally — you *can* set `width`, `height`, and all margins/padding.

### 3. What is the difference between a pseudo-class and a pseudo-element?

- A **pseudo-class** (single colon, e.g. `:hover`, `:focus`, `:first-child`,
  `:nth-child()`) selects elements based on a **state** or position that isn't
  expressible with a simple selector.
- A **pseudo-element** (double colon, e.g. `::before`, `::after`,
  `::first-line`, `::placeholder`) styles or creates a **specific part** of an
  element — a sub-part or a generated piece of content that isn't in the DOM.

Rule of thumb: pseudo-class = "which element" (based on state); pseudo-element =
"which part of the element."

### 4. What is the difference between the child combinator and the descendant combinator?

- **Descendant combinator** — a space: `div p` selects every `<p>` **anywhere**
  inside a `<div>`, at any nesting depth.
- **Child combinator** — `>`: `div > p` selects only `<p>` elements that are
  **direct children** of a `<div>` (one level deep).

### 5. What is the attribute selector? Give some examples.

An attribute selector targets elements based on the presence or value of an HTML
attribute, written in square brackets.

- `[disabled]` — has the attribute at all
- `[type="text"]` — attribute equals an exact value
- `[href^="https"]` — value **starts with** "https"
- `[href$=".pdf"]` — value **ends with** ".pdf"
- `[class*="btn"]` — value **contains** the substring "btn"
- `[lang|="en"]` — value equals "en" or starts with "en-"
- `[title~="flower"]` — value is a space-separated list containing "flower"

### 6. What are two ways to make an element invisible? What is the difference?

- `display: none` — removes the element from the layout entirely. It takes up
  **no space** and is not rendered (and is skipped by most screen readers).
- `visibility: hidden` — hides the element but it **still occupies its space** in
  the layout; it just isn't painted.

(A third option is `opacity: 0`, which also keeps the space *and* keeps the
element interactive/clickable, unlike `visibility: hidden`.)

### 7. What is the CSS Box Model? Describe each part.

Every element is a rectangular box made of four layers, from inside out:

1. **Content** — the actual text/image; sized by `width`/`height`.
2. **Padding** — transparent space between the content and the border.
3. **Border** — a line around the padding.
4. **Margin** — transparent space outside the border that separates the element
   from its neighbors.

By default (`box-sizing: content-box`), `width`/`height` set only the content
size, so padding and border are added on top. With `box-sizing: border-box`,
`width`/`height` include content + padding + border, which is usually easier to
reason about.

### 8. What is the usage of `!important`? What are some use cases?

`!important` on a declaration (e.g. `color: red !important;`) overrides normal
cascade/specificity rules, forcing that declaration to win over other conflicting
declarations.

Use cases:
- Overriding styles you can't easily change (third-party libraries, inline
  styles, injected widgets).
- Utility/helper classes that must always apply.
- Quick debugging.

It's generally discouraged because it breaks the natural cascade and makes styles
hard to override and maintain — prefer higher specificity or better-organized CSS.

### 9. What does z-index do?

`z-index` controls the **stacking order** of positioned elements along the z-axis
(which element appears in front of another when they overlap). A higher value
appears on top. It only takes effect on elements whose `position` is not `static`
(i.e. `relative`, `absolute`, `fixed`, `sticky`) or on flex/grid items, and it
works **within a stacking context** — an element's z-index is compared only
against siblings in the same context.

### 10. Can padding and margin be negative?

- **Padding** — **no**, it cannot be negative (values below 0 are invalid/ignored).
- **Margin** — **yes**, margins can be negative, which pulls the element toward or
  overlapping a neighbor (used for overlapping layouts or offsetting).

### 11. How do you center a block element with CSS?

- **Horizontally:** give it a fixed width and `margin: 0 auto;`.
- **With Flexbox** (both axes): on the parent, `display: flex;
  justify-content: center; align-items: center;`.
- **With Grid:** on the parent, `display: grid; place-items: center;`.
- **Absolute positioning:** `position: absolute; top: 50%; left: 50%;
  transform: translate(-50%, -50%);`.

### 12. What are grid items? Can you explain some grid item properties?

Grid items are the **direct children** of a `display: grid` container; they get
placed into the grid's rows and columns.

Common grid-item properties:
- `grid-column` / `grid-row` — which column/row lines the item spans
  (e.g. `grid-column: 1 / 3` or `grid-column: span 2`).
- `grid-area` — shorthand for row/column start/end, or a named area.
- `justify-self` — align the item horizontally within its cell.
- `align-self` — align the item vertically within its cell.
- `order` — change the visual order of the item.

### 13. What is a flex container? Can you explain some flex container properties?

A flex container is an element with `display: flex` (or `inline-flex`); its direct
children become flex items laid out along a main axis and cross axis.

Common container properties:
- `flex-direction` — main axis direction: `row`, `row-reverse`, `column`,
  `column-reverse`.
- `justify-content` — align items along the **main** axis (`flex-start`, `center`,
  `space-between`, `space-around`, `space-evenly`).
- `align-items` — align items along the **cross** axis (`stretch`, `center`,
  `flex-start`, `flex-end`, `baseline`).
- `flex-wrap` — whether items wrap onto multiple lines (`nowrap`, `wrap`).
- `align-content` — align multiple wrapped lines along the cross axis.
- `gap` — spacing between items.

### 14. What is responsive web design? How do we achieve this?

Responsive web design (RWD) is an approach where a single layout adapts to look
and work well across different screen sizes and devices (phone, tablet, desktop),
rather than building separate sites.

Techniques:
- **Media queries** — apply different styles at breakpoints
  (`@media screen and (max-width: 600px) { ... }`).
- **Fluid layouts** — relative units like `%`, `vw`/`vh`, `fr`, `rem`/`em`
  instead of fixed pixels.
- **Flexbox and Grid** for flexible, reflowing layouts.
- **Responsive images** — `max-width: 100%`, `srcset`, `<picture>`.
- **Viewport meta tag** —
  `<meta name="viewport" content="width=device-width, initial-scale=1.0">`.
- **Mobile-first** design — start with small screens and progressively enhance.


### 2. Quiz
![alt text](<Screenshot 2026-07-23 at 12.44.11 PM.png>)

