export type BlockKind = 'html' | 'css' | 'js'

export type CodeBlock = {
  id: string
  kind: BlockKind
  label: string
  source: string
  order: number
}

export type QuizQuestion = {
  question: string
  options: string[]
  answer: number
  explanation: string
}

export type WebTask = {
  id: string
  levelId: number
  chapterId: number
  chapterTitle: string
  taskNo: number
  title: string
  instructions: string
  source: string
  explanations: string[]
  blocks: CodeBlock[]
  hints: string[]
  quiz: QuizQuestion[]
  learning: string[]
  experiment: {
    fields: { id: string; label: string; type: 'text' | 'color' | 'range' | 'select'; value: string; min?: number; max?: number; options?: string[] }[]
  }
}

export type Level = { id: number; title: string; chapters: { id: number; title: string; topics: string[] }[] }

export const levels: Level[] = [
  { id: 1, title: 'Beginner', chapters: [
    { id: 1, title: 'My First Website', topics: ['Hello World', 'Interactive Welcome Page', 'Colourful Text', 'Designed Welcome Page', 'Hello Button', 'Change Welcome Text', 'Styled Introduction', 'Change Background Button', 'Dark/Light Mode', 'Interactive Welcome Website'] },
    { id: 2, title: 'Text, Images and Links', topics: ['Headings and Paragraphs', 'Text Formatting', 'Semantic Text', 'Images', 'Image Attributes', 'Relative Links', 'Navigation Links', 'Email and Phone Links', 'Accessible Links', 'Text and Media Page'] },
    { id: 3, title: 'Lists and Tables', topics: ['Ordered Lists', 'Unordered Lists', 'Nested Lists', 'Description Lists', 'Table Structure', 'Table Headers', 'Table Styling', 'Spanning Cells', 'Responsive Tables', 'Complete Schedule'] },
    { id: 4, title: 'Forms and User Input', topics: ['Text Inputs', 'Labels', 'Radio Buttons', 'Checkboxes', 'Dropdowns', 'Textareas', 'Form Buttons', 'Validation', 'Form Events', 'Complete Contact Form'] },
    { id: 5, title: 'CSS Box Model and Containers', topics: ['Content and Width', 'Padding', 'Margin', 'Borders', 'Border Radius', 'Box Sizing', 'Div Containers', 'Overflow', 'Spacing System', 'Complete Profile Card'] },
  ] },
  { id: 2, title: 'Intermediate', chapters: [
    { id: 6, title: 'Flexbox and Navigation', topics: ['Flex Container', 'Flex Direction', 'Justify Content', 'Align Items', 'Flex Wrap', 'Navigation Bar', 'Responsive Menu', 'Card Row', 'Flex Sizing', 'Flexible Layout'] },
    { id: 7, title: 'CSS Grid and Gallery', topics: ['Grid Container', 'Grid Columns', 'Grid Rows', 'Grid Gap', 'Grid Areas', 'Image Gallery', 'Featured Tile', 'Auto-fit Grid', 'Grid Alignment', 'Complete Gallery'] },
    { id: 8, title: 'Responsive Web Design', topics: ['Viewport', 'Media Queries', 'Fluid Width', 'Responsive Images', 'Mobile Navigation', 'Responsive Typography', 'Breakpoints', 'Mobile Grid', 'Container Queries', 'Responsive Portfolio'] },
    { id: 9, title: 'Animation and Effects', topics: ['Transition', 'Hover Effects', 'Keyframes', 'Transform', 'Loading Animation', 'Scroll Effects', 'Animation Timing', 'Reduced Motion', 'Effect Combination', 'Animated Landing Page'] },
    { id: 10, title: 'JavaScript Logic and Calculator', topics: ['Variables', 'Operators', 'Conditions', 'Functions', 'Loops', 'Arrays', 'Calculator Inputs', 'Calculator Output', 'Error Handling', 'Complete Calculator'] },
  ] },
  { id: 3, title: 'Advanced', chapters: [
    { id: 11, title: 'DOM and Dynamic Applications', topics: ['DOM Selection', 'Creating Elements', 'Text Updates', 'Attributes', 'Event Listeners', 'Todo List', 'List Filtering', 'Dynamic Forms', 'DOM Performance', 'Dynamic Dashboard'] },
    { id: 12, title: 'Interactive Games and Quiz', topics: ['Game State', 'Random Values', 'Score Logic', 'Timers', 'Keyboard Events', 'Quiz Model', 'Progress Tracking', 'High Scores', 'Game Feedback', 'Complete Game'] },
    { id: 13, title: 'API and Live Data', topics: ['API Basics', 'Fetch Requests', 'JSON', 'Loading State', 'Error State', 'Search API', 'Dynamic Results', 'Request Headers', 'Async Await', 'Live Dashboard'] },
    { id: 14, title: 'Local Storage and Shopping Cart', topics: ['Storage Basics', 'Save State', 'Read State', 'Remove Items', 'Cart Products', 'Cart Totals', 'Quantity Controls', 'Persistence', 'Checkout State', 'Complete Shopping Cart'] },
    { id: 15, title: 'Professional Web Application', topics: ['Project Structure', 'Reusable Components', 'Routing', 'Authentication UI', 'State Management', 'Validation', 'Accessibility', 'Build and Deploy', 'Offline Support', 'Professional Portfolio App'] },
  ] },
]

