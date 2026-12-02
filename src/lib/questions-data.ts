import type { QuestionItem } from "./types";

export const DEFAULT_QUESTIONS: QuestionItem[] = [
  // FRONTEND
  {
    id: "fe-1",
    role: "FRONTEND",
    difficulty: "MID",
    category: "React Architecture & Performance",
    prompt: "How does React's virtual DOM reconciliation and fiber reconciler work under the hood? Explain how React 18/19 concurrent rendering and transitions improve perceived UX compared to synchronous re-rendering.",
    hints: ["Mention diffing algorithm (keys, component types)", "Explain time-slicing and interruptible render phases", "Compare startTransition with regular state updates"],
    expectedKeyPoints: [
      "Fiber tree node representation with alternate fibers and workInProgress",
      "Reconciliation heuristics (O(n) tree diffing using stable keys and element type comparison)",
      "Time-slicing yields control to main thread so browser won't drop frames during heavy renders",
      "startTransition marks non-urgent state updates, keeping inputs responsive"
    ],
    modelAnswer: "React's Virtual DOM represents the UI in memory as a tree of lightweight JavaScript objects. In Fiber (React 16+), each Fiber node is a unit of work that contains state, props, child, sibling, and return pointers. The reconciliation process runs in two phases: the interruptible 'Render' phase (computes diffs and prepares a workInProgress tree) and the synchronous 'Commit' phase (mutates the actual DOM). In React 18/19 concurrent features, time-slicing allows React to yield to the browser main thread between fibers. Using `startTransition`, non-urgent state updates (like filtering a large table) can be paused if a user types or clicks, preventing UI freezes."
  },
  {
    id: "fe-2",
    role: "FRONTEND",
    difficulty: "SENIOR",
    category: "Web Performance & Core Vitals",
    prompt: "A Next.js e-commerce app has poor Core Web Vitals: LCP is 4.2s, INP is 380ms, and CLS is 0.25. Walk me through how you would diagnose, profile, and systematically optimize each metric.",
    hints: ["Identify hero image loading strategy and SSR/streaming", "Break down long JavaScript tasks on the main thread", "Reserve layout dimensions for banners and ads"],
    expectedKeyPoints: [
      "LCP: Optimize hero asset with priority, modern formats (AVIF/WebP), CDN edge caching, and server-side streaming",
      "INP: Break long animation/state tasks into smaller chunks, debounce rapid event handlers, web workers for heavy data processing",
      "CLS: Explicit width/height aspect-ratios on images/skeletons, font-display: swap with fallback matching, avoid inserting dynamic banners above existing content"
    ],
    modelAnswer: "To fix LCP (4.2s), identify the largest element using Chrome DevTools Performance panel. If it's the hero image, set `priority` in `next/image`, preload the fetch, use AVIF format via edge CDN, and minimize server TTFB with edge streaming. For INP (380ms), inspect Long Tasks (>50ms) using the Performance Profiler. Offload client-side filtering to Web Workers or use `requestIdleCallback` / React's `useTransition`, and avoid expensive synchronous recalculations in click handlers. For CLS (0.25), enforce CSS aspect-ratio or explicit dimensions on all dynamic banners and skeletons, and match font metrics using `next/font` size-adjust to prevent layout shifts when custom fonts load."
  },
  {
    id: "fe-3",
    role: "FRONTEND",
    difficulty: "MID",
    category: "State Management & Server State",
    prompt: "When building a complex SaaS application, how do you decide between URL state, global client state (Zustand/Redux), and server state (TanStack Query/SWR/RSC)? Give a real-world scenario.",
    hints: ["URL state provides shareability and deep linking", "Server cache manages caching, invalidation, and deduplication", "Global state is for transient cross-component client state"],
    expectedKeyPoints: [
      "URL parameters (query strings) for search filters, active tabs, pagination (ensures sharable URLs)",
      "Server state libraries for network caching, optimistic mutations, refetching on focus, and stale-while-revalidate",
      "Zustand or Redux for transient UI states like open sidebars, audio playback, multi-step unsaved form state",
      "Avoiding duplicating server data into client state to eliminate sync bugs"
    ],
    modelAnswer: "I categorize state into three distinct layers: 1) URL State for anything that affects the current view and should be shareable or bookmarkable—such as table filters, pagination, or selected modal IDs. 2) Server State (React Query / RSC) for remote data with its own cache lifecycle, deduping, background synchronization, and optimistic rollbacks. 3) Transient Client State (e.g. Zustand) strictly for local cross-tree interactions like a floating audio player or a collapsed navigation drawer. By treating server state as a cache rather than global state, you prevent out-of-sync bugs."
  },

  // BACKEND
  {
    id: "be-1",
    role: "BACKEND",
    difficulty: "MID",
    category: "Database Concurrency & Transactions",
    prompt: "You are designing an inventory reservation system for a flash sale where 10,000 users attempt to purchase only 50 available items at the same second. How do you prevent overselling while maintaining high throughput?",
    hints: ["Discuss ACID isolation levels and race conditions", "Compare pessimistic vs optimistic locking vs Redis atomic operations", "Consider an asynchronous queuing approach"],
    expectedKeyPoints: [
      "Race condition identification (read-modify-write without locking causes negative inventory)",
      "Pessimistic locking (SELECT FOR UPDATE) causes row-lock contention and database timeouts at high concurrency",
      "Optimistic concurrency control with version numbers (UPDATE inventory SET count = count - 1 WHERE id = ? AND count > 0)",
      "Redis Lua script or DECR for atomic in-memory decrement with high RPS, offloading persistent writes to an asynchronous queue (Kafka/RabbitMQ)"
    ],
    modelAnswer: "A standard relational transaction with SELECT FOR UPDATE will choke under 10,000 simultaneous connections due to lock wait timeouts. The best architecture uses a two-tier approach: First, gate traffic in Redis using an atomic Lua script that checks if `inventory > 0` and executes `DECR`. Redis handles 100k+ operations per second in memory on a single thread, guaranteeing zero race conditions. Once the reservation succeeds in Redis, an event is published to an asynchronous queue (e.g., Kafka or SQS), and a backend worker persists the order and decrements the SQL database using a guarded query (`UPDATE stock SET quantity = quantity - 1 WHERE id = :id AND quantity > 0`)."
  },
  {
    id: "be-2",
    role: "BACKEND",
    difficulty: "SENIOR",
    category: "API Design & Resiliency",
    prompt: "How would you design a distributed idempotency mechanism for payment processing APIs? What happens if two identical requests arrive simultaneously with the same idempotency key?",
    hints: ["Idempotency key header in HTTP", "Distributed locks and database unique constraints", "Handling in-flight vs completed responses"],
    expectedKeyPoints: [
      "Client supplies Idempotency-Key header (UUID)",
      "Distributed cache (Redis) or SQL table with unique key constraint + status enum (PROCESSING, SUCCESS, FAILED)",
      "Concurrent request handling: First request acquires distributed lock; second request receives 409 Conflict or waits for result",
      "Caching the payload and status code to return the identical response upon repeat requests"
    ],
    modelAnswer: "When an API request arrives with an `Idempotency-Key` header, the service queries a dedicated idempotency storage (PostgreSQL or Redis with a unique constraint). If the key does not exist, an entry is inserted with status `IN_PROGRESS` and a TTL. If a duplicate request arrives while the first is still processing, the API returns a 409 Conflict or polls briefly until the lock releases. Once processing completes, the original HTTP status code and response payload are saved alongside the key. Any subsequent retry with the same key bypasses the business logic and returns the cached response verbatim, preventing double charges."
  },
  {
    id: "be-3",
    role: "BACKEND",
    difficulty: "SENIOR",
    category: "Microservices & Message Brokers",
    prompt: "Explain the Outbox Pattern. Why is it necessary when updating a database and publishing a message to a Kafka/RabbitMQ broker? What problems occur without it?",
    hints: ["Two-phase commit is slow and often unsupported", "Dual-write problem: DB commits but broker network fails, or vice-versa", "Transaction log tailing (Debezium) vs polling publisher"],
    expectedKeyPoints: [
      "Dual-write dilemma: Cannot guarantee atomicity across database commit and broker publish",
      "Outbox table written inside the same local database transaction as the business entity",
      "Outbox processor polls or tails the WAL (Change Data Capture / Debezium) to publish messages to Kafka",
      "Guarantees at-least-once delivery; consumers must be idempotent"
    ],
    modelAnswer: "Without the Outbox pattern, services suffer from the dual-write problem: if you update the database and then publish to Kafka, a network hiccup or crash leaves the message unsent while the DB is updated; conversely, publishing first means a failed DB commit broadcasts invalid events. The Transactional Outbox pattern solves this by writing the event into an `outbox` table within the exact same database transaction as the business entity update. An independent worker (or CDC tool like Debezium reading the database WAL) then safely reads the outbox records and publishes them to Kafka with at-least-once delivery guarantees."
  },

  // SYSTEM DESIGN
  {
    id: "sd-1",
    role: "SYSTEM_DESIGN",
    difficulty: "SENIOR",
    category: "High-Scale Architecture",
    prompt: "Design a URL shortening service like Bitly or TinyURL capable of handling 500 million active URLs and 10 billion clicks per month. Focus on URL encoding, storage layer, caching strategy, and global low-latency redirects.",
    hints: ["Calculate read-to-write ratio (high read heavy, 20:1)", "Base62 encoding vs MD5/SHA256 hashing", "Distributed ID generation (Snowflake) or counter", "Redis LRU cache for top 20% URLs (80/20 rule)"],
    expectedKeyPoints: [
      "Read vs write capacity calculations (10B reads/month = ~4,000 read QPS, 500M writes = ~200 write QPS)",
      "Base62 encoding (62^7 = ~3.5 trillion unique 7-character URLs) driven by a distributed ID generator (Twitter Snowflake)",
      "Storage schema: NoSQL (Cassandra/DynamoDB) or Sharded PostgreSQL with primary key hash(shortUrl)",
      "Multi-region CDN / Redis cache with 301 (permanent) vs 302 (temporary for analytics) redirects"
    ],
    modelAnswer: "1. Capacity: 10B reads/mo is ~3,800 QPS (peaks of 8,000 QPS). Writes are ~200 QPS. 2. URL Generation: Avoid hash collisions by generating a unique 64-bit integer via a distributed counter (Twitter Snowflake or pre-allocated ZooKeeper blocks) and encoding it into Base62 (a-z, A-Z, 0-9). A 7-character string gives 62^7 ≈ 3.5 trillion URLs. 3. Data Store: Use Cassandra or DynamoDB where partition key is `short_code`. Since read:write is 20:1, place a Redis cluster with LRU eviction at the edge to cache the top 20% hottest URLs (80/20 rule). 4. Redirection: Return HTTP 302 redirect so click events can be asynchronously recorded to Kafka for analytics without blocking the candidate redirect."
  },
  {
    id: "sd-2",
    role: "SYSTEM_DESIGN",
    difficulty: "STAFF",
    category: "Real-time Messaging & Distributed Systems",
    prompt: "Design a real-time collaborative document editor like Google Docs or Figma for thousands of concurrent users editing the same document. How do you resolve concurrent edits, guarantee consistency, and keep latency under 50ms?",
    hints: ["Operational Transformation (OT) vs Conflict-free Replicated Data Types (CRDTs)", "WebSockets / WebRTC for bidirectional updates", "Vector clocks / Lamport timestamps for causality", "Presence and cursor synchronization"],
    expectedKeyPoints: [
      "CRDTs (Yjs, Automerge) vs Centralized OT (Google Docs style)",
      "CRDT mathematical properties: Commutativity, Associativity, Idempotence allow peer-to-peer or server-mediated eventual convergence",
      "WebSocket gateway cluster with Redis pub/sub or clustered actors for live document sessions",
      "Separation of high-frequency cursor/ephemeral state from persistent document tree delta storage"
    ],
    modelAnswer: "To achieve sub-50ms latency with zero merge conflicts, I would use Conflict-free Replicated Data Types (CRDTs) like Yjs or fractional indexing trees. Each character insert is given a unique ID (client_id + logical sequence counter) and positioned relative to neighboring IDs. Because CRDT operations are associative and commutative, peers can apply received edits in any arrival order and mathematically converge to the identical document state. For networking, clients connect via WebSockets to an edge gateway. Room coordinators hold the in-memory document state and broadcast delta updates via Redis Pub/Sub. Ephemeral data (user cursors and selection ranges) is broadcast unpersisted at 30fps to avoid database overhead."
  },

  // FULLSTACK
  {
    id: "fs-1",
    role: "FULLSTACK",
    difficulty: "MID",
    category: "End-to-End Architecture",
    prompt: "You need to implement a real-time notification system in a Next.js fullstack application. Compare Server-Sent Events (SSE), WebSockets, and Long Polling. Which would you choose for notifications, and how do you handle horizontal scaling?",
    hints: ["Notifications are primarily server-to-client unidirectional", "SSE uses standard HTTP/2 streaming, low overhead compared to full duplex WebSockets", "Redis Pub/Sub to broadcast across multiple Next.js server instances"],
    expectedKeyPoints: [
      "Protocol comparison: SSE is unidirectional (server -> client), runs over standard HTTP, automatic reconnects; WebSockets are bidirectional with higher stateful handshake overhead",
      "For notifications, SSE is optimal due to simplicity and HTTP/2 multiplexing",
      "Horizontal scaling challenge: Client connections are tied to specific server pods",
      "Solution: Redis Pub/Sub backplane where any worker publishing an event notifies all SSE connection pools"
    ],
    modelAnswer: "For in-app notifications, Server-Sent Events (SSE) is the superior choice over WebSockets because notifications are fundamentally unidirectional (server to client). SSE runs over standard HTTP/2, supports automatic reconnection with the `Last-Event-ID` header, and bypasses corporate firewall blocks that plague WebSockets. In a horizontally scaled cluster with multiple Next.js pods, client connections are distributed. When an event occurs (e.g., User A receives a comment), the backend publishes to a Redis Pub/Sub channel `user:{id}:notifications`. All server instances listen; the pod holding User A's active SSE stream receives the message and streams it to their browser."
  },

  // DATA ENGINEERING
  {
    id: "de-1",
    role: "DATA_ENGINEERING",
    difficulty: "SENIOR",
    category: "Data Pipelines & Spark",
    prompt: "A nightly Apache Spark batch job processing 5TB of customer clickstream logs is taking 6 hours and intermittently failing with OutOfMemory (OOM) errors. How do you analyze skew, optimize partitioning, and tune executor memory?",
    hints: ["Identify data skew on join/group keys (salting)", "Check Spark UI for stage execution times and task spill to disk", "Broadcast joins for small dimension tables"],
    expectedKeyPoints: [
      "Diagnosing via Spark UI: Look at Task duration distribution, shuffle read size, and GC pause times",
      "Addressing data skew: Salting keys (appending random prefix 1-N) to distribute skewed keys across executors",
      "Broadcast hash join when joining a large fact table with a small lookup table to eliminate shuffles",
      "Adjusting spark.sql.shuffle.partitions and balancing executor memory vs executor cores (e.g. 4-5 cores per executor)"
    ],
    modelAnswer: "First, inspect the Spark UI to identify the failing stage. If one or two tasks take 90% of the stage time or show large 'Spill (Memory)' and 'Spill (Disk)', you have data skew on the join/groupBy key. To fix this: 1) Key Salting: Add a random integer (e.g., `key_salt = concat(key, '_', floor(rand() * 10))`) to distribute hot keys evenly across partitions, then explode the join counterpart. 2) Broadcast Joins: If joining clickstream with metadata tables (<100MB), force a `broadcast()` join to avoid expensive shuffles entirely. 3) Resource tuning: Avoid mega-executors; allocate 4-5 cores per executor with 20-30GB RAM and increase `spark.sql.shuffle.partitions` from the default 200 to 2,000+ so each partition fits comfortably within RAM."
  },

  // DEVOPS & CLOUD
  {
    id: "ops-1",
    role: "DEVOPS_CLOUD",
    difficulty: "SENIOR",
    category: "Kubernetes & Zero-Downtime Deployment",
    prompt: "Explain how you would architect a zero-downtime Canary deployment pipeline on Kubernetes using Argo Rollouts or Istio. How do you automate rollback based on Prometheus error rates?",
    hints: ["Traffic splitting by percentage (5%, 20%, 50%, 100%)", "Readiness probes vs liveness probes", "Automated analysis templates querying Prometheus 5xx rates"],
    expectedKeyPoints: [
      "Canary rollout strategy: deploy new revision alongside current revision and route a fractional percentage of live traffic",
      "Service mesh (Istio) or Ingress controller (Traefik/Nginx) for fine-grained header/percentage traffic shaping",
      "Argo Rollouts AnalysisTemplate querying Prometheus for error rate (http_requests_total with status=~'5..') and p99 latency",
      "Automated abort and rollback if error rate exceeds threshold (e.g. > 0.5%) during any canary evaluation phase"
    ],
    modelAnswer: "A production zero-downtime canary architecture uses Argo Rollouts integrated with an Istio service mesh. When a new container image is pushed: 1) Argo Rollouts deploys the canary pods without terminating stable pods. 2) Istio VirtualService shifts 5% of incoming traffic to the canary. 3) An `AnalysisTemplate` continuously queries Prometheus every 30 seconds for the canary's HTTP 5xx error rate and p99 latency (`sum(rate(http_requests_total{status=~'5..'}[1m])) / sum(rate(http_requests_total[1m]))`). If the error rate stays below 0.1% for 10 minutes, traffic steps up to 25%, then 50%, and finally 100%. If metrics exceed the threshold, Argo automatically rolls back traffic to stable within seconds and alerts the on-call engineer."
  },

  // BEHAVIORAL
  {
    id: "beh-1",
    role: "BEHAVIORAL",
    difficulty: "SENIOR",
    category: "Conflict Resolution & Technical Leadership",
    prompt: "Tell me about a time you had a strong technical disagreement with a senior teammate or architect about a critical system decision. How did you handle it, what was the resolution, and what did you learn?",
    hints: ["Use the STAR method (Situation, Task, Action, Result)", "Focus on objective data, benchmarks, and prototypes rather than ego", "Demonstrate disagree-and-commit if applicable"],
    expectedKeyPoints: [
      "Clear STAR structure (Situation, Task, Action, Result)",
      "Focus on business and customer outcomes rather than personal preference",
      "Collaborative approach: Building a small POC or benchmark to gather objective empirical data",
      "Professional resolution and mutual respect, demonstrating long-term team cohesion"
    ],
    modelAnswer: "Situation: At my previous company, our lead architect wanted to rewrite our core monolith directly into a 15-microservice architecture, while I advocated for modularizing the monolith and extracting only the billing bottleneck first. Task: We needed to scale for Q4 traffic without risking an unstable multi-month rewrite. Action: Instead of debating opinions, I proposed a 3-day timeboxed proof-of-concept. I benchmarked the team's deployment overhead and showed that managing 15 services would multiply operational complexity while our immediate bottleneck was solely DB write saturation in billing. We agreed on an incremental migration starting with billing. Result: We shipped the billing service on schedule, cut DB CPU by 65%, and handled Q4 peak traffic with 99.99% uptime. I learned that data and small prototypes always de-escalate theoretical architectural disagreements."
  },

  // PRODUCT MANAGEMENT
  {
    id: "pm-1",
    role: "PRODUCT_MANAGEMENT",
    difficulty: "MID",
    category: "Product Execution & Prioritization",
    prompt: "You are the PM for our search feature. Usage of search has dropped 15% month-over-month, but overall active users have remained flat. How do you investigate the root cause and formulate an action plan?",
    hints: ["Segment data (by platform, user cohort, geography, query type)", "Look at qualitative signals (user complaints, session replays)", "Hypothesis-driven experimentation"],
    expectedKeyPoints: [
      "Funnel and segmentation breakdown: Isolate if drop is mobile vs desktop, new vs power users, specific categories",
      "Check technical and UX telemetry: Page load latency, zero-result query rates, recent UI changes or redesigns",
      "Formulate testable hypotheses (e.g. zero-result rate spiked due to typo tolerance bug, or navigation changed discoverability)",
      "Prioritized roadmap with fast-win fix and measurable north-star metric (search-to-click conversion)"
    ],
    modelAnswer: "First, I would verify data integrity to ensure the tracking pipeline didn't break. Next, I would slice the 15% drop across dimensions: platform (iOS/Android vs Web), cohort (new vs retained users), and query intent. I'd inspect the zero-results rate and search latency—often a broken elasticsearch indexing job causes empty results. Simultaneously, I'd review FullStory session replays and customer support tickets. If data shows queries are failing due to stricter typo matching introduced in the last release, my immediate action is to rollback the search threshold, add query auto-suggestions, and track search-to-result CTR as the recovery KPI."
  }
];
