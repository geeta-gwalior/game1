const QUIZ_QUESTIONS = [
  // --- JAVASCRIPT: EASY ---
  {
    category: "javascript",
    difficulty: "easy",
    question: "What is the difference between '==' and '===' in JavaScript?",
    options: [
      "'==' compares values and types, '===' compares values only",
      "'==' compares values only (with coercion), '===' compares both value and type without coercion",
      "They are identical and can be used interchangeably",
      "'===' is only used for comparing objects, while '==' is for primitives"
    ],
    answer: 1,
    explanation: "The loose equality operator '==' performs type coercion before comparing two values. The strict equality operator '===' compares both the value and the type of the variables without any conversion."
  },
  {
    category: "javascript",
    difficulty: "easy",
    question: "Which of the following is NOT a primitive data type in JavaScript?",
    options: ["String", "Number", "Boolean", "Array"],
    answer: 3,
    explanation: "JavaScript has 7 primitive types: string, number, bigint, boolean, undefined, symbol, and null. Arrays are a specialized type of Object (which is a reference type)."
  },
  {
    category: "javascript",
    difficulty: "easy",
    question: "What will be the output of console.log(typeof null) in JavaScript?",
    options: ["'null'", "'undefined'", "'object'", "'string'"],
    answer: 2,
    explanation: "This is a well-known historical bug in JavaScript. Since the first version of JS, values were represented in 32-bit units with a type tag. The object tag was 000, and null was represented as the null pointer (0x00), resulting in typeof null returning 'object'."
  },
  {
    category: "javascript",
    difficulty: "easy",
    question: "What is the purpose of the optional chaining operator (?.)?",
    options: [
      "To check if a boolean is true or false",
      "To read the value of a property located deep within a chain of connected objects without having to check if each reference in the chain is valid",
      "To write tertiary conditional statements",
      "To force-cast an object type to another"
    ],
    answer: 1,
    explanation: "Optional chaining (?.) allows you to read properties deep within an object chain without throwing an error if a parent property is null or undefined. Instead of throwing, it short-circuits and returns undefined."
  },
  {
    category: "javascript",
    difficulty: "easy",
    question: "What will the following code output?",
    code: "const user = {\n  name: 'Alex',\n  age: 25\n};\nconst admin = user;\nadmin.name = 'Sam';\nconsole.log(user.name);",
    options: ["'Alex'", "'Sam'", "undefined", "ReferenceError"],
    answer: 1,
    explanation: "Objects in JavaScript are passed and assigned by reference. Since 'admin' points to the same memory location as 'user', modifying 'admin.name' also changes 'user.name'."
  },

  // --- JAVASCRIPT: MEDIUM ---
  {
    category: "javascript",
    difficulty: "medium",
    question: "What is a closure in JavaScript?",
    options: [
      "A technique to compress Javascript source code files",
      "The combination of a function bundled together with references to its surrounding state (the lexical environment)",
      "A way to safely exit a recursive function loop",
      "A private object method that cannot be accessed by other objects"
    ],
    answer: 1,
    explanation: "A closure is created every time a function is created, at function creation time. It gives an inner function access to the outer function's scope (variables) even after the outer function has finished executing."
  },
  {
    category: "javascript",
    difficulty: "medium",
    question: "What will the following code log?",
    code: "console.log(a);\nvar a = 10;\nlet b = 20;",
    options: [
      "10 and ReferenceError",
      "undefined and ReferenceError (or TDZ error if trying to log b)",
      "ReferenceError for both",
      "undefined for both"
    ],
    answer: 1,
    explanation: "Variables declared with 'var' are hoisted and initialized with 'undefined'. Variables declared with 'let' and 'const' are also hoisted but not initialized, placing them in the Temporal Dead Zone (TDZ). Accessing 'a' before definition returns 'undefined', but accessing 'b' would throw a ReferenceError."
  },
  {
    category: "javascript",
    difficulty: "medium",
    question: "What is the output of the following array reduce function?",
    code: "const nums = [1, 2, 3, 4];\nconst res = nums.reduce((acc, curr) => {\n  if (curr % 2 === 0) acc.push(curr);\n  return acc;\n}, []);\nconsole.log(res);",
    options: ["[1, 3]", "[2, 4]", "10", "TypeError: acc.push is not a function"],
    answer: 1,
    explanation: "The accumulator 'acc' starts as an empty array '[]'. For each number, if it is even, we push it into 'acc'. We then return 'acc' for the next iteration. The final output is an array of even numbers: [2, 4]."
  },
  {
    category: "javascript",
    difficulty: "medium",
    question: "What does the Nullish Coalescing operator (??) do compared to Logical OR (||)?",
    options: [
      "They are identical in all cases",
      "|| returns the right-hand operand if the left is null/undefined, ?? works on any falsy value",
      "?? returns the right-hand operand only if the left is null or undefined, whereas || returns the right-hand operand for any falsy value (like '', 0, false)",
      "?? is used for asynchronous tasks while || is synchronous"
    ],
    answer: 2,
    explanation: "The Nullish Coalescing operator (??) specifically checks if the left value is null or undefined. The Logical OR (||) checks for any falsy value (such as 0, empty string '', NaN, false, null, and undefined). Thus, ?? is much safer when 0 or '' are valid inputs."
  },
  {
    category: "javascript",
    difficulty: "medium",
    question: "What is the output of this code snippet?",
    code: "const pr = new Promise((resolve) => {\n  setTimeout(() => resolve('A'), 1000);\n});\npr.then(res => console.log(res));\nconsole.log('B');",
    options: [
      "Logs 'A', then logs 'B' after 1 second",
      "Logs 'B', then logs 'A' after 1 second",
      "Logs 'B' and 'A' simultaneously",
      "Throws an Uncaught Promise Error"
    ],
    answer: 1,
    explanation: "JavaScript is single-threaded and uses an event loop. The synchronous statement 'console.log('B')' runs immediately, and the promise resolution is handled asynchronously after 1 second, printing 'A'."
  },
  {
    category: "javascript",
    difficulty: "medium",
    question: "What will be the value of 'result' after executing this code?",
    code: "const arr = [1, 2, 3];\nconst result = arr.map(x => {\n  x * 2;\n});\nconsole.log(result);",
    options: [
      "[2, 4, 6]",
      "[undefined, undefined, undefined]",
      "[1, 2, 3]",
      "TypeError: map is not a function"
    ],
    answer: 1,
    explanation: "In block body arrow functions (wrapped in curly braces '{}'), you must explicitly use the 'return' keyword. Because there is no return statement inside the map function, it implicitly returns 'undefined' for each element, producing [undefined, undefined, undefined]."
  },
  {
    category: "javascript",
    difficulty: "medium",
    question: "How do you check if a property exists on an object, ignoring its prototype chain?",
    options: [
      "Using the 'in' operator (e.g., 'prop in obj')",
      "Using 'obj.hasOwnProperty(prop)' or 'Object.hasOwn(obj, prop)'",
      "Using 'obj.prop !== undefined'",
      "Using 'typeof obj.prop !== \"undefined\"'"
    ],
    answer: 1,
    explanation: "The 'in' operator checks the object and its prototype chain. 'Object.hasOwn()' (and its older counterpart 'Object.prototype.hasOwnProperty()') only checks properties defined directly on the object itself, ignoring inherited prototype properties."
  },

  // --- JAVASCRIPT: HARD ---
  {
    category: "javascript",
    difficulty: "hard",
    question: "What will the following code output to the console?",
    code: "const obj = {\n  value: 42,\n  getValue: function() {\n    const inner = () => this.value;\n    return inner();\n  },\n  getValueRegular: function() {\n    function inner() { return this.value; }\n    return inner();\n  }\n};\nconsole.log(obj.getValue(), obj.getValueRegular());",
    options: [
      "42 42",
      "42 undefined (or error in strict mode)",
      "undefined 42",
      "undefined undefined"
    ],
    answer: 1,
    explanation: "Arrow functions do not have their own 'this'. They inherit 'this' lexically from their enclosing scope. Hence, 'inner' inside 'getValue' inherits 'this' from 'getValue' (which is 'obj', printing 42). Regular functions define 'this' based on how they are called. Since 'inner' in 'getValueRegular' is called as a plain function call 'inner()', its 'this' resolves to the global object (or undefined in strict mode), resulting in undefined."
  },
  {
    category: "javascript",
    difficulty: "hard",
    question: "Consider this Event Loop question. What is the order of console logs?",
    code: "console.log('Start');\nsetTimeout(() => console.log('Timeout'), 0);\nPromise.resolve().then(() => console.log('Promise'));\nconsole.log('End');",
    options: [
      "Start -> Timeout -> Promise -> End",
      "Start -> End -> Timeout -> Promise",
      "Start -> End -> Promise -> Timeout",
      "Start -> Promise -> Timeout -> End"
    ],
    answer: 2,
    explanation: "Synchronous code ('Start' and 'End') executes first. Then, microtasks are executed before macrotasks. Promise callbacks go into the Microtask Queue, while setTimeout callbacks go into the Macrotask (Callback) Queue. Thus, 'Promise' is logged before 'Timeout'."
  },
  {
    category: "javascript",
    difficulty: "hard",
    question: "What is the difference between Promise.all() and Promise.allSettled()?",
    options: [
      "Promise.all() waits for all promises to resolve or reject, Promise.allSettled() rejects if any promise rejects",
      "Promise.all() rejects immediately if any input promise rejects, while Promise.allSettled() always waits for all input promises to complete (either resolve or reject) and returns their statuses",
      "Promise.allSettled() is only for synchronous values, while Promise.all() is for asynchronous tasks",
      "There is no functional difference; Promise.allSettled() is just newer syntax"
    ],
    answer: 1,
    explanation: "Promise.all() is 'fail-fast'—it rejects as soon as one promise in the array rejects. Promise.allSettled() waits for all promises to complete regardless of outcome and returns an array of objects detailing the status ('fulfilled' or 'rejected') and values/reasons of each."
  },
  {
    category: "javascript",
    difficulty: "hard",
    question: "What is the difference between Object.freeze() and Object.seal()?",
    options: [
      "Object.freeze() allows modifying existing values; Object.seal() does not",
      "Object.freeze() makes an object completely immutable (no additions, deletions, or value modifications). Object.seal() prevents additions and deletions of properties, but allows modifying existing property values.",
      "Object.seal() is deep, whereas Object.freeze() is shallow",
      "Object.freeze() only works on arrays; Object.seal() works on all objects"
    ],
    answer: 1,
    explanation: "Both prevent adding or deleting properties. However, Object.freeze() goes further and prevents modifying existing property values (making them read-only), whereas Object.seal() allows you to edit the values of existing properties."
  },
  {
    category: "javascript",
    difficulty: "hard",
    question: "What is the output of the following generator function execution?",
    code: "function* generator(i) {\n  yield i;\n  yield i + 10;\n}\nconst gen = generator(10);\nconsole.log(gen.next().value);\nconsole.log(gen.next().value);\nconsole.log(gen.next().value);",
    options: [
      "10, 20, undefined",
      "10, 20, 30",
      "10, 11, 12",
      "Throws GeneratorError"
    ],
    answer: 0,
    explanation: "The generator yields 10 on the first call, then 10 + 10 = 20 on the second. On the third call, there are no more yield statements, so it returns {value: undefined, done: true}. The logged values are 10, 20, and undefined."
  },
  {
    category: "javascript",
    difficulty: "hard",
    question: "What is a WeakMap in JavaScript and how does it differ from a standard Map?",
    options: [
      "WeakMap keys can only be objects, and they do not prevent garbage collection of these objects if there are no other references to them",
      "WeakMap is a map with fewer methods and is slower",
      "WeakMap automatically sorts its keys based on insertion order",
      "WeakMap stores values in localStorage automatically"
    ],
    answer: 0,
    explanation: "In a WeakMap, the keys must be objects (or non-registered symbols) and are held weakly. If there are no other references to a key object, the garbage collector can clean it up, preventing memory leaks. WeakMaps are also not enumerable."
  },

  // --- HTML: EASY ---
  {
    category: "html",
    difficulty: "easy",
    question: "Which HTML5 tag is used to specify the main header of a document or section?",
    options: ["<head>", "<heading>", "<header>", "<hgroup>"],
    answer: 2,
    explanation: "The <header> element represents introductory content, typically a group of introductory or navigational aids. Do not confuse it with <head>, which contains metadata, or <h1> to <h6> which are heading tags."
  },
  {
    category: "html",
    difficulty: "easy",
    question: "What is the correct way to link an external CSS file to an HTML document?",
    options: [
      "<link rel='stylesheet' href='style.css'>",
      "<style src='style.css'>",
      "<css href='style.css'>",
      "<script type='text/css' src='style.css'>"
    ],
    answer: 0,
    explanation: "External CSS stylesheets are linked inside the <head> element using the <link> tag with the 'rel' attribute set to 'stylesheet' and the 'href' attribute pointing to the stylesheet's URL."
  },
  {
    category: "html",
    difficulty: "easy",
    question: "Which attribute is used to make an input field mandatory in an HTML form?",
    options: ["validate", "required", "mandatory", "important"],
    answer: 1,
    explanation: "The 'required' attribute is a boolean attribute. When present, it specifies that the user must fill in the value before submitting the form, enabling native browser validation."
  },
  {
    category: "html",
    difficulty: "easy",
    question: "What does the 'contenteditable' attribute do when set to 'true'?",
    options: [
      "It allows developers to edit the source code of the page",
      "It makes any HTML element editable by the user directly in the browser",
      "It enables spellcheck for textarea elements only",
      "It marks elements for translations"
    ],
    answer: 1,
    explanation: "The 'contenteditable' attribute makes an element's text content editable by the user. This is often used to build rich-text editors directly inside the browser."
  },
  {
    category: "html",
    difficulty: "easy",
    question: "What is the purpose of the <noscript> tag?",
    options: [
      "To disable script execution in the browser",
      "To provide alternative content for users who have disabled JavaScript in their browser or have browsers that don't support script",
      "To write comments that aren't parsed by Javascript",
      "To cache static pages for faster loads"
    ],
    answer: 1,
    explanation: "The <noscript> tag defines an alternate content to be displayed to users who have disabled scripting in their browser or have a browser that doesn't support client-side scripting."
  },

  // --- HTML: MEDIUM ---
  {
    category: "html",
    difficulty: "medium",
    question: "What is the difference between 'async' and 'defer' script attributes?",
    options: [
      "'async' script is executed in order, 'defer' executes out of order",
      "Both download scripts in parallel, but 'async' runs the script immediately blocking HTML parsing, while 'defer' waits until HTML parsing is completely finished and executes in document order",
      "'defer' downloads in background, 'async' blocks browser downloads",
      "They are identical"
    ],
    answer: 1,
    explanation: "Both attributes download scripts in the background without blocking HTML parsing. However, an 'async' script executes as soon as it's fully downloaded (which can block parsing). A 'defer' script guarantees execution only after the HTML document is fully parsed, and runs in the order they appear."
  },
  {
    category: "html",
    difficulty: "medium",
    question: "How do custom 'data-*' attributes work, and how do you access them in JavaScript?",
    options: [
      "They let you write custom CSS, accessed via 'cssCustom' API",
      "They allow storing extra custom information on standard HTML elements. They can be read/written in JavaScript using the element's 'dataset' property.",
      "They are only for server-side databases and can't be read in JS",
      "They are accessed in JS via 'element.getAttributeNames()'"
    ],
    answer: 1,
    explanation: "Any attribute starting with 'data-' is treated as custom data. If an element has 'data-user-id=\"42\"', you can access it in JavaScript using 'element.dataset.userId'. Hyphenated data attributes are camelCased in the dataset object."
  },
  {
    category: "html",
    difficulty: "medium",
    question: "What is the main difference between Canvas and SVG in web graphics?",
    options: [
      "Canvas is vector-based; SVG is pixel/raster-based",
      "Canvas is pixel/raster-based (drawn via JavaScript API); SVG is vector-based (XML markup nodes in the DOM tree)",
      "SVG is faster for drawing millions of independent particles",
      "Canvas can be styled using CSS selectors, whereas SVG cannot"
    ],
    answer: 1,
    explanation: "Canvas is a raster, resolution-dependent rendering surface suited for high-performance pixel manipulations (like games). SVG is vector-based, resolution-independent, and is part of the DOM, meaning you can style it with CSS and attach event listeners to individual shapes."
  },
  {
    category: "html",
    difficulty: "medium",
    question: "What is the purpose of the <picture> element in HTML5?",
    options: [
      "To apply dynamic photo filters via CSS",
      "To provide developers with a wrapper containing multiple <source> elements to serve different optimized versions of an image depending on media queries (viewport width, resolution, format support)",
      "To create 3D image carousels",
      "To render vector graphics on the page"
    ],
    answer: 1,
    explanation: "The <picture> element offers progressive enhancement for responsive images. It lets you specify multiple <source> options (such as WebP vs PNG, or desktop vs mobile dimensions) so the browser downloads only the most appropriate image."
  },
  {
    category: "html",
    difficulty: "medium",
    question: "What does the 'preload' attribute on a <video> or <audio> tag do?",
    options: [
      "It forces the browser to play the media automatically",
      "It hints to the browser how much of the media file should be downloaded when the page loads (values: 'none', 'metadata', 'auto')",
      "It encodes media files in the browser before play",
      "It triggers cache storage inside a Service Worker"
    ],
    answer: 1,
    explanation: "The 'preload' attribute provides a hint to the browser about what the author thinks will lead to the best user experience. It can be set to 'none' (don't load anything), 'metadata' (load only duration/size), or 'auto' (load entire file in anticipation of play)."
  },
  {
    category: "html",
    difficulty: "medium",
    question: "Which of the following is correct regarding description lists in HTML5?",
    options: [
      "They use the <ul>, <li>, and <dl> elements",
      "They use the <dl> (list container), <dt> (term), and <dd> (description/value) elements",
      "They are deprecated in modern HTML specifications",
      "They are only styled as tables by default"
    ],
    answer: 1,
    explanation: "Description lists are built using the <dl> container. Inside, <dt> represents the definition term, and <dd> represents the description, definition, or value corresponding to the term. This is perfect for glossary entries or metadata key-value pairs."
  },

  // --- HTML: HARD ---
  {
    category: "html",
    difficulty: "hard",
    question: "For dialogs in HTML5, what is the difference between dialog.show() and dialog.showModal()?",
    options: [
      "show() is for modals; showModal() is for non-modal elements",
      "show() opens the dialog as an inline element. showModal() opens the dialog in the 'top layer', renders a default dark backdrop, disables interactions with the background page, and traps keyboard focus.",
      "showModal() is only supported in Safari; show() is universal",
      "There is no difference; they behave identically"
    ],
    answer: 1,
    explanation: "dialog.show() shows the dialog modelessly, meaning you can still interact with elements outside the dialog. dialog.showModal() displays the dialog in the top-layer, traps focus, blocks outside clicks, and automatically styles the ::backdrop pseudo-element."
  },
  {
    category: "html",
    difficulty: "hard",
    question: "How does the HTML5 <template> tag behave in the DOM?",
    options: [
      "Its content is rendered immediately but made transparent",
      "Its content is parsed by the browser, but stored as a DocumentFragment in the template's 'content' property, meaning it is not active, not rendered, and doesn't run scripts or fetch images until cloned and inserted",
      "It is an obsolete tag replaced entirely by React components",
      "It downloads server-side templates via AJAX"
    ],
    answer: 1,
    explanation: "The <template> tag contains markup that the browser parses but doesn't render. It is stored as a DocumentFragment. To use it, you clone the fragment in JavaScript ('document.importNode(template.content, true)') and append it to the active DOM."
  },
  {
    category: "html",
    difficulty: "hard",
    question: "What is the purpose of the 'sandbox' attribute on an <iframe> element?",
    options: [
      "To load a graphical drawing canvas inside the iframe",
      "To apply a set of security restrictions to the content inside the iframe (e.g. blocking forms, scripts, popups, and same-origin access unless explicitly permitted)",
      "To optimize rendering speeds of remote videos",
      "To run the iframe in a separate browser thread"
    ],
    answer: 1,
    explanation: "The 'sandbox' attribute enforces a strict security policy on the iframe content. When present without values, it blocks script execution, form submissions, popups, and treats the content as being from a unique origin. You can selectively enable features (e.g. 'allow-scripts allow-forms')."
  },
  {
    category: "html",
    difficulty: "hard",
    question: "What are the roles of 'rel=prefetch' and 'rel=preload' in optimization?",
    options: [
      "They are identical; both fetch high-priority assets for the current page",
      "rel=preload is a high-priority fetch for assets needed in the CURRENT navigation/page load. rel=prefetch is a low-priority fetch for assets that might be needed in FUTURE navigations (next pages).",
      "prefetch is only for images; preload is for scripts and fonts",
      "They are obsolete directives ignored by modern browsers"
    ],
    answer: 1,
    explanation: "preload is a declarative fetch that forces the browser to download a critical asset (like a primary font or stylesheet) early in the load cycle of the current page. prefetch fetches assets during idle time that the user is likely to need on subsequent pages, caching them ahead of time."
  },
  {
    category: "html",
    difficulty: "hard",
    question: "What is the purpose of the 'aria-live' attribute in HTML?",
    options: [
      "To stream live broadcast video to the page",
      "To indicate to screen readers that an element's content will update dynamically, specifying how those updates should be announced (e.g., 'polite' or 'assertive')",
      "To keep a WebSocket connection alive",
      "To mark a section of the document as editable by multiple users"
    ],
    answer: 1,
    explanation: "'aria-live' is used to define dynamic content updates for assistive technologies (like screen readers). Setting it to 'polite' tells the screen reader to wait until the user is idle before announcing changes, while 'assertive' interrupts the user to announce them immediately."
  },
  {
    category: "html",
    difficulty: "hard",
    question: "In Web Components, what is the difference between open and closed mode Shadow DOM?",
    options: [
      "Open mode allows CSS to leak in, closed mode completely blocks all CSS styling",
      "Open mode lets external JavaScript access the shadow root via element.shadowRoot. Closed mode hides the shadow root, returning null for element.shadowRoot, restricting access to the component's internal class reference.",
      "Open mode components can be edited by screen readers; closed mode cannot",
      "Open mode is public on npm; closed mode is for private repos"
    ],
    answer: 1,
    explanation: "When you call 'element.attachShadow({ mode: \"open\" })', the browser sets 'element.shadowRoot' to the shadow root node. In 'closed' mode, 'element.shadowRoot' returns null, making it more difficult (though not impossible, since you can intercept attachShadow) to access the internals from outside script."
  },

  // --- MIXED/RANDOM: BONUS DIFFICULTIES ---
  {
    category: "javascript",
    difficulty: "hard",
    question: "What is the main difference between 'Map' and a plain 'Object' in JavaScript?",
    options: [
      "Objects only support numeric keys, while Map supports string keys",
      "Maps maintain insertion order of keys, allow keys of any type (objects, functions, primitives), have a built-in 'size' property, and perform better in scenarios involving frequent additions and removals of key-value pairs.",
      "Maps are serialized to JSON automatically, Objects are not",
      "There is no difference; Map is just syntactic sugar"
    ],
    answer: 1,
    explanation: "Plain JavaScript Objects only allow strings and symbols as keys (others are coerced to strings). Maps allow keys of any type (including objects and functions), maintain insertion order, provide the 'size' property, are iterable, and are optimized for frequent mutations."
  },
  {
    category: "javascript",
    difficulty: "medium",
    question: "What will the following code output?",
    code: "const arr = [10, 20, 30];\narr[10] = 100;\nconsole.log(arr.length);\nconsole.log(arr[5]);",
    options: [
      "3 and undefined",
      "11 and undefined",
      "3 and ReferenceError",
      "11 and ReferenceError"
    ],
    answer: 1,
    explanation: "Setting a value at index 10 creates 'empty slots' in the array, making it a sparse array. The length of the array becomes 11 (indices 0 to 10). Accessing unassigned indices like index 5 returns 'undefined'."
  },
  {
    category: "javascript",
    difficulty: "easy",
    question: "Which keyword is used to handle exceptions in JavaScript?",
    options: ["try...catch", "throw...error", "do...rescue", "attempt...catch"],
    answer: 0,
    explanation: "In JavaScript, exception handling is done using a 'try...catch' block. Code that might throw an error is placed in 'try', and the error handling logic is placed in 'catch'."
  },
  {
    category: "html",
    difficulty: "easy",
    question: "What is the function of the <iframe> tag?",
    options: [
      "To run Apple iOS apps inside a webpage",
      "To embed another HTML document/web page within the current document",
      "To draw high-performance graphics",
      "To load external scripts asynchronously"
    ],
    answer: 1,
    explanation: "The <iframe> (Inline Frame) tag is used to embed another HTML page inside the current document, commonly used for embedding third-party widgets, maps, videos, or advertisements."
  },
  {
    category: "html",
    difficulty: "medium",
    question: "Which tag is used to display preformatted text, preserving spaces and line breaks?",
    options: ["<code>", "<samp>", "<pre>", "<kbd>"],
    answer: 2,
    explanation: "The <pre> tag defines preformatted text. Text inside a <pre> element is displayed in a fixed-width font (usually Courier), and it preserves both spaces and line breaks exactly as written in the source code."
  }
];