const esc = (value: string) => value.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!))

function wrapSource(title: string, body: string, css = '', js = '') {
  return `<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>${title}</title>\n  <style>\n    * { box-sizing: border-box; }\n    body { margin: 0; min-height: 100vh; font-family: system-ui, sans-serif; ${css.includes('body') ? '' : 'padding: 24px;'} }\n${css}\n  </style>\n</head>\n<body>\n${body}\n<script>\n${js}\n</script>\n</body>\n</html>`
}

const chapterOne: WebTask[] = [
  {
    title: 'Hello World', instructions: 'Create a complete HTML document and display “Hello World”.',
    body: '<h1>Hello World</h1>', css: 'body { display:grid; place-items:center; background:#eff6ff; color:#1d4ed8; }',
  },
  {
    title: 'Interactive Welcome Page', instructions: 'Add a welcome heading, paragraph, CSS style and a JavaScript alert.',
    body: '<main><h1>Welcome</h1><p>Welcome to Web Development.</p><button id="welcomeBtn">Welcome</button></main>', css: 'body { background:#eff6ff; color:#172033; } main { max-width:520px; margin:auto; } button { padding:10px 16px; border:0; border-radius:8px; background:#2563eb; color:white; }',
    js: 'document.getElementById("welcomeBtn").addEventListener("click", () => alert("Welcome!"));',
  },
  {
    title: 'Colourful Text', instructions: 'Create colourful text and change its colour with JavaScript.',
    body: '<h1 id="title">Colourful Text</h1><button id="colourBtn">Change colour</button>', css: 'body { text-align:center; background:#f8fafc; } #title { color:#2563eb; } button { padding:10px; }',
    js: 'document.getElementById("colourBtn").addEventListener("click", () => { document.getElementById("title").style.color = "#e11d48"; });',
  },
  {
    title: 'Designed Welcome Page', instructions: 'Style a welcome page with a background, font and aligned content.',
    body: '<main><h1>Welcome!</h1><p>Learn HTML, CSS and JavaScript.</p></main>', css: 'body { min-height:100vh; display:grid; place-items:center; text-align:center; background:linear-gradient(135deg,#dbeafe,#ede9fe); font-family:Georgia,serif; }',
  },
  {
    title: 'Hello Button', instructions: 'Create a button that shows an alert when it is clicked.',
    body: '<button id="helloBtn">Say Hello</button>', css: 'body { display:grid; place-items:center; } button { padding:12px 18px; border:0; border-radius:8px; background:#2563eb; color:white; }',
    js: 'document.getElementById("helloBtn").addEventListener("click", () => alert("Hello!"));',
  },
  {
    title: 'Change Welcome Text', instructions: 'Use textContent to change welcome text dynamically.',
    body: '<h1 id="welcome">Welcome!</h1><button id="changeBtn">Change text</button>', css: 'body { text-align:center; } button { padding:10px; }',
    js: 'document.getElementById("changeBtn").addEventListener("click", () => { document.getElementById("welcome").textContent = "Welcome, Student!"; });',
  },
  {
    title: 'Styled Introduction', instructions: 'Build a div introduction with class styling, padding, border and radius.',
    body: '<div class="intro"><h2>My Introduction</h2><p>I am learning web development.</p></div>', css: '.intro { max-width:420px; margin:40px auto; padding:24px; border:3px solid #2563eb; border-radius:16px; background:#eff6ff; }',
  },
  {
    title: 'Change Background Button', instructions: 'Change the page background using JavaScript style.',
    body: '<button id="bgBtn">Change background</button>', css: 'body { display:grid; place-items:center; background:#ffffff; } button { padding:12px; }',
    js: 'document.getElementById("bgBtn").addEventListener("click", () => { document.body.style.background = "#fef3c7"; });',
  },
  {
    title: 'Dark/Light Mode', instructions: 'Toggle a dark CSS class using classList.toggle().',
    body: '<main><h1>Theme Preview</h1><button id="themeBtn">Toggle theme</button></main>', css: 'body { background:#fff; color:#172033; transition:.3s; } body.dark { background:#172033; color:#fff; } button { padding:10px; }',
    js: 'document.getElementById("themeBtn").addEventListener("click", () => document.body.classList.toggle("dark"));',
  },
  {
    title: 'Interactive Welcome Website', instructions: 'Read a name from input and show a personalized greeting.',
    body: '<main><h1 id="greeting">Welcome!</h1><input id="name" placeholder="Enter your name"><button id="greetBtn">Greet me</button></main>', css: 'body { display:grid; place-items:center; background:#eff6ff; } main { display:grid; gap:12px; text-align:center; } input,button { padding:10px; }',
    js: 'document.getElementById("greetBtn").addEventListener("click", () => { const name = document.getElementById("name").value.trim(); document.getElementById("greeting").textContent = name ? `Welcome, ${name}!` : "Welcome!"; });',
  },
] as any

