-- ============================================================================
-- InterviewPulse AI + ELARA + Excel Lab — Full Supabase PostgreSQL Schema & Seed
-- Target Project: https://dvitjuvtuwstxuumqksp.supabase.co
-- Copy & Run this entire script once in Supabase Dashboard -> SQL Editor.
-- ============================================================================

-- 1. Question Bank
create table if not exists public.question_bank (
  id text primary key,
  role text not null,
  difficulty text not null default 'MID',
  category text not null default 'Core Concept',
  prompt text not null,
  hints jsonb not null default '[]'::jsonb,
  expected_key_points jsonb not null default '[]'::jsonb,
  model_answer text not null default '',
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Excel Practice Tests
create table if not exists public.excel_practice_tests (
  id text primary key,
  title text not null,
  level text not null default 'Intermediate',
  source_ref text default 'Excel Practice Online',
  description text not null,
  functions_tested jsonb not null default '[]'::jsonb,
  grid_rows integer not null default 10,
  grid_cols integer not null default 8,
  initial_cells jsonb not null default '{}'::jsonb,
  tasks jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Excel Practice Submissions
create table if not exists public.excel_submissions (
  id uuid primary key default gen_random_uuid(),
  user_email text not null default 'anonymous',
  test_id text not null references public.excel_practice_tests(id) on delete cascade,
  score integer not null default 0,
  passed_tasks integer not null default 0,
  total_tasks integer not null default 0,
  submitted_formulas jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 4. Interview Sessions
create table if not exists public.interview_sessions (
  id text primary key,
  user_email text not null default 'alex.engineer@example.com',
  role text not null,
  difficulty text not null,
  selected_language text not null default 'en-US',
  overall_score integer,
  verdict text,
  questions jsonb not null default '[]'::jsonb,
  answers jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

-- 5. Resumes
create table if not exists public.resumes (
  id text primary key,
  user_email text not null default 'alex.engineer@example.com',
  file_name text not null,
  candidate_name text,
  target_role text,
  years_experience integer default 3,
  ats_score integer default 85,
  skills jsonb not null default '[]'::jsonb,
  summary text,
  strengths jsonb not null default '[]'::jsonb,
  improvements jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 6. Leaderboard Entries
create table if not exists public.leaderboard_entries (
  id text primary key,
  name text not null,
  avatar_url text,
  target_role text not null,
  difficulty text not null,
  score integer not null,
  interviews_completed integer not null default 1,
  streak_days integer not null default 1,
  badge text,
  company_target text,
  created_at timestamptz not null default now()
);

-- 7. ELARA Companion Long-Term Memory
create table if not exists public.elara_memories (
  id text primary key,
  user_email text not null default 'alex.engineer@example.com',
  fact text not null,
  category text not null default 'preference',
  created_at timestamptz not null default now()
);

-- Enable RLS & Open Policies for Quick SaaS Prototype
alter table public.question_bank enable row level security;
alter table public.excel_practice_tests enable row level security;
alter table public.excel_submissions enable row level security;
alter table public.interview_sessions enable row level security;
alter table public.resumes enable row level security;
alter table public.leaderboard_entries enable row level security;
alter table public.elara_memories enable row level security;

drop policy if exists "Public all question_bank" on public.question_bank;
create policy "Public all question_bank" on public.question_bank for all using (true) with check (true);

drop policy if exists "Public all excel_practice_tests" on public.excel_practice_tests;
create policy "Public all excel_practice_tests" on public.excel_practice_tests for all using (true) with check (true);

drop policy if exists "Public all excel_submissions" on public.excel_submissions;
create policy "Public all excel_submissions" on public.excel_submissions for all using (true) with check (true);

drop policy if exists "Public all interview_sessions" on public.interview_sessions;
create policy "Public all interview_sessions" on public.interview_sessions for all using (true) with check (true);

drop policy if exists "Public all resumes" on public.resumes;
create policy "Public all resumes" on public.resumes for all using (true) with check (true);

drop policy if exists "Public all leaderboard_entries" on public.leaderboard_entries;
create policy "Public all leaderboard_entries" on public.leaderboard_entries for all using (true) with check (true);

drop policy if exists "Public all elara_memories" on public.elara_memories;
create policy "Public all elara_memories" on public.elara_memories for all using (true) with check (true);

-- ============================================================================
-- SEED ALL INTERVIEW QUESTIONS (question_bank)
-- ============================================================================
insert into public.question_bank (id, role, difficulty, category, prompt, hints, expected_key_points, model_answer)
values ('fe-1', 'FRONTEND', 'MID', 'React Architecture & Performance', 'How does React''s virtual DOM reconciliation and fiber reconciler work under the hood? Explain how React 18/19 concurrent rendering and transitions improve perceived UX compared to synchronous re-rendering.', '["Mention diffing algorithm (keys, component types)","Explain time-slicing and interruptible render phases","Compare startTransition with regular state updates"]'::jsonb, '["Fiber tree node representation with alternate fibers and workInProgress","Reconciliation heuristics (O(n) tree diffing using stable keys and element type comparison)","Time-slicing yields control to main thread so browser won''t drop frames during heavy renders","startTransition marks non-urgent state updates, keeping inputs responsive"]'::jsonb, 'React''s Virtual DOM represents the UI in memory as a tree of lightweight JavaScript objects. In Fiber (React 16+), each Fiber node is a unit of work that contains state, props, child, sibling, and return pointers. The reconciliation process runs in two phases: the interruptible ''Render'' phase (computes diffs and prepares a workInProgress tree) and the synchronous ''Commit'' phase (mutates the actual DOM). In React 18/19 concurrent features, time-slicing allows React to yield to the browser main thread between fibers. Using `startTransition`, non-urgent state updates (like filtering a large table) can be paused if a user types or clicks, preventing UI freezes.')
on conflict (id) do update set prompt = excluded.prompt, model_answer = excluded.model_answer, expected_key_points = excluded.expected_key_points;

insert into public.question_bank (id, role, difficulty, category, prompt, hints, expected_key_points, model_answer)
values ('fe-2', 'FRONTEND', 'SENIOR', 'Web Performance & Core Vitals', 'A Next.js e-commerce app has poor Core Web Vitals: LCP is 4.2s, INP is 380ms, and CLS is 0.25. Walk me through how you would diagnose, profile, and systematically optimize each metric.', '["Identify hero image loading strategy and SSR/streaming","Break down long JavaScript tasks on the main thread","Reserve layout dimensions for banners and ads"]'::jsonb, '["LCP: Optimize hero asset with priority, modern formats (AVIF/WebP), CDN edge caching, and server-side streaming","INP: Break long animation/state tasks into smaller chunks, debounce rapid event handlers, web workers for heavy data processing","CLS: Explicit width/height aspect-ratios on images/skeletons, font-display: swap with fallback matching, avoid inserting dynamic banners above existing content"]'::jsonb, 'To fix LCP (4.2s), identify the largest element using Chrome DevTools Performance panel. If it''s the hero image, set `priority` in `next/image`, preload the fetch, use AVIF format via edge CDN, and minimize server TTFB with edge streaming. For INP (380ms), inspect Long Tasks (>50ms) using the Performance Profiler. Offload client-side filtering to Web Workers or use `requestIdleCallback` / React''s `useTransition`, and avoid expensive synchronous recalculations in click handlers. For CLS (0.25), enforce CSS aspect-ratio or explicit dimensions on all dynamic banners and skeletons, and match font metrics using `next/font` size-adjust to prevent layout shifts when custom fonts load.')
on conflict (id) do update set prompt = excluded.prompt, model_answer = excluded.model_answer, expected_key_points = excluded.expected_key_points;

insert into public.question_bank (id, role, difficulty, category, prompt, hints, expected_key_points, model_answer)
values ('fe-3', 'FRONTEND', 'MID', 'State Management & Server State', 'When building a complex SaaS application, how do you decide between URL state, global client state (Zustand/Redux), and server state (TanStack Query/SWR/RSC)? Give a real-world scenario.', '["URL state provides shareability and deep linking","Server cache manages caching, invalidation, and deduplication","Global state is for transient cross-component client state"]'::jsonb, '["URL parameters (query strings) for search filters, active tabs, pagination (ensures sharable URLs)","Server state libraries for network caching, optimistic mutations, refetching on focus, and stale-while-revalidate","Zustand or Redux for transient UI states like open sidebars, audio playback, multi-step unsaved form state","Avoiding duplicating server data into client state to eliminate sync bugs"]'::jsonb, 'I categorize state into three distinct layers: 1) URL State for anything that affects the current view and should be shareable or bookmarkable—such as table filters, pagination, or selected modal IDs. 2) Server State (React Query / RSC) for remote data with its own cache lifecycle, deduping, background synchronization, and optimistic rollbacks. 3) Transient Client State (e.g. Zustand) strictly for local cross-tree interactions like a floating audio player or a collapsed navigation drawer. By treating server state as a cache rather than global state, you prevent out-of-sync bugs.')
on conflict (id) do update set prompt = excluded.prompt, model_answer = excluded.model_answer, expected_key_points = excluded.expected_key_points;

insert into public.question_bank (id, role, difficulty, category, prompt, hints, expected_key_points, model_answer)
values ('be-1', 'BACKEND', 'MID', 'Database Concurrency & Transactions', 'You are designing an inventory reservation system for a flash sale where 10,000 users attempt to purchase only 50 available items at the same second. How do you prevent overselling while maintaining high throughput?', '["Discuss ACID isolation levels and race conditions","Compare pessimistic vs optimistic locking vs Redis atomic operations","Consider an asynchronous queuing approach"]'::jsonb, '["Race condition identification (read-modify-write without locking causes negative inventory)","Pessimistic locking (SELECT FOR UPDATE) causes row-lock contention and database timeouts at high concurrency","Optimistic concurrency control with version numbers (UPDATE inventory SET count = count - 1 WHERE id = ? AND count > 0)","Redis Lua script or DECR for atomic in-memory decrement with high RPS, offloading persistent writes to an asynchronous queue (Kafka/RabbitMQ)"]'::jsonb, 'A standard relational transaction with SELECT FOR UPDATE will choke under 10,000 simultaneous connections due to lock wait timeouts. The best architecture uses a two-tier approach: First, gate traffic in Redis using an atomic Lua script that checks if `inventory > 0` and executes `DECR`. Redis handles 100k+ operations per second in memory on a single thread, guaranteeing zero race conditions. Once the reservation succeeds in Redis, an event is published to an asynchronous queue (e.g., Kafka or SQS), and a backend worker persists the order and decrements the SQL database using a guarded query (`UPDATE stock SET quantity = quantity - 1 WHERE id = :id AND quantity > 0`).')
on conflict (id) do update set prompt = excluded.prompt, model_answer = excluded.model_answer, expected_key_points = excluded.expected_key_points;

insert into public.question_bank (id, role, difficulty, category, prompt, hints, expected_key_points, model_answer)
values ('be-2', 'BACKEND', 'SENIOR', 'API Design & Resiliency', 'How would you design a distributed idempotency mechanism for payment processing APIs? What happens if two identical requests arrive simultaneously with the same idempotency key?', '["Idempotency key header in HTTP","Distributed locks and database unique constraints","Handling in-flight vs completed responses"]'::jsonb, '["Client supplies Idempotency-Key header (UUID)","Distributed cache (Redis) or SQL table with unique key constraint + status enum (PROCESSING, SUCCESS, FAILED)","Concurrent request handling: First request acquires distributed lock; second request receives 409 Conflict or waits for result","Caching the payload and status code to return the identical response upon repeat requests"]'::jsonb, 'When an API request arrives with an `Idempotency-Key` header, the service queries a dedicated idempotency storage (PostgreSQL or Redis with a unique constraint). If the key does not exist, an entry is inserted with status `IN_PROGRESS` and a TTL. If a duplicate request arrives while the first is still processing, the API returns a 409 Conflict or polls briefly until the lock releases. Once processing completes, the original HTTP status code and response payload are saved alongside the key. Any subsequent retry with the same key bypasses the business logic and returns the cached response verbatim, preventing double charges.')
on conflict (id) do update set prompt = excluded.prompt, model_answer = excluded.model_answer, expected_key_points = excluded.expected_key_points;

insert into public.question_bank (id, role, difficulty, category, prompt, hints, expected_key_points, model_answer)
values ('be-3', 'BACKEND', 'SENIOR', 'Microservices & Message Brokers', 'Explain the Outbox Pattern. Why is it necessary when updating a database and publishing a message to a Kafka/RabbitMQ broker? What problems occur without it?', '["Two-phase commit is slow and often unsupported","Dual-write problem: DB commits but broker network fails, or vice-versa","Transaction log tailing (Debezium) vs polling publisher"]'::jsonb, '["Dual-write dilemma: Cannot guarantee atomicity across database commit and broker publish","Outbox table written inside the same local database transaction as the business entity","Outbox processor polls or tails the WAL (Change Data Capture / Debezium) to publish messages to Kafka","Guarantees at-least-once delivery; consumers must be idempotent"]'::jsonb, 'Without the Outbox pattern, services suffer from the dual-write problem: if you update the database and then publish to Kafka, a network hiccup or crash leaves the message unsent while the DB is updated; conversely, publishing first means a failed DB commit broadcasts invalid events. The Transactional Outbox pattern solves this by writing the event into an `outbox` table within the exact same database transaction as the business entity update. An independent worker (or CDC tool like Debezium reading the database WAL) then safely reads the outbox records and publishes them to Kafka with at-least-once delivery guarantees.')
on conflict (id) do update set prompt = excluded.prompt, model_answer = excluded.model_answer, expected_key_points = excluded.expected_key_points;

insert into public.question_bank (id, role, difficulty, category, prompt, hints, expected_key_points, model_answer)
values ('sd-1', 'SYSTEM_DESIGN', 'SENIOR', 'High-Scale Architecture', 'Design a URL shortening service like Bitly or TinyURL capable of handling 500 million active URLs and 10 billion clicks per month. Focus on URL encoding, storage layer, caching strategy, and global low-latency redirects.', '["Calculate read-to-write ratio (high read heavy, 20:1)","Base62 encoding vs MD5/SHA256 hashing","Distributed ID generation (Snowflake) or counter","Redis LRU cache for top 20% URLs (80/20 rule)"]'::jsonb, '["Read vs write capacity calculations (10B reads/month = ~4,000 read QPS, 500M writes = ~200 write QPS)","Base62 encoding (62^7 = ~3.5 trillion unique 7-character URLs) driven by a distributed ID generator (Twitter Snowflake)","Storage schema: NoSQL (Cassandra/DynamoDB) or Sharded PostgreSQL with primary key hash(shortUrl)","Multi-region CDN / Redis cache with 301 (permanent) vs 302 (temporary for analytics) redirects"]'::jsonb, '1. Capacity: 10B reads/mo is ~3,800 QPS (peaks of 8,000 QPS). Writes are ~200 QPS. 2. URL Generation: Avoid hash collisions by generating a unique 64-bit integer via a distributed counter (Twitter Snowflake or pre-allocated ZooKeeper blocks) and encoding it into Base62 (a-z, A-Z, 0-9). A 7-character string gives 62^7 ≈ 3.5 trillion URLs. 3. Data Store: Use Cassandra or DynamoDB where partition key is `short_code`. Since read:write is 20:1, place a Redis cluster with LRU eviction at the edge to cache the top 20% hottest URLs (80/20 rule). 4. Redirection: Return HTTP 302 redirect so click events can be asynchronously recorded to Kafka for analytics without blocking the candidate redirect.')
on conflict (id) do update set prompt = excluded.prompt, model_answer = excluded.model_answer, expected_key_points = excluded.expected_key_points;

insert into public.question_bank (id, role, difficulty, category, prompt, hints, expected_key_points, model_answer)
values ('sd-2', 'SYSTEM_DESIGN', 'STAFF', 'Real-time Messaging & Distributed Systems', 'Design a real-time collaborative document editor like Google Docs or Figma for thousands of concurrent users editing the same document. How do you resolve concurrent edits, guarantee consistency, and keep latency under 50ms?', '["Operational Transformation (OT) vs Conflict-free Replicated Data Types (CRDTs)","WebSockets / WebRTC for bidirectional updates","Vector clocks / Lamport timestamps for causality","Presence and cursor synchronization"]'::jsonb, '["CRDTs (Yjs, Automerge) vs Centralized OT (Google Docs style)","CRDT mathematical properties: Commutativity, Associativity, Idempotence allow peer-to-peer or server-mediated eventual convergence","WebSocket gateway cluster with Redis pub/sub or clustered actors for live document sessions","Separation of high-frequency cursor/ephemeral state from persistent document tree delta storage"]'::jsonb, 'To achieve sub-50ms latency with zero merge conflicts, I would use Conflict-free Replicated Data Types (CRDTs) like Yjs or fractional indexing trees. Each character insert is given a unique ID (client_id + logical sequence counter) and positioned relative to neighboring IDs. Because CRDT operations are associative and commutative, peers can apply received edits in any arrival order and mathematically converge to the identical document state. For networking, clients connect via WebSockets to an edge gateway. Room coordinators hold the in-memory document state and broadcast delta updates via Redis Pub/Sub. Ephemeral data (user cursors and selection ranges) is broadcast unpersisted at 30fps to avoid database overhead.')
on conflict (id) do update set prompt = excluded.prompt, model_answer = excluded.model_answer, expected_key_points = excluded.expected_key_points;

insert into public.question_bank (id, role, difficulty, category, prompt, hints, expected_key_points, model_answer)
values ('fs-1', 'FULLSTACK', 'MID', 'End-to-End Architecture', 'You need to implement a real-time notification system in a Next.js fullstack application. Compare Server-Sent Events (SSE), WebSockets, and Long Polling. Which would you choose for notifications, and how do you handle horizontal scaling?', '["Notifications are primarily server-to-client unidirectional","SSE uses standard HTTP/2 streaming, low overhead compared to full duplex WebSockets","Redis Pub/Sub to broadcast across multiple Next.js server instances"]'::jsonb, '["Protocol comparison: SSE is unidirectional (server -> client), runs over standard HTTP, automatic reconnects; WebSockets are bidirectional with higher stateful handshake overhead","For notifications, SSE is optimal due to simplicity and HTTP/2 multiplexing","Horizontal scaling challenge: Client connections are tied to specific server pods","Solution: Redis Pub/Sub backplane where any worker publishing an event notifies all SSE connection pools"]'::jsonb, 'For in-app notifications, Server-Sent Events (SSE) is the superior choice over WebSockets because notifications are fundamentally unidirectional (server to client). SSE runs over standard HTTP/2, supports automatic reconnection with the `Last-Event-ID` header, and bypasses corporate firewall blocks that plague WebSockets. In a horizontally scaled cluster with multiple Next.js pods, client connections are distributed. When an event occurs (e.g., User A receives a comment), the backend publishes to a Redis Pub/Sub channel `user:{id}:notifications`. All server instances listen; the pod holding User A''s active SSE stream receives the message and streams it to their browser.')
on conflict (id) do update set prompt = excluded.prompt, model_answer = excluded.model_answer, expected_key_points = excluded.expected_key_points;

insert into public.question_bank (id, role, difficulty, category, prompt, hints, expected_key_points, model_answer)
values ('de-1', 'DATA_ENGINEERING', 'SENIOR', 'Data Pipelines & Spark', 'A nightly Apache Spark batch job processing 5TB of customer clickstream logs is taking 6 hours and intermittently failing with OutOfMemory (OOM) errors. How do you analyze skew, optimize partitioning, and tune executor memory?', '["Identify data skew on join/group keys (salting)","Check Spark UI for stage execution times and task spill to disk","Broadcast joins for small dimension tables"]'::jsonb, '["Diagnosing via Spark UI: Look at Task duration distribution, shuffle read size, and GC pause times","Addressing data skew: Salting keys (appending random prefix 1-N) to distribute skewed keys across executors","Broadcast hash join when joining a large fact table with a small lookup table to eliminate shuffles","Adjusting spark.sql.shuffle.partitions and balancing executor memory vs executor cores (e.g. 4-5 cores per executor)"]'::jsonb, 'First, inspect the Spark UI to identify the failing stage. If one or two tasks take 90% of the stage time or show large ''Spill (Memory)'' and ''Spill (Disk)'', you have data skew on the join/groupBy key. To fix this: 1) Key Salting: Add a random integer (e.g., `key_salt = concat(key, ''_'', floor(rand() * 10))`) to distribute hot keys evenly across partitions, then explode the join counterpart. 2) Broadcast Joins: If joining clickstream with metadata tables (<100MB), force a `broadcast()` join to avoid expensive shuffles entirely. 3) Resource tuning: Avoid mega-executors; allocate 4-5 cores per executor with 20-30GB RAM and increase `spark.sql.shuffle.partitions` from the default 200 to 2,000+ so each partition fits comfortably within RAM.')
on conflict (id) do update set prompt = excluded.prompt, model_answer = excluded.model_answer, expected_key_points = excluded.expected_key_points;

insert into public.question_bank (id, role, difficulty, category, prompt, hints, expected_key_points, model_answer)
values ('ops-1', 'DEVOPS_CLOUD', 'SENIOR', 'Kubernetes & Zero-Downtime Deployment', 'Explain how you would architect a zero-downtime Canary deployment pipeline on Kubernetes using Argo Rollouts or Istio. How do you automate rollback based on Prometheus error rates?', '["Traffic splitting by percentage (5%, 20%, 50%, 100%)","Readiness probes vs liveness probes","Automated analysis templates querying Prometheus 5xx rates"]'::jsonb, '["Canary rollout strategy: deploy new revision alongside current revision and route a fractional percentage of live traffic","Service mesh (Istio) or Ingress controller (Traefik/Nginx) for fine-grained header/percentage traffic shaping","Argo Rollouts AnalysisTemplate querying Prometheus for error rate (http_requests_total with status=~''5..'') and p99 latency","Automated abort and rollback if error rate exceeds threshold (e.g. > 0.5%) during any canary evaluation phase"]'::jsonb, 'A production zero-downtime canary architecture uses Argo Rollouts integrated with an Istio service mesh. When a new container image is pushed: 1) Argo Rollouts deploys the canary pods without terminating stable pods. 2) Istio VirtualService shifts 5% of incoming traffic to the canary. 3) An `AnalysisTemplate` continuously queries Prometheus every 30 seconds for the canary''s HTTP 5xx error rate and p99 latency (`sum(rate(http_requests_total{status=~''5..''}[1m])) / sum(rate(http_requests_total[1m]))`). If the error rate stays below 0.1% for 10 minutes, traffic steps up to 25%, then 50%, and finally 100%. If metrics exceed the threshold, Argo automatically rolls back traffic to stable within seconds and alerts the on-call engineer.')
on conflict (id) do update set prompt = excluded.prompt, model_answer = excluded.model_answer, expected_key_points = excluded.expected_key_points;

insert into public.question_bank (id, role, difficulty, category, prompt, hints, expected_key_points, model_answer)
values ('beh-1', 'BEHAVIORAL', 'SENIOR', 'Conflict Resolution & Technical Leadership', 'Tell me about a time you had a strong technical disagreement with a senior teammate or architect about a critical system decision. How did you handle it, what was the resolution, and what did you learn?', '["Use the STAR method (Situation, Task, Action, Result)","Focus on objective data, benchmarks, and prototypes rather than ego","Demonstrate disagree-and-commit if applicable"]'::jsonb, '["Clear STAR structure (Situation, Task, Action, Result)","Focus on business and customer outcomes rather than personal preference","Collaborative approach: Building a small POC or benchmark to gather objective empirical data","Professional resolution and mutual respect, demonstrating long-term team cohesion"]'::jsonb, 'Situation: At my previous company, our lead architect wanted to rewrite our core monolith directly into a 15-microservice architecture, while I advocated for modularizing the monolith and extracting only the billing bottleneck first. Task: We needed to scale for Q4 traffic without risking an unstable multi-month rewrite. Action: Instead of debating opinions, I proposed a 3-day timeboxed proof-of-concept. I benchmarked the team''s deployment overhead and showed that managing 15 services would multiply operational complexity while our immediate bottleneck was solely DB write saturation in billing. We agreed on an incremental migration starting with billing. Result: We shipped the billing service on schedule, cut DB CPU by 65%, and handled Q4 peak traffic with 99.99% uptime. I learned that data and small prototypes always de-escalate theoretical architectural disagreements.')
on conflict (id) do update set prompt = excluded.prompt, model_answer = excluded.model_answer, expected_key_points = excluded.expected_key_points;

insert into public.question_bank (id, role, difficulty, category, prompt, hints, expected_key_points, model_answer)
values ('pm-1', 'PRODUCT_MANAGEMENT', 'MID', 'Product Execution & Prioritization', 'You are the PM for our search feature. Usage of search has dropped 15% month-over-month, but overall active users have remained flat. How do you investigate the root cause and formulate an action plan?', '["Segment data (by platform, user cohort, geography, query type)","Look at qualitative signals (user complaints, session replays)","Hypothesis-driven experimentation"]'::jsonb, '["Funnel and segmentation breakdown: Isolate if drop is mobile vs desktop, new vs power users, specific categories","Check technical and UX telemetry: Page load latency, zero-result query rates, recent UI changes or redesigns","Formulate testable hypotheses (e.g. zero-result rate spiked due to typo tolerance bug, or navigation changed discoverability)","Prioritized roadmap with fast-win fix and measurable north-star metric (search-to-click conversion)"]'::jsonb, 'First, I would verify data integrity to ensure the tracking pipeline didn''t break. Next, I would slice the 15% drop across dimensions: platform (iOS/Android vs Web), cohort (new vs retained users), and query intent. I''d inspect the zero-results rate and search latency—often a broken elasticsearch indexing job causes empty results. Simultaneously, I''d review FullStory session replays and customer support tickets. If data shows queries are failing due to stricter typo matching introduced in the last release, my immediate action is to rollback the search threshold, add query auto-suggestions, and track search-to-result CTR as the recovery KPI.')
on conflict (id) do update set prompt = excluded.prompt, model_answer = excluded.model_answer, expected_key_points = excluded.expected_key_points;

-- ============================================================================
-- SEED ALL EXCEL PRACTICE TESTS (excel_practice_tests)
-- ============================================================================
insert into public.excel_practice_tests (id, title, level, source_ref, description, functions_tested, grid_rows, grid_cols, initial_cells, tasks)
values ('excel-exam-1', 'Excel Practice Exam 1 — Intermediate', 'Intermediate', 'https://excel-practice-online.com/exercises/excel_exam_1/', 'Simulates Excel Exam 1: combine text parsing (LEFT, MID, FIND), table lookups (VLOOKUP), error handling (IFERROR), and conditional checks (IF) across an employee roster & department lookup table.', '["VLOOKUP","IF","IFERROR","LEFT","MID","FIND"]'::jsonb, 9, 8, '{"A1":"Employee Code","B1":"Full Name","C1":"Sales ($)","D1":"Dept Code","E1":"Department","F1":"Quota Status","A2":"ENG-101-US","B2":"Alice Chen","C2":82000,"A3":"MKT-204-UK","B3":"Rahul Nair","C3":45000,"A4":"SLS-309-IN","B4":"Priya Verma","C4":68000,"A5":"FIN-412-US","B5":"Marcus Reed","C5":51000,"A6":"OPS-999-CA","B6":"Elena Vance","C6":39000,"G1":"Ref Code","H1":"Dept Name","G2":"ENG","H2":"Engineering","G3":"MKT","H3":"Marketing","G4":"SLS","H4":"Sales","G5":"FIN","H5":"Finance","A8":"Extracted ID (A2):"}'::jsonb, '[{"id":"exam1-t1","targetCell":"D2","instruction":"Extract the 3-letter Department Code from A2 (ENG-101-US) using LEFT.","expectedValue":"ENG","requiredFunctions":["LEFT"],"solutionFormula":"=LEFT(A2, 3)","hint":"Use =LEFT(A2, 3) to grab the first 3 characters."},{"id":"exam1-t2","targetCell":"E2","instruction":"Lookup D2 in $G$2:$H$5 using VLOOKUP, wrapped in IFERROR returning \"Other\" if not found.","expectedValue":"Engineering","requiredFunctions":["VLOOKUP","IFERROR"],"solutionFormula":"=IFERROR(VLOOKUP(D2, $G$2:$H$5, 2, FALSE), \"Other\")","hint":"Try =IFERROR(VLOOKUP(D2, $G$2:$H$5, 2, FALSE), \"Other\")"},{"id":"exam1-t3","targetCell":"D6","instruction":"Extract the 3-letter Department Code from A6 (OPS-999-CA) using LEFT.","expectedValue":"OPS","requiredFunctions":["LEFT"],"solutionFormula":"=LEFT(A6, 3)","hint":"Apply =LEFT(A6, 3)."},{"id":"exam1-t4","targetCell":"E6","instruction":"Lookup D6 (OPS) in $G$2:$H$5 using VLOOKUP + IFERROR so missing codes display \"Unassigned\".","expectedValue":"Unassigned","requiredFunctions":["VLOOKUP","IFERROR"],"solutionFormula":"=IFERROR(VLOOKUP(D6, $G$2:$H$5, 2, FALSE), \"Unassigned\")","hint":"Because OPS is missing from G2:H5, IFERROR catches #N/A and returns \"Unassigned\"."},{"id":"exam1-t5","targetCell":"F2","instruction":"In F2, check Sales in C2: return \"Target Met\" if C2 >= 50000, otherwise \"Below Target\".","expectedValue":"Target Met","requiredFunctions":["IF"],"solutionFormula":"=IF(C2>=50000, \"Target Met\", \"Below Target\")","hint":"=IF(C2>=50000, \"Target Met\", \"Below Target\")"},{"id":"exam1-t6","targetCell":"B8","instruction":"Extract the numeric ID \"101\" from A2 (ENG-101-US) dynamically using MID and FIND.","expectedValue":"101","requiredFunctions":["MID","FIND"],"solutionFormula":"=MID(A2, FIND(\"-\", A2)+1, 3)","hint":"Use FIND(\"-\", A2)+1 for the start index inside MID(text, start, 3)."}]'::jsonb)
on conflict (id) do update set title = excluded.title, tasks = excluded.tasks, initial_cells = excluded.initial_cells;

insert into public.excel_practice_tests (id, title, level, source_ref, description, functions_tested, grid_rows, grid_cols, initial_cells, tasks)
values ('excel-lookups-pro', 'Lookup Mastery — VLOOKUP, XLOOKUP & INDEX/MATCH', 'Intermediate', 'https://excel-practice-online.com/excel-practice-tests/', 'Retrieve pricing, stock levels, and supplier tiers across relational SKU tables using classic VLOOKUP, modern XLOOKUP, and left-lookup INDEX/MATCH.', '["VLOOKUP","XLOOKUP","INDEX","MATCH"]'::jsonb, 9, 8, '{"A1":"SKU","B1":"Product","C1":"Unit Price","D1":"Warehouse","A2":"SKU-10","B2":"Cloud Router","C2":249,"D2":"West","A3":"SKU-20","B3":"NVMe Array","C3":890,"D3":"East","A4":"SKU-30","B4":"Edge Switch","C4":410,"D4":"Central","A5":"SKU-40","B5":"Fiber Patch","C5":45,"D5":"West","F1":"Query Input","G1":"Result","F2":"SKU-30","F3":"NVMe Array","F4":"SKU-99","F5":"SKU-20"}'::jsonb, '[{"id":"lk-t1","targetCell":"G2","instruction":"Use VLOOKUP to find the Unit Price for SKU in F2 (SKU-30) from A2:D5.","expectedValue":410,"requiredFunctions":["VLOOKUP"],"solutionFormula":"=VLOOKUP(F2, $A$2:$D$5, 3, FALSE)","hint":"Unit Price is in column 3 of A2:D5. Use FALSE for exact match."},{"id":"lk-t2","targetCell":"G3","instruction":"Perform a left-lookup using INDEX and MATCH to find the SKU (Col A) for the product in F3 (NVMe Array).","expectedValue":"SKU-20","requiredFunctions":["INDEX","MATCH"],"solutionFormula":"=INDEX($A$2:$A$5, MATCH(F3, $B$2:$B$5, 0))","hint":"MATCH(F3, $B$2:$B$5, 0) finds row 2, then INDEX($A$2:$A$5, 2) returns SKU-20."},{"id":"lk-t3","targetCell":"G4","instruction":"Use XLOOKUP to lookup F4 (SKU-99) in A2:A5, returning C2:C5, with fallback \"Missing SKU\".","expectedValue":"Missing SKU","requiredFunctions":["XLOOKUP"],"solutionFormula":"=XLOOKUP(F4, $A$2:$A$5, $C$2:$C$5, \"Missing SKU\")","hint":"XLOOKUP takes (lookup_value, lookup_array, return_array, [if_not_found])."},{"id":"lk-t4","targetCell":"G5","instruction":"Use XLOOKUP to return the Warehouse (Col D) for F5 (SKU-20).","expectedValue":"East","requiredFunctions":["XLOOKUP"],"solutionFormula":"=XLOOKUP(F5, $A$2:$A$5, $D$2:$D$5)","hint":"Lookup F5 in A2:A5 and return D2:D5."}]'::jsonb)
on conflict (id) do update set title = excluded.title, tasks = excluded.tasks, initial_cells = excluded.initial_cells;

insert into public.excel_practice_tests (id, title, level, source_ref, description, functions_tested, grid_rows, grid_cols, initial_cells, tasks)
values ('excel-conditional-kpi', 'Conditional Analytics — SUMIF, COUNTIF & AVERAGE', 'Beginner', 'https://excel-practice-online.com/excel-practice-tests/', 'Compute regional revenue totals, deal counts, and commission qualification flags for a SaaS sales pipeline.', '["SUMIF","COUNTIF","AVERAGE","IF"]'::jsonb, 9, 7, '{"A1":"Rep","B1":"Region","C1":"Deal ($)","D1":"Tier","A2":"Arjun","B2":"APAC","C2":18000,"A3":"Maya","B3":"EMEA","C3":32000,"A4":"Liam","B4":"APAC","C4":26000,"A5":"Sofia","B5":"NA","C5":44000,"A6":"Zara","B6":"EMEA","C6":15000,"E1":"Metric","F1":"Formula Cell","E2":"APAC Revenue","E3":"Deals >= 25k","E4":"Avg Deal Size"}'::jsonb, '[{"id":"kpi-t1","targetCell":"F2","instruction":"Calculate total Deal ($) for Region \"APAC\" using SUMIF.","expectedValue":44000,"requiredFunctions":["SUMIF"],"solutionFormula":"=SUMIF(B2:B6, \"APAC\", C2:C6)","hint":"SUMIF(criteria_range, \"APAC\", sum_range)"},{"id":"kpi-t2","targetCell":"F3","instruction":"Count how many deals in C2:C6 are >= 25000 using COUNTIF.","expectedValue":3,"requiredFunctions":["COUNTIF"],"solutionFormula":"=COUNTIF(C2:C6, \">=25000\")","hint":"Pass \">=25000\" as the criteria string inside COUNTIF."},{"id":"kpi-t3","targetCell":"F4","instruction":"Compute the Average deal size across C2:C6 using AVERAGE.","expectedValue":27000,"requiredFunctions":["AVERAGE"],"solutionFormula":"=AVERAGE(C2:C6)","hint":"Use =AVERAGE(C2:C6)."},{"id":"kpi-t4","targetCell":"D4","instruction":"In D4, mark Liam as \"Enterprise\" if C4 >= 25000, else \"Mid-Market\".","expectedValue":"Enterprise","requiredFunctions":["IF"],"solutionFormula":"=IF(C4>=25000, \"Enterprise\", \"Mid-Market\")","hint":"=IF(C4>=25000, \"Enterprise\", \"Mid-Market\")"}]'::jsonb)
on conflict (id) do update set title = excluded.title, tasks = excluded.tasks, initial_cells = excluded.initial_cells;

insert into public.excel_practice_tests (id, title, level, source_ref, description, functions_tested, grid_rows, grid_cols, initial_cells, tasks)
values ('excel-text-cleaning', 'Text & Data Cleaning — TRIM, FIND, LEFT & RIGHT', 'Intermediate', 'https://excel-practice-online.com/excel-practice-tests/', 'Normalize dirty CRM exports: strip extra whitespace, isolate domain names after @, and extract trailing order codes.', '["TRIM","FIND","MID","LEFT","RIGHT","LEN"]'::jsonb, 8, 6, '{"A1":"Raw Entry","B1":"Cleaned","C1":"Domain / Code","A2":"  alex.morgan@stripe.com  ","A3":"ORD-2026-9941","A4":"priya.nair@razorpay.in","A5":"  data   engineering "}'::jsonb, '[{"id":"txt-t1","targetCell":"B2","instruction":"Remove leading and trailing spaces from A2 using TRIM.","expectedValue":"alex.morgan@stripe.com","requiredFunctions":["TRIM"],"solutionFormula":"=TRIM(A2)","hint":"=TRIM(A2) removes outer spaces cleanly."},{"id":"txt-t2","targetCell":"C3","instruction":"Extract the last 4 digits (9941) from A3 (ORD-2026-9941) using RIGHT.","expectedValue":"9941","requiredFunctions":["RIGHT"],"solutionFormula":"=RIGHT(A3, 4)","hint":"Use =RIGHT(A3, 4)."},{"id":"txt-t3","targetCell":"C4","instruction":"Extract the email domain \"razorpay.in\" from A4 dynamically using MID, FIND, and LEN.","expectedValue":"razorpay.in","requiredFunctions":["MID","FIND","LEN"],"solutionFormula":"=MID(A4, FIND(\"@\", A4)+1, LEN(A4))","hint":"Start at FIND(\"@\", A4)+1 and take up to LEN(A4) characters."},{"id":"txt-t4","targetCell":"B5","instruction":"Normalize \"  data   engineering \" in A5 to single-spaced clean text using TRIM.","expectedValue":"data engineering","requiredFunctions":["TRIM"],"solutionFormula":"=TRIM(A5)","hint":"TRIM collapses extra spaces between words too."}]'::jsonb)
on conflict (id) do update set title = excluded.title, tasks = excluded.tasks, initial_cells = excluded.initial_cells;

-- ============================================================================
-- SEED LEADERBOARD & ELARA STARTER MEMORIES
-- ============================================================================
insert into public.leaderboard_entries (id, name, avatar_url, target_role, difficulty, score, interviews_completed, streak_days, badge, company_target)
values
  ('lead_1', 'Sarah Chen', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80', 'SYSTEM_DESIGN', 'SENIOR', 96, 18, 14, 'Architect Elite 🏆', 'Meta'),
  ('lead_2', 'Marcus Vance', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80', 'BACKEND', 'SENIOR', 94, 22, 9, 'Concurrency King ⚡', 'Netflix'),
  ('lead_3', 'Elena Rostova', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80', 'FRONTEND', 'STAFF', 92, 15, 12, 'Web Performance Ace 🚀', 'Vercel'),
  ('lead_4', 'Devon Reed', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80', 'DATA_ENGINEERING', 'MID', 89, 11, 7, 'Pipeline Pro 📊', 'Databricks'),
  ('lead_5', 'Priya Sharma', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80', 'FULLSTACK', 'MID', 87, 9, 6, 'Fullstack Phenom 💎', 'Stripe'),
  ('lead_6', 'Jordan Lee', 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80', 'DEVOPS_CLOUD', 'SENIOR', 86, 14, 5, 'K8s Commander ☸️', 'Google')
on conflict (id) do nothing;

insert into public.elara_memories (id, fact, category)
values
  ('mem_1', 'Prefers minimal white & lavender studio vibe and natural conversational replies', 'preference'),
  ('mem_2', 'Practicing technical interviews & Excel formula mastery on InterviewPulse', 'goal')
on conflict (id) do nothing;
