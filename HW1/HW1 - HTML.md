# HW1 - HTML

### 0. Leetcode

https://leetcode.com/problem-list/oizxjoit/

每天1-3道题，需要用JavaScript或者TypeScript

### 1. 问答练习(八股）

准备以下⼋股题⽬答案, 写在`note.md`⾥

<aside>

1. What is HTML?   
Ans:  HTML (HyperText Markup Language) is the standard language for structuring web pages. It uses tags to define elements like headings, paragraphs, links, and images.
2. What is the minimal structure of an HTML5 document? 

```html
<!DOCTYPE html>
<html>
  <head>
    <title>My Page</title>
  </head>
  <body>
    <h1>Hello, World!</h1>
    <p>This is a paragraph.</p>
    <a href="https://example.com">A link</a>
  </body>
</html>
```
3. What is the purpose of the `meta` tag?   
Ans: The <meta> tag provides metadata about an HTML document — information that isn't displayed on the page but is used by browsers, search engines, and other services.
The <meta> tag provides metadata about an HTML document — information that isn't displayed on the page but is used by browsers, search engines, and other services.

4. What is the difference between `<head>` and `<header>`?   
Ans: 
```
<head> is an invisible metadata container — it holds the page title, CSS links, JS scripts, meta tags, etc. Nothing in it renders on screen.
<header> is a visible semantic element that typically contains introductory content: logos, nav links, headings. It renders like any other block element.
```
5. What element can we use to create a dropdown list?
```
The <select> element creates a dropdown list, with <option> elements inside it for each choice:
```
```html
html<select name="color">
  <option value="red">Red</option>
  <option value="blue">Blue</option>
  <option value="green">Green</option>
</select>
```
6. What is the `<form>` tag used for in HTML?
```
The <form> tag defines an HTML form for collecting user input. It wraps interactive controls — text fields, checkboxes, radio buttons, dropdowns, submit buttons, etc. — and specifies where and how to send the collected data.
Key attributes:

action — the URL that receives the form data (defaults to the current page)
method — HTTP method to use: get (appends data to URL) or post (sends in request body)
enctype — encoding type, most commonly multipart/form-data when uploading files

Example:
html<form action="/submit" method="post">
  <input type="text" name="username" placeholder="Username">
  <input type="password" name="password" placeholder="Password">
  <button type="submit">Log in</button>
</form>
When the user submits, the browser packages all named inputs and sends them to the action URL using the specified method. Without a <form> wrapper, inputs are just visual elements — they won't submit data anywhere.
```
7. Explain the `rel="noreferrer nofollow"` attribute in `<a>` tag? How can we open the link in a new tab?   
Ans: rel="noreferrer nofollow"
The rel attribute defines the relationship between the current page and the linked resource. It accepts space-separated values:
nofollow — tells search engine crawlers not to follow the link or pass "link equity" (PageRank) to the destination. Used for untrusted or user-generated content.
noreferrer — prevents the browser from sending the Referer HTTP header when the user clicks the link, hiding where they came from. It also implicitly implies noopener (see below).
You can combine them: rel="nofollow noreferrer".
8. How do you serve your page in multiple languages?
- 1. Server-side rendering per locale
Detect the user's language via the Accept-Language header, a URL parameter, or a subdomain, then render the appropriate content server-side. 
- Static site generation (SSG)
Generate a separate HTML file per locale at build time. Frameworks like Next.js, Nuxt, and Astro have built-in i18n routing that handles this automatically.
- Client-side i18n libraries
Load a JSON translation file matching the user's locale and swap strings in the browser. Popular libraries: i18next, react-intl, vue-i18n. Simpler to implement but worse for SEO since content isn't in the initial HTML.
9. What are semantic HTML tags, and why are they important?       
```
Semantic HTML tags are HTML elements that carry meaning about the content they contain, rather than just defining how it looks.
Examples: <header>, <nav>, <main>, <article>, <section>, <aside>, <footer>, <figure>, <time> — versus non-semantic elements like <div> and <span>, which convey no meaning.
Why they matter:

Accessibility — Screen readers use semantic tags to help users navigate. A <nav> signals a navigation region; a <main> marks the primary content. Without them, assistive tech has to guess.
SEO — Search engines weight content differently based on structure. An <h1> inside an <article> signals more importance than the same text inside a <div>.
Readability — <article> tells a developer at a glance "this is a self-contained piece of content"; <div class="article"> requires reading the class name and trusting the naming convention.
Browser features — Some browsers use semantic structure for reader mode, print styling, and other built-in behaviors.

The practical rule: reach for a semantic tag when one fits the content's role, and fall back to <div>/<span> only when no semantic tag applies.

```
10. What’s the difference between SVG and Canvas?
SVG is a retained-mode, vector-based format. The browser keeps a DOM tree of every shape, so you can style them with CSS, attach event listeners directly to elements, and the browser re-renders as needed. It scales perfectly at any resolution. The downside: a complex scene with thousands of objects means thousands of DOM nodes — it gets slow.
Canvas is immediate-mode. You issue draw commands to a 2D (or WebGL) context and pixels get painted. There's no object model — once drawn, a circle is just pixels. You're responsible for hit-testing, redrawing, and animation loops. It handles large numbers of objects far better, and is the go-to for games, real-time data viz, and image manipulation.
</aside>

⼩组间Peer Mock，录⾳并上传

### 2. Quiz

- W3 schools HTML Quiz [https://www.w3schools.com/html/html_quiz.asp](https://www.w3schools.com/html/html_quiz.asp).
- Please attach the screenshot of your results in `note.md`

### 3. Coding

Implement the following questionnaire with HTML. No CSS required

- Title - “Registration Form”
- Ensure the type of `input` element align with the `label`
- Preferred Session Date is the calendar which we can choose the date
- T-shirt size has options `Small`, `Medium`, `Large`, `X-large`
- Experience level has options `Beginner`, `Intermediate`, `Advanced`
- Users should be able to upload a file when clicking `Choose Files` button
- The link for `Visit our Community Hub` can be [`https://example.com/`](https://example.com/)

![image](https://github.com/user-attachments/assets/0268165a-6b03-4fab-8697-6ede0e321303)