function makeBlocks(index: number, title: string, body: string, css: string, js: string): CodeBlock[] {
  const blocks: CodeBlock[] = []
  let order = 0
  blocks.push({ id: `c1-${index}-html1`, kind: 'html', label: '<body> element', source: '<body>\n', order: order++ })
  blocks.push({ id: `c1-${index}-html2`, kind: 'html', label: 'Website content', source: `${body}\n`, order: order++ })
  blocks.push({ id: `c1-${index}-html3`, kind: 'html', label: '</body> element', source: '</body>\n', order: order++ })
  if (css.trim()) {
    blocks.push({ id: `c1-${index}-css1`, kind: 'css', label: 'CSS styles', source: `<style>\n${css}\n</style>\n`, order: order++ })
  }
  if (js.trim()) {
    blocks.push({ id: `c1-${index}-js1`, kind: 'js', label: 'JavaScript event', source: `<script>\n${js}\n</script>\n`, order: order++ })
  }
  return blocks
}

function quizFor(title: string, index: number): QuizQuestion[] {
  return [
    { question: `What is the main goal of “${title}”?`, options: ['Build the requested website behaviour', 'Install an operating system', 'Compile C code', 'Configure a server'], answer: 0, explanation: 'This task focuses on practical HTML, CSS or JavaScript.' },
    { question: 'Which technology controls structure?', options: ['HTML', 'CSS', 'JavaScript', 'SQL'], answer: 0, explanation: 'HTML provides the page structure.' },
    { question: 'Which technology controls visual design?', options: ['CSS', 'HTML', 'JavaScript', 'JSON'], answer: 0, explanation: 'CSS controls layout, colour and typography.' },
    { question: 'Which technology controls interaction?', options: ['JavaScript', 'HTML', 'CSS', 'Markdown'], answer: 0, explanation: 'JavaScript creates dynamic behaviour and events.' },
    { question: 'Where should a live result be tested?', options: ['A sandboxed browser preview', 'A plain text file only', 'Inside the terminal prompt', 'Outside the application'], answer: 0, explanation: 'A browser preview renders the real HTML, CSS and JavaScript.' },
  ]
}

const chapterTitles: Record<number, string> = {}
levels.forEach(level => level.chapters.forEach(levelChapter => {
  chapterTitles[levelChapter.id] = levelChapter.title
}))

export const webTasks: WebTask[] = []

