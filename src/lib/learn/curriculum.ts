export type LearnerLevel = "beginner" | "intermediate" | "job_ready";

export type ChallengeType = "mcq" | "fill_blank" | "code_challenge";

export interface LessonChallenge {
  id: string;
  type: ChallengeType;
  prompt: string;
  codeSnippet?: string;
  options?: string[];
  correctAnswer: string;
  starterCode?: string;
  expectedOutput?: string;
  validationHint?: string;
  testKeywords?: string[];
  explanation: string;
  conceptTag: string;
}

export interface Lesson {
  id: string;
  unitId: string;
  order: number;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  xpReward: number;
  beginnerAnalogy: string;
  keyTakeaways: string[];
  codeExample: {
    title: string;
    language: string;
    code: string;
    caption: string;
  };
  challenges: LessonChallenge[];
}

export interface LearningUnit {
  id: string;
  number: number;
  title: string;
  description: string;
  accentColor: string;
  badgeBg: string;
  recommendedRole: "FRONTEND" | "BACKEND" | "FULLSTACK" | "SYSTEM_DESIGN" | "BEHAVIORAL";
  lessons: Lesson[];
}

export const FULLSTACK_CURRICULUM: LearningUnit[] = [
  {
    id: "unit-1",
    number: 1,
    title: "Web Foundations & HTML/CSS",
    description: "Start from zero: learn how browsers talk to servers, structure pages with HTML, and align layouts with CSS Flexbox.",
    accentColor: "#7561c5",
    badgeBg: "#ede9fe",
    recommendedRole: "FRONTEND",
    lessons: [
      {
        id: "u1-how-web-works",
        unitId: "unit-1",
        order: 1,
        title: "How the Web Works",
        subtitle: "Clients, servers, URLs, and HTTP requests explained simply",
        estimatedMinutes: 4,
        xpReward: 25,
        beginnerAnalogy:
          "Think of a website like ordering food at a café: your browser is the customer placing an order (HTTP Request), the server is the kitchen preparing the meal, and the webpage sent back is your plate (HTTP Response).",
        keyTakeaways: [
          "Your browser (Client) sends an HTTP request to a remote computer (Server).",
          "GET asks for data (like loading a page); POST sends new data (like submitting a signup form).",
          "Status codes tell you what happened: 200 means OK, 404 means Not Found, 500 means Server Error.",
        ],
        codeExample: {
          title: "What a browser sees behind the scenes",
          language: "http",
          code: `GET /api/jobs HTTP/1.1\nHost: api.interviewpulse.dev\n\n--- Server Replies ---\nHTTP/1.1 200 OK\nContent-Type: application/json\n{ "role": "Junior Full-Stack Developer" }`,
          caption: "Every website click triggers a clean request and response cycle.",
        },
        challenges: [
          {
            id: "u1-l1-c1",
            type: "mcq",
            prompt: "When your browser loads a page without submitting a form, which HTTP method does it usually send?",
            options: ["GET", "POST", "DELETE", "PATCH"],
            correctAnswer: "GET",
            explanation: "GET requests retrieve data (like HTML pages or JSON feeds) without changing data on the server.",
            conceptTag: "HTTP Methods (GET vs POST)",
          },
          {
            id: "u1-l1-c2",
            type: "mcq",
            prompt: "A server replies with status code 404. What does this mean for your app?",
            options: [
              "Everything worked perfectly",
              "The requested page or resource could not be found",
              "The user entered the wrong password",
              "The database crashed",
            ],
            correctAnswer: "The requested page or resource could not be found",
            explanation: "404 Not Found means the URL path does not match any file or route on the server.",
            conceptTag: "HTTP Status Codes",
          },
          {
            id: "u1-l1-c3",
            type: "fill_blank",
            prompt: "Complete the missing HTTP status code that means a request succeeded normally:",
            codeSnippet: `if (response.status === ___) {\n  console.log("Page loaded!");\n}`,
            options: ["200", "404", "500", "301"],
            correctAnswer: "200",
            explanation: "200 OK is the standard HTTP success code.",
            conceptTag: "HTTP Status Codes",
          },
        ],
      },
      {
        id: "u1-semantic-html",
        unitId: "unit-1",
        order: 2,
        title: "HTML Building Blocks",
        subtitle: "Semantic tags, links, buttons, and accessible structure",
        estimatedMinutes: 5,
        xpReward: 30,
        beginnerAnalogy:
          "HTML is the skeleton of a house. Instead of building every room out of plain wooden crates (<div>), semantic tags like <header>, <main>, and <button> tell browsers and screen readers exactly what each part does.",
        keyTakeaways: [
          "Use <button> for clickable actions and <a href='...'> for navigating to a link.",
          "Always add alt text on <img> tags so screen readers and slow connections still describe the image.",
          "Semantic tags (<header>, <nav>, <main>, <footer>) improve accessibility and SEO.",
        ],
        codeExample: {
          title: "Clean Semantic Profile Card",
          language: "html",
          code: `<article>\n  <h2>Maya Lin</h2>\n  <p>Full-Stack Developer</p>\n  <button type="button">View Portfolio</button>\n</article>`,
          caption: "Clear, meaningful HTML tags work well for users and interviews alike.",
        },
        challenges: [
          {
            id: "u1-l2-c1",
            type: "mcq",
            prompt: "Which HTML element should you use to trigger an interactive action like 'Submit Quiz'?",
            options: ["<button>", "<div>", "<span>", "<p>"],
            correctAnswer: "<button>",
            explanation: "<button> supports keyboard Enter/Space focus and screen readers automatically—never use a plain <div> for buttons.",
            conceptTag: "Semantic HTML & Accessibility",
          },
          {
            id: "u1-l2-c2",
            type: "code_challenge",
            prompt: "Write an accessible HTML <a> link pointing to '/learn' with the text 'Start Learning'.",
            starterCode: `<!-- Create a link to /learn -->\n`,
            expectedOutput: `<a href="/learn">Start Learning</a>`,
            correctAnswer: `<a href="/learn">Start Learning</a>`,
            testKeywords: ["<a", "href=", "/learn", "Start Learning", "</a>"],
            validationHint: "Include <a href=\"/learn\">Start Learning</a>",
            explanation: "Anchor tags use the href attribute to define the destination URL.",
            conceptTag: "HTML Links & Attributes",
          },
        ],
      },
      {
        id: "u1-css-flexbox",
        unitId: "unit-1",
        order: 3,
        title: "CSS Box Model & Flexbox",
        subtitle: "Spacing with margin/padding and centering items cleanly",
        estimatedMinutes: 5,
        xpReward: 30,
        beginnerAnalogy:
          "Every HTML box is like a framed painting: Padding is the soft mat inside the frame, Border is the wooden frame itself, and Margin is the empty wall space separating it from the next painting.",
        keyTakeaways: [
          "Padding adds space INSIDE a box's border; Margin adds space OUTSIDE the border.",
          "display: flex lets you arrange items side by side in a row or column effortlessly.",
          "justify-content aligns along the main axis; align-items aligns along the cross axis.",
        ],
        codeExample: {
          title: "Centering a Card with Flexbox",
          language: "css",
          code: `.navbar {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  padding: 16px 24px;\n}`,
          caption: "Just 4 lines of Flexbox build almost any modern SaaS navigation bar.",
        },
        challenges: [
          {
            id: "u1-l3-c1",
            type: "mcq",
            prompt: "You want to add 16px of breathing room INSIDE a white card so text doesn't touch its border. Which property do you use?",
            options: ["padding: 16px;", "margin: 16px;", "gap: 16px;", "display: block;"],
            correctAnswer: "padding: 16px;",
            explanation: "Padding creates inner space between the content and the element's border.",
            conceptTag: "CSS Box Model",
          },
          {
            id: "u1-l3-c2",
            type: "fill_blank",
            prompt: "Complete the Flexbox rule to push two items to opposite ends of a row:",
            codeSnippet: `.header {\n  display: flex;\n  justify-content: ___;\n}`,
            options: ["space-between", "flex-wrap", "relative", "hidden"],
            correctAnswer: "space-between",
            explanation: "justify-content: space-between puts the first item at the start and the last item at the end.",
            conceptTag: "CSS Flexbox",
          },
        ],
      },
    ],
  },
  {
    id: "unit-2",
    number: 2,
    title: "JavaScript Essentials",
    description: "Make pages think and react: variables, functions, array transforms, and fetching live data from APIs.",
    accentColor: "#6352b8",
    badgeBg: "#e9e2ff",
    recommendedRole: "FRONTEND",
    lessons: [
      {
        id: "u2-js-variables",
        unitId: "unit-2",
        order: 1,
        title: "Variables, Types & Logic",
        subtitle: "Using const, let, strings, numbers, and if/else decisions",
        estimatedMinutes: 5,
        xpReward: 30,
        beginnerAnalogy:
          "Think of `const` like a labeled box sealed with tape (you keep the same reference), while `let` is a reusable storage bin whose contents can change as your app runs.",
        keyTakeaways: [
          "Default to `const` for values that won't be reassigned; use `let` only when you need to reassign.",
          "Always prefer strict equality (`===`) over loose equality (`==`) to avoid sneaky type bugs.",
          "Template literals use backticks (`` `Hello ${name}` ``) to embed variables cleanly.",
        ],
        codeExample: {
          title: "Clean JavaScript Conditionals",
          language: "javascript",
          code: `const passingScore = 70;\nlet userScore = 85;\n\nif (userScore >= passingScore) {\n  console.log(\`Passed with \${userScore}!\`);\n}`,
          caption: "Use const by default and === for comparisons.",
        },
        challenges: [
          {
            id: "u2-l1-c1",
            type: "mcq",
            prompt: "What does `5 === '5'` evaluate to in JavaScript?",
            options: ["false", "true", "undefined", "TypeError"],
            correctAnswer: "false",
            explanation: "Strict equality (===) checks both value AND type. A number (5) is not the same type as a string ('5').",
            conceptTag: "Strict Equality (===)",
          },
          {
            id: "u2-l1-c2",
            type: "code_challenge",
            prompt: "Write a JavaScript function `isEligible(score)` that returns true if score >= 60, otherwise false.",
            starterCode: `function isEligible(score) {\n  // return true if score is 60 or more\n}`,
            expectedOutput: "isEligible(75) === true && isEligible(40) === false",
            correctAnswer: "function isEligible(score) {\n  return score >= 60;\n}",
            validationHint: "Use: return score >= 60;",
            explanation: "Returning the boolean comparison `score >= 60` is clean, concise, and bug-free.",
            conceptTag: "JS Functions & Booleans",
          },
        ],
      },
      {
        id: "u2-js-functions",
        unitId: "unit-2",
        order: 2,
        title: "Functions & Arrow Syntax",
        subtitle: "Reusable logic blocks, parameters, and return values",
        estimatedMinutes: 5,
        xpReward: 30,
        beginnerAnalogy:
          "A function is a coffee machine: you put ingredients in (parameters), it runs a repeatable recipe inside, and hands you back a fresh cup (`return` value).",
        keyTakeaways: [
          "Without a `return` statement, a function gives back `undefined`.",
          "Arrow functions (`const add = (a, b) => a + b`) are concise and heavily used in React.",
          "Keep each function focused on one clear job so it's easy to test in interviews.",
        ],
        codeExample: {
          title: "Regular vs Arrow Function",
          language: "javascript",
          code: `const formatXp = (xp) => \`+\${xp} XP Earned\`;\nconsole.log(formatXp(30)); // "+30 XP Earned"`,
          caption: "Single-line arrow functions return their expression automatically.",
        },
        challenges: [
          {
            id: "u2-l2-c1",
            type: "mcq",
            prompt: "What will `const double = (n) => { n * 2 }; double(5);` return?",
            options: ["undefined", "10", "5", "NaN"],
            correctAnswer: "undefined",
            explanation: "Because curly braces `{ }` were used without the `return` keyword, the function returns undefined.",
            conceptTag: "Arrow Function Return",
          },
          {
            id: "u2-l2-c2",
            type: "code_challenge",
            prompt: "Create an arrow function `double(n)` that returns `n * 2`.",
            starterCode: `const double = (n) => `,
            expectedOutput: "double(6) === 12 && double(0) === 0",
            correctAnswer: "const double = (n) => n * 2;",
            validationHint: "Complete it with `n * 2;`",
            explanation: "Omitting curly braces lets an arrow function implicitly return `n * 2`.",
            conceptTag: "Arrow Functions",
          },
        ],
      },
      {
        id: "u2-js-arrays-async",
        unitId: "unit-2",
        order: 3,
        title: "Arrays & Async/Await",
        subtitle: "Transforming lists with .map()/.filter() and fetching APIs",
        estimatedMinutes: 6,
        xpReward: 35,
        beginnerAnalogy:
          "`.map()` is like painting every car on an assembly line the same new color, while `.filter()` is a bouncer checking IDs and only letting matching items stay in the list.",
        keyTakeaways: [
          "`.map()` transforms every item into a new array of the same length.",
          "`.filter()` keeps only items that pass a condition (`true`).",
          "`async / await` lets you pause cleanly for network `fetch()` calls without freezing the browser.",
        ],
        codeExample: {
          title: "Filtering & Fetching Data Cleanly",
          language: "javascript",
          code: `const scores = [45, 82, 91];\nconst passing = scores.filter((s) => s >= 70); // [82, 91]\n\nasync function loadUser() {\n  const res = await fetch("/api/user");\n  return await res.json();\n}`,
          caption: "You will use .map(), .filter(), and async/await in almost every React/Node interview.",
        },
        challenges: [
          {
            id: "u2-l3-c1",
            type: "mcq",
            prompt: "Which array method keeps only the elements that satisfy a condition without mutating the original array?",
            options: [".filter()", ".push()", ".pop()", ".splice()"],
            correctAnswer: ".filter()",
            explanation: ".filter() returns a brand-new array containing only items where your callback returned true.",
            conceptTag: "Array Methods (.filter)",
          },
          {
            id: "u2-l3-c2",
            type: "code_challenge",
            prompt: "Write a function `getPassing(nums)` that returns only numbers >= 50 using `.filter()`.",
            starterCode: `function getPassing(nums) {\n  // filter nums >= 50\n}`,
            expectedOutput: "JSON.stringify(getPassing([20, 50, 85])) === '[50,85]'",
            correctAnswer: "function getPassing(nums) {\n  return nums.filter((n) => n >= 50);\n}",
            validationHint: "return nums.filter((n) => n >= 50);",
            explanation: "nums.filter((n) => n >= 50) returns a new array of passing scores.",
            conceptTag: "Array.prototype.filter",
          },
        ],
      },
    ],
  },
  {
    id: "unit-3",
    number: 3,
    title: "React & Next.js",
    description: "Build real interactive UIs: reusable components, React state, server/client routing, and form submissions.",
    accentColor: "#5c49b2",
    badgeBg: "#ede9fe",
    recommendedRole: "FRONTEND",
    lessons: [
      {
        id: "u3-react-components",
        unitId: "unit-3",
        order: 1,
        title: "Components, JSX & Props",
        subtitle: "Reusable UI Lego blocks and passing data downward",
        estimatedMinutes: 5,
        xpReward: 35,
        beginnerAnalogy:
          "A React Component is like a custom waffle stamp, and Props are the toppings you pass in—same clean structure, different text or badge each time you render it.",
        keyTakeaways: [
          "Component names MUST start with a Capital Letter (`<JobCard />`).",
          "Props are read-only inputs passed from a parent component to a child.",
          "When rendering lists with `.map()`, always give each element a unique `key` prop.",
        ],
        codeExample: {
          title: "Reusable Skill Badge Component",
          language: "tsx",
          code: `function SkillBadge({ name }: { name: string }) {\n  return <span className="badge">{name}</span>;\n}\n\n// Usage: <SkillBadge name="TypeScript" />`,
          caption: "Props make components flexible and clean.",
        },
        challenges: [
          {
            id: "u3-l1-c1",
            type: "mcq",
            prompt: "Why does React ask for a unique `key` prop when rendering a list with `.map()`?",
            options: [
              "To track which items changed, moved, or were removed efficiently",
              "To encrypt user data in the browser",
              "To automatically style items in CSS",
              "To convert JSX into SQL queries",
            ],
            correctAnswer: "To track which items changed, moved, or were removed efficiently",
            explanation: "Stable unique keys prevent React from unnecessarily recreating DOM nodes or mixing up component state.",
            conceptTag: "React Keys & Reconciliation",
          },
          {
            id: "u3-l1-c2",
            type: "fill_blank",
            prompt: "Pick the valid way to render a prop named `title` inside JSX:",
            codeSnippet: `function Header({ title }) {\n  return <h1>___</h1>;\n}`,
            options: ["{title}", "{{title}}", "$title", "[title]"],
            correctAnswer: "{title}",
            explanation: "Single curly braces `{ }` evaluate JavaScript expressions inside JSX.",
            conceptTag: "JSX Expressions",
          },
        ],
      },
      {
        id: "u3-react-state",
        unitId: "unit-3",
        order: 2,
        title: "State & Interactivity",
        subtitle: "useState, controlled inputs, and side effects with useEffect",
        estimatedMinutes: 6,
        xpReward: 40,
        beginnerAnalogy:
          "If Props are parameters handed to a component, `useState` is the component's own short-term memory—whenever it updates, React automatically re-paints the screen to match.",
        keyTakeaways: [
          "Never mutate state directly (`count = count + 1`); always call the setter (`setCount(count + 1)`).",
          "`useEffect` runs side effects (like loading data or setting up timers) after render.",
          "Always render friendly loading, empty, and error states for async data.",
        ],
        codeExample: {
          title: "Controlled Search Input",
          language: "tsx",
          code: `const [query, setQuery] = useState("");\n\nreturn (\n  <input value={query} onChange={(e) => setQuery(e.target.value)} />\n);`,
          caption: "React state drives the input value in real time.",
        },
        challenges: [
          {
            id: "u3-l2-c1",
            type: "mcq",
            prompt: "Which hook lets a React component remember and update interactive UI data like a counter or form input?",
            options: ["useState", "useMemo", "useRef", "useId"],
            correctAnswer: "useState",
            explanation: "useState returns `[value, setValue]` and triggers a UI re-render whenever `setValue` is called.",
            conceptTag: "React useState Hook",
          },
          {
            id: "u3-l2-c2",
            type: "fill_blank",
            prompt: "Which dependency array tells `useEffect` to run ONLY once when the component first mounts?",
            codeSnippet: `useEffect(() => {\n  loadProfile();\n}, ___);`,
            options: ["[]", "[loadProfile]", "null", "{}"],
            correctAnswer: "[]",
            explanation: "An empty dependency array `[]` runs the effect once on mount and cleans up on unmount.",
            conceptTag: "React useEffect Dependencies",
          },
        ],
      },
      {
        id: "u3-nextjs-fullstack",
        unitId: "unit-3",
        order: 3,
        title: "Next.js Routing & APIs",
        subtitle: "App Router pages, Server vs Client components, and Route Handlers",
        estimatedMinutes: 6,
        xpReward: 40,
        beginnerAnalogy:
          "Server Components run safely in the kitchen (keeping secret API keys hidden and shipping lighter pages), while Client Components (`\"use client\"`) sit at the table handling clicks and animations.",
        keyTakeaways: [
          "Files named `page.tsx` inside `src/app/` automatically become URL routes.",
          "Add `\"use client\"` at the top ONLY when a component needs hooks (`useState`, `useEffect`) or clicks.",
          "`route.ts` files inside `src/app/api/` create secure backend endpoints.",
        ],
        codeExample: {
          title: "Next.js API Route Handler",
          language: "typescript",
          code: `// src/app/api/health/route.ts\nimport { NextResponse } from "next/server";\n\nexport async function GET() {\n  return NextResponse.json({ status: "ok" });\n}`,
          caption: "Full-stack APIs live right alongside your UI routes.",
        },
        challenges: [
          {
            id: "u3-l3-c1",
            type: "mcq",
            prompt: "When MUST you add `\"use client\"` at the top of a Next.js App Router file?",
            options: [
              "When the component uses `useState`, `useEffect`, or browser `onClick` handlers",
              "Whenever you want to return HTML",
              "Inside `src/app/api/route.ts` backend handlers",
              "On every single file in Next.js",
            ],
            correctAnswer: "When the component uses `useState`, `useEffect`, or browser `onClick` handlers",
            explanation: "Components in App Router are Server Components by default; interactive hooks require `\"use client\"`.",
            conceptTag: "Next.js Server vs Client Components",
          },
        ],
      },
    ],
  },
  {
    id: "unit-4",
    number: 4,
    title: "Backend, APIs & SQL Databases",
    description: "Store real user data safely, design REST endpoints, query PostgreSQL with SQL, and protect routes with auth.",
    accentColor: "#4f46e5",
    badgeBg: "#e0e7ff",
    recommendedRole: "BACKEND",
    lessons: [
      {
        id: "u4-rest-apis",
        unitId: "unit-4",
        order: 1,
        title: "REST APIs & JSON Contracts",
        subtitle: "Designing predictable endpoints, validating inputs, and error codes",
        estimatedMinutes: 5,
        xpReward: 35,
        beginnerAnalogy:
          "A REST API is a menu with clear rules: nouns for URLs (`/api/interviews`), HTTP verbs for actions (`GET`, `POST`, `DELETE`), and clear status codes when inputs are missing (`400 Bad Request`).",
        keyTakeaways: [
          "Validate incoming request bodies on the server—never trust client input blindly.",
          "Return `400` for bad user input, `401` for not logged in, and `500` for unexpected crashes.",
          "Keep API secret keys (`OPENAI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) strictly on the server.",
        ],
        codeExample: {
          title: "Safe Server Validation",
          language: "typescript",
          code: `if (!body.email) {\n  return NextResponse.json({ error: "Email required" }, { status: 400 });\n}`,
          caption: "Always return clear error messages instead of silent failures.",
        },
        challenges: [
          {
            id: "u4-l1-c1",
            type: "mcq",
            prompt: "A user submits an empty form to `POST /api/questions`. What HTTP status code should your backend return?",
            options: ["400 Bad Request", "200 OK", "404 Not Found", "302 Redirect"],
            correctAnswer: "400 Bad Request",
            explanation: "400 Bad Request signals that the client sent invalid or incomplete data.",
            conceptTag: "REST Error Handling",
          },
        ],
      },
      {
        id: "u4-sql-basics",
        unitId: "unit-4",
        order: 2,
        title: "PostgreSQL & SQL Queries",
        subtitle: "SELECT, WHERE, ORDER BY, and connecting tables with JOIN",
        estimatedMinutes: 6,
        xpReward: 40,
        beginnerAnalogy:
          "A SQL database is a collection of super-reliable spreadsheets where every row has a unique Primary Key ID, and Foreign Keys link related sheets together cleanly.",
        keyTakeaways: [
          "Use `SELECT ... FROM ... WHERE ...` to fetch filtered rows.",
          "Indexes speed up lookups (`WHERE email = ...`) dramatically at scale.",
          "JOIN combines rows from two tables (e.g., matching `interviews.user_id` to `users.id`).",
        ],
        codeExample: {
          title: "Fetching Top Completed Interviews",
          language: "sql",
          code: `SELECT id, role, overall_score\nFROM interview_sessions\nWHERE overall_score >= 80\nORDER BY overall_score DESC\nLIMIT 10;`,
          caption: "Readable SQL powers dashboards and leaderboards.",
        },
        challenges: [
          {
            id: "u4-l2-c1",
            type: "code_challenge",
            prompt: "Write a SQL query to select `prompt` and `role` from `question_bank` where `difficulty` equals `'MID'`.",
            starterCode: `SELECT prompt, role\nFROM question_bank\n`,
            expectedOutput: `SELECT prompt, role FROM question_bank WHERE difficulty = 'MID'`,
            correctAnswer: `SELECT prompt, role\nFROM question_bank\nWHERE difficulty = 'MID';`,
            testKeywords: ["SELECT", "prompt", "role", "FROM", "question_bank", "WHERE", "difficulty", "MID"],
            validationHint: "Add: WHERE difficulty = 'MID';",
            explanation: "The WHERE clause filters rows matching a condition.",
            conceptTag: "SQL SELECT & WHERE",
          },
        ],
      },
      {
        id: "u4-auth-security",
        unitId: "unit-4",
        order: 3,
        title: "Authentication & Security Basics",
        subtitle: "Password hashing, sessions, Row-Level Security, and env secrets",
        estimatedMinutes: 5,
        xpReward: 40,
        beginnerAnalogy:
          "Never store plain passwords in a database! Hashing turns a password into a one-way fingerprint, so even if someone steals the table, they can't reverse it back to your password.",
        keyTakeaways: [
          "Never commit `.env` or secret API keys to GitHub.",
          "Hash passwords with bcrypt or Argon2—never store plain text.",
          "In Supabase, Row-Level Security (RLS) ensures User A can only edit User A's own rows.",
        ],
        codeExample: {
          title: "Environment Secrets Best Practice",
          language: "bash",
          code: `# .env.local (ignored by Git)\nSUPABASE_SERVICE_ROLE_KEY="keep-on-server-only"\nNEXT_PUBLIC_SUPABASE_URL="https://project.supabase.co"`,
          caption: "Only variables prefixed with NEXT_PUBLIC_ are exposed to browser JS.",
        },
        challenges: [
          {
            id: "u4-l3-c1",
            type: "mcq",
            prompt: "In Next.js, what happens if you name a secret database key `NEXT_PUBLIC_SECRET_KEY`?",
            options: [
              "It gets bundled into browser JavaScript so anyone can inspect it",
              "Next.js automatically encrypts it on Vercel",
              "It only runs inside PostgreSQL",
              "It cannot be read anywhere",
            ],
            correctAnswer: "It gets bundled into browser JavaScript so anyone can inspect it",
            explanation: "Never use the `NEXT_PUBLIC_` prefix for private secrets, admin tokens, or OpenAI/Groq keys.",
            conceptTag: "Next.js Security & Env Vars",
          },
        ],
      },
    ],
  },
  {
    id: "unit-5",
    number: 5,
    title: "Placement & Interview Mastery",
    description: "Pull everything together: Git workflows, debugging, caching basics, and structuring winning STAR answers.",
    accentColor: "#2e9e6b",
    badgeBg: "#e8f8f0",
    recommendedRole: "BEHAVIORAL",
    lessons: [
      {
        id: "u5-git-debugging",
        unitId: "unit-5",
        order: 1,
        title: "Git & Calm Debugging",
        subtitle: "Branching, clean commits, and how seniors isolate bugs",
        estimatedMinutes: 5,
        xpReward: 35,
        beginnerAnalogy:
          "Git commits are video game save checkpoints. Before trying a big refactor, save a clean commit on a branch so you can always inspect diffs or revert without panic.",
        keyTakeaways: [
          "Follow the debugging loop: Reproduce reliably → Check console/network error → Isolate smallest cause → Fix & re-test.",
          "Write descriptive commit messages (`fix: handle empty search state`) instead of `wip`.",
          "Inspect the Network tab in DevTools to see whether a bug is in the frontend or the API response.",
        ],
        codeExample: {
          title: "Everyday Placement Git Flow",
          language: "bash",
          code: `git checkout -b feat/login-validation\ngit add .\ngit commit -m "feat: validate email before signup"\ngit push origin feat/login-validation`,
          caption: "Clean branching shows professional team habits immediately.",
        },
        challenges: [
          {
            id: "u5-l1-c1",
            type: "mcq",
            prompt: "Your React form submits, nothing happens on screen, and you want to see if the API returned a 400 or 500 error. Where do you look first?",
            options: [
              "Browser DevTools → Network tab",
              "CSS Stylesheet panel",
              "package-lock.json",
              "BIOS settings",
            ],
            correctAnswer: "Browser DevTools → Network tab",
            explanation: "The Network tab reveals the exact HTTP status code, request payload, and server error message.",
            conceptTag: "Frontend/API Debugging",
          },
        ],
      },
      {
        id: "u5-system-thinking",
        unitId: "unit-5",
        order: 2,
        title: "Caching & Scaling Basics",
        subtitle: "Why Redis caching, pagination, and rate limiting matter",
        estimatedMinutes: 5,
        xpReward: 40,
        beginnerAnalogy:
          "Caching is keeping your most-used textbook open on your desk instead of walking across campus to the library every time you need a formula.",
        keyTakeaways: [
          "Never return 100,000 database rows at once—always paginate (`LIMIT` / `OFFSET` or cursor).",
          "In-memory caches like Redis serve hot reads in ~1ms instead of hitting SQL every time.",
          "Rate limiting protects login & AI endpoints from spam and accidental bill spikes.",
        ],
        codeExample: {
          title: "Cache-Aside Pattern",
          language: "typescript",
          code: `const cached = await redis.get("leaderboard");\nif (cached) return JSON.parse(cached);\nconst fresh = await db.query("SELECT ... LIMIT 20");\nawait redis.set("leaderboard", JSON.stringify(fresh), { ex: 60 });`,
          caption: "Check fast memory first, fall back to SQL, then cache the result.",
        },
        challenges: [
          {
            id: "u5-l2-c1",
            type: "mcq",
            prompt: "Why do production APIs enforce pagination (e.g. `LIMIT 20`) on list endpoints?",
            options: [
              "To keep database queries, network payloads, and browser rendering fast as data grows",
              "Because SQL cannot store more than 20 rows",
              "To disable search filters",
              "To bypass authentication",
            ],
            correctAnswer: "To keep database queries, network payloads, and browser rendering fast as data grows",
            explanation: "Unbounded queries eventually cause memory spikes and slow timeouts in production.",
            conceptTag: "Pagination & Scalability",
          },
        ],
      },
      {
        id: "u5-star-behavioral",
        unitId: "unit-5",
        order: 3,
        title: "Winning STAR Stories",
        subtitle: "Turn class or personal projects into confident placement answers",
        estimatedMinutes: 5,
        xpReward: 45,
        beginnerAnalogy:
          "Hiring managers don't expect 10 years of experience from a fresher—they want a clear 90-second story showing how you spotted a problem, took ownership, and shipped a real fix.",
        keyTakeaways: [
          "STAR = Situation (15s) → Task (10s) → Action (45s, focus on what YOU built) → Result (20s, measurable outcome).",
          "Speak calmly around 130–150 words per minute and pause instead of saying 'um' or 'like'.",
          "Practice out loud using our Voice Mock Interviewer so your first real call feels familiar!",
        ],
        codeExample: {
          title: "90-Second Answer Blueprint",
          language: "text",
          code: `S: In our team project, API pages took 4 seconds to load.\nT: I took ownership of speeding up our dashboard before demo day.\nA: I profiled the Network tab, added SQL indexes, and cached stats.\nR: Load time dropped from 4s to 320ms, and we shipped on time.`,
          caption: "Short, specific, and outcome-driven.",
        },
        challenges: [
          {
            id: "u5-l3-c1",
            type: "mcq",
            prompt: "In a STAR behavioral answer, which section should take up the MOST time (~50%)?",
            options: [
              "Action — the specific engineering steps YOU took",
              "Situation — long background details about the whole company",
              "Apologizing for small bugs",
              "Repeating the interviewer's question",
            ],
            correctAnswer: "Action — the specific engineering steps YOU took",
            explanation: "Interviewers hire YOU—focus on your decisions, debugging steps, and trade-offs.",
            conceptTag: "STAR Behavioral Structure",
          },
        ],
      },
    ],
  },
];

export function getAllLessons(): Lesson[] {
  return FULLSTACK_CURRICULUM.flatMap((u) => u.lessons);
}

export function findLessonById(id: string): { unit: LearningUnit; lesson: Lesson } | null {
  for (const unit of FULLSTACK_CURRICULUM) {
    const lesson = unit.lessons.find((l) => l.id === id);
    if (lesson) return { unit, lesson };
  }
  return null;
}