levels.forEach(level => level.chapters.forEach(chapter => {
  chapter.topics.forEach((title, topicIndex) => {
    const index = topicIndex
    if (chapter.id === 1) {
      const spec = chapterOne[index]
      const js = spec.js || ''
      const source = wrapSource(spec.title, spec.body, spec.css, js)
      const blocks = makeBlocks(index + 1, spec.title, spec.body, spec.css, js)
      webTasks.push({
        id: `1-1-${index + 1}`, levelId: 1, chapterId: 1, chapterTitle: chapter.title, taskNo: index + 1,
        title: spec.title, instructions: spec.instructions, source, blocks, hints: [
          'Hindi: sabse pehle HTML structure add karein. English: Start with the required HTML content.',
          'Hindi: required CSS ko style area mein add karein. English: Add CSS after the HTML structure.',
          'Hindi: JavaScript interaction ko script area mein add karein. English: Add the JavaScript behaviour last.',
        ],
        explanations: source.split('\n').map((line, i) => i === 0 ? 'HTML5 document ka declaration browser ko batata hai ki modern HTML use ho raha hai.' : line.trim() ? `यह line ${esc(title)} example ka required code banati hai / This line contributes to the ${title} example.` : 'Blank line code ko readable rakhti hai / This blank line keeps the code readable.'),
        quiz: quizFor(spec.title, index), learning: ['HTML structure', 'CSS presentation', 'JavaScript interaction'],
        experiment: { fields: [
          { id: 'heading', label: 'Heading text', type: 'text', value: spec.title },
          { id: 'color', label: 'Text colour', type: 'color', value: '#2563eb' },
          { id: 'padding', label: 'Padding', type: 'range', value: '16', min: 4, max: 48 },
        ] },
      })
      return
    }

    const taskNo = topicIndex + 1
    const body = `<main class="demo"><h1>${title}</h1><p>Interactive ${title} practice.</p><button id="demoButton">Try it</button></main>`
    const css = `body { background:#eff6ff; color:#172033; }\n.demo { max-width:560px; margin:40px auto; padding:24px; border:1px solid #93c5fd; border-radius:16px; background:white; }\nbutton { padding:10px 16px; border:0; border-radius:8px; background:#2563eb; color:white; }`
    const js = `document.getElementById("demoButton").addEventListener("click", () => alert("${title} works!"));`
    const source = wrapSource(title, body, css, js)
    const blocks: CodeBlock[] = [
      { id: `${chapter.id}-${taskNo}-html`, kind: 'html', label: 'Lesson content', source: `${body}\n`, order: 0 },
      { id: `${chapter.id}-${taskNo}-css`, kind: 'css', label: 'Page styles', source: `<style>\n${css}\n</style>\n`, order: 1 },
      { id: `${chapter.id}-${taskNo}-js`, kind: 'js', label: 'Button interaction', source: `<script>\n${js}\n</script>\n`, order: 2 },
    ]
    webTasks.push({
      id: `${level.id}-${chapter.id}-${taskNo}`, levelId: level.id, chapterId: chapter.id, chapterTitle: chapter.title,
      taskNo, title, instructions: `Complete a working example of ${title}.`,
      source, blocks, hints: [
        `Hindi: ${title} ke liye HTML content add karein. English: Add the HTML content for ${title}.`,
        'Hindi: visible result ko CSS se style karein. English: Style the visible result with CSS.',
        'Hindi: button behaviour ke liye JavaScript add karein. English: Add JavaScript for the button behaviour.',
      ],
      explanations: source.split('\n').map((line, i) => i === 0 ? 'HTML document ka type declaration. / The HTML5 document type declaration.' : line.trim() ? `यह line ${title} concept ko implement karti hai. / This line implements part of ${title}.` : 'Code readability ke liye blank line. / A blank line for code readability.'),
      quiz: quizFor(title, topicIndex), learning: ['HTML structure', 'CSS styling', 'JavaScript interaction'],
      experiment: { fields: [
        { id: 'heading', label: 'Heading text', type: 'text', value: title },
        { id: 'color', label: 'Accent colour', type: 'color', value: '#2563eb' },
        { id: 'width', label: 'Card width', type: 'range', value: '560', min: 280, max: 720 },
      ] },
    })
  })
}))
