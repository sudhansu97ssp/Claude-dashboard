import type { Lesson } from '../types/certification';
import { JFS_CORE_JAVA_LESSONS } from './lessonsJfsCoreJava';
import { JFS_SPRING_LESSONS } from './lessonsJfsSpring';

export const JFS_CORE_LESSONS: Record<string, Lesson[]> = {
  'j-d1': JFS_CORE_JAVA_LESSONS,
  'j-d2': JFS_SPRING_LESSONS,
  'j-d3': [
    {
      id: 'j-d3-l1',
      domainId: 'j-d3',
      moduleStep: 25,
      stageLabel: 'Stage 9 · Microservices, Resilience & Event-Driven Kafka',
      prerequisites: ['j-d2-l0a', 'j-d2-l5'],
      title: 'Resilience4j Patterns: Circuit Breaker, Retry, Bulkhead & TimeLimiter',
      durationMinutes: 18,
      summary:
        'Prevent cascading microservice outages with fail-fast circuit breakers, jittered exponential retries, and bulkhead isolation.',
      keyTakeaways: [
        'Retry only idempotent operations and transient failures (502/503/timeouts), NEVER non-idempotent POST payments or 400 validation errors.',
        'Default annotation priority in Resilience4j: Retry -> CircuitBreaker -> RateLimiter -> TimeLimiter -> Bulkhead (verify aspect order config intentionally!).',
        'Use ThreadPool/Semaphore Bulkheads so one slow partner endpoint cannot consume every servlet thread for healthy routes.',
      ],
      deepDive: [
        'When an external payment or ERP service degrades from 50ms to 10s latency, naïve retries amplify traffic 3x ("retry storm") and take down your upstream gateway. Pairing bounded connect/read timeouts with CircuitBreaker opens the circuit cleanly and returns degraded fallback responses.',
        'Understand sliding window modes in Resilience4j: COUNT_BASED (last N calls) vs TIME_BASED (last N seconds), plus exponential backoff with random jitter so thousands of pods do not retry in lockstep ("thundering herd").',
      ],
      pitfalls: [
        'Applying `@Retry` to a `POST /payments` call without an `Idempotency-Key` double-charges users when slow responses succeed server-side after timeout.',
        'Omitting a fallback method signature matching the exact parameter + `Throwable` type triggers runtime `NoSuchMethodException`.',
      ],
      interviewQuestions: [
        {
          question: 'Why must Resilience4j Retry wrap CircuitBreaker carefully, and when do you reject retrying altogether?',
          expectedAnswer:
            'If CircuitBreaker sits *outside* Retry, 3 failed retries count cleanly as 1 logical failure (or inside so repeated failures trip faster—always align `aspectOrder` explicitly). Never retry HTTP 4xx validation errors or un-idempotent mutations.',
        },
      ],
      examTip:
        'Know the 3 CircuitBreaker states (CLOSED -> OPEN -> HALF_OPEN) and failureRateThreshold / slidingWindowSize tuning.',
    },
    {
      id: 'j-d3-l2',
      domainId: 'j-d3',
      moduleStep: 26,
      stageLabel: 'Stage 9 · Microservices, Resilience & Event-Driven Kafka',
      prerequisites: ['j-d3-l1'],
      title: 'Kafka Architecture: Partitions, Consumer Groups, Rebalancing & DLQ',
      durationMinutes: 22,
      summary:
        'Guarantee per-key ordering, scale consumers without duplicate processing, and route poison pills cleanly using non-blocking retry & DLT topics.',
      keyTakeaways: [
        'Kafka guarantees strict ordering ONLY within a single partition—use deterministic keys (e.g., `orderId`) to preserve lifecycle order.',
        'Max active consumers in one Consumer Group equals the topic partition count; extra consumers sit idle.',
        'Route deserialization (`ErrorHandlingDeserializer`) or permanent business errors via Dead Letter Topics (`@RetryableTopic` + `.DLT`) rather than blocking the partition forever.',
      ],
      deepDive: [
        'Spring Kafka offers Non-Blocking Retries (`@RetryableTopic(attempts = "4", backoff = ...)`) so one poisoned message moves to delayed retry/DLT topics instead of halting healthy orders behind it.',
        'Enable `CooperativeStickyAssignor` (default in modern Spring Kafka) to avoid stop-the-world consumer group rebalancing storms during Kubernetes rolling deployments, and pair with static group membership (`group.instance.id`).',
      ],
      pitfalls: [
        'Assuming auto-commit (`enable.auto.commit=true`) gives at-least-once safety—auto-commit fires asynchronously on a timer even BEFORE a batch finishes saving to PostgreSQL (silently losing messages on crash!).',
        'Raising consumer concurrency beyond topic partition count wastes pods with zero throughput gain.',
      ],
      interviewQuestions: [
        {
          question: 'Which three Kafka settings work together for zero-data-loss durable production?',
          expectedAnswer:
            'Producer `acks=all` + `enable.idempotence=true`, plus broker topic `min.insync.replicas=2` (with replication factor 3) so writes acknowledge only after surviving broker replicas flush cleanly.',
        },
      ],
      examTip:
        'Explain why `acks=all`, `enable.idempotence=true`, and `min.insync.replicas=2` work together for zero-data-loss durability.',
    },
    {
      id: 'j-d3-l3',
      domainId: 'j-d3',
      moduleStep: 27,
      stageLabel: 'Stage 9 · Microservices, Resilience & Event-Driven Kafka',
      prerequisites: ['j-d3-l2', 'j-d2-l0b'],
      title: 'Transactional Outbox Pattern, Debezium CDC & Idempotent Consumers',
      durationMinutes: 20,
      summary:
        'Solve the dual-write anomaly between PostgreSQL commits and Kafka event publication cleanly with atomic outbox tables and deduplicated consumers.',
      keyTakeaways: [
        'Calling `repo.save()` then `kafkaTemplate.send()` is NOT atomic—a crash between them causes phantom events or missing messages.',
        'Outbox Pattern writes the domain entity AND an `outbox_events` row in ONE local ACID transaction.',
        'Consumers must be idempotent (`processed_events` deduplication table + unique constraint) because Kafka delivery is at-least-once.',
      ],
      deepDive: [
        'Two-Phase Commit (2PC/XA) does not scale across heterogeneous cloud REST/Kafka/DB systems. Outbox + Debezium CDC (tailing PostgreSQL WAL log asynchronously with sub-10ms lag) or a polling relay using `SELECT ... FOR UPDATE SKIP LOCKED` paired with an idempotent consumer ledger delivers effective exactly-once business processing.',
      ],
      pitfalls: [
        'Running `kafkaTemplate.send().get()` *inside* `@Transactional` holds a Hikari DB connection open across broker latency and still fails if DB commit rolls back afterwards!',
        'Letting `outbox_events` grow forever without retention cleanup or partitioning degrades relay index scans.',
      ],
      examTip:
        'Always mention `SELECT ... FOR UPDATE SKIP LOCKED` if polling the outbox table across multiple horizontal Spring Boot pods.',
    },
    {
      id: 'j-d3-l4',
      domainId: 'j-d3',
      moduleStep: 28,
      stageLabel: 'Stage 9 · Microservices, Resilience & Event-Driven Kafka',
      prerequisites: ['j-d3-l3'],
      title: 'Saga Pattern: Choreography vs Orchestration & Compensating Transactions',
      durationMinutes: 18,
      summary:
        'Coordinate distributed workflows across Order, Inventory, Payment, and Shipping microservices cleanly with idempotent compensating steps.',
      keyTakeaways: [
        'Choreography reacts via domain events across peer services—great for 2–3 simple steps, risky cyclic spaghetti beyond 4+ services.',
        'Orchestration centralizes workflow state & compensating rollbacks cleanly in a coordinator (e.g., Temporal or Spring State Machine).',
        'Every Saga forward step must define an idempotent semantic undo/compensating action (e.g., Refund / ReleaseReservation).',
      ],
      deepDive: [
        'Unlike ACID rollback, Sagas provide eventual consistency where intermediate states (`PENDING_PAYMENT`) are temporarily visible (lacking isolation)—design UI and downstream APIs explicitly around semantic reservations, timeouts, and pivot transactions.',
      ],
      examTip:
        'In Deloitte architecture rounds, justify Orchestration when workflow steps exceed 3–4 services or require strict audit state visibility.',
    },
    {
      id: 'j-d3-l5',
      domainId: 'j-d3',
      moduleStep: 29,
      stageLabel: 'Stage 9 · Microservices, Resilience & Event-Driven Kafka',
      prerequisites: ['j-d3-l4', 'j-d2-l3'],
      title: 'API Gateway, BFF Pattern, Versioning & Idempotency Keys',
      durationMinutes: 16,
      summary:
        'Design resilient REST edge contracts, prevent duplicate POST charges, and evolve APIs cleanly without breaking React clients.',
      keyTakeaways: [
        'Require `Idempotency-Key` headers on payment/order `POST` routes backed by atomic cache/DB state (`IN_PROGRESS` / `COMPLETED` snapshot).',
        'Use Backend-for-Frontend (BFF) aggregation to prevent React SPAs from making 8 chatty microservice round-trips or holding raw OAuth refresh tokens.',
        'Version breaking contracts explicitly (`/api/v1/`, `/api/v2/`) while maintaining additive backward compatibility (new optional fields only).',
      ],
      deepDive: [
        'An idempotency store must validate that a retried key matches the original request payload SHA-256 hash (returning `422` if a client accidentally reuses a key for a different cart) and guard concurrent in-flight duplicates cleanly.',
      ],
      examTip:
        'Distinguish HTTP 409 Conflict (concurrent state/idempotency lock collision) from replaying the cached original 201 Created response.',
    },
  ],
  'j-d4': [
    {
      id: 'j-d4-l6',
      domainId: 'j-d4',
      moduleStep: 30,
      stageLabel: 'Stage 10 · React 18/19, TypeScript & UI Engineering',
      prerequisites: ['j-d2-l4'],
      title: 'UI Engineering: HTML5 Semantics, Responsive CSS, WCAG A11y & Browser Compat',
      durationMinutes: 18,
      summary:
        'Start frontend mastery from rock-solid web standards: semantic HTML5, Flexbox/Grid responsive layouts, keyboard-accessible WCAG 2.1 AA UIs, and cross-browser CSS.',
      keyTakeaways: [
        'Use native semantic HTML (`<button>`, `<nav>`, `<main>`, `<label for>`, `<dialog>`) before adding ARIA—native elements provide keyboard focus & screen-reader roles automatically.',
        'Master CSS Flexbox (1D row/column alignment) vs CSS Grid (2D dashboards with `minmax(0, 1fr)` avoiding grid blowout) and responsive breakpoints with relative `rem` typography.',
        'Protect modals and drawers with focus trapping, `Escape` closing, `aria-labelledby`, `:focus-visible` outlines, and contrast ratios `>= 4.5:1`.',
      ],
      deepDive: [
        'Never delete CSS `:focus` outlines globally (`outline: none`) without replacing with clear `:focus-visible` contrast rings—keyboard accessibility audits fail immediately.',
        'Use `dvh` mobile viewport units rather than `100vh` (Safari mobile address bar overflow bug), Autoprefixer (`browserslist`), and `min-width: 0` on flex children so `text-overflow: ellipsis` actually truncates!',
      ],
      examTip:
        'Contrast `flex: 1` + `min-width: 0` (stops flex child truncation bugs!) and CSS Grid `minmax(240px, 1fr)` responsive layouts.',
    },
    {
      id: 'j-d4-l1',
      domainId: 'j-d4',
      moduleStep: 31,
      stageLabel: 'Stage 10 · React 18/19, TypeScript & UI Engineering',
      prerequisites: ['j-d4-l6'],
      title: 'React Rendering Model, Fiber Reconciliation & Keys Pitfalls',
      durationMinutes: 18,
      summary:
        'Understand virtual DOM / Fiber reconciliation, why array index keys corrupt stateful rows, and avoiding unnecessary subtree re-renders.',
      keyTakeaways: [
        'React triggers re-renders on state updates, context value changes, or parent re-renders unless memoized cleanly.',
        'Using array `index` as `key` on sortable/filterable/deletable lists attaches stale child input state to the wrong items.',
        'Keep state colocation tight and push fast-changing state down to leaf components rather than wrapping root App in volatile context.',
      ],
      deepDive: [
        'During Deloitte React live-coding rounds, candidates often use `key={index}` in editable tables or recreate inline context provider objects (`value={{ user, setUser }}`) on every parent render, forcing every context consumer to re-render unconditionally.',
      ],
      examTip:
        'Wrap shared Context provider values in `useMemo` or split `StateContext` and `DispatchContext` to stop mass consumer re-renders.',
    },
    {
      id: 'j-d4-l2',
      domainId: 'j-d4',
      moduleStep: 32,
      stageLabel: 'Stage 10 · React 18/19, TypeScript & UI Engineering',
      prerequisites: ['j-d4-l1'],
      title: 'Hooks Deep Dive: Stale Closures, useEffect Cleanup & Race Conditions',
      durationMinutes: 20,
      summary:
        'Fix out-of-order fetch races with `AbortController`, use functional state updates, and eliminate derived-state `useEffect` anti-patterns.',
      keyTakeaways: [
        'Async searches inside `useEffect` MUST pass an `AbortController.signal` and abort in cleanup so slow early responses never overwrite newer queries.',
        'Never mirror props/state into redundant state inside `useEffect`—compute derived values directly during render (or `useMemo` if expensive).',
        'Inside intervals or async callbacks with empty `[]` dependencies, read/update state via functional setter `setCount(c => c + 1)` to avoid stale closures.',
      ],
      deepDive: [
        'React docs emphasize "You Might Not Need an Effect": filtering arrays, formatting totals, and resetting via `key={entityId}` belong directly in render or component keys, eliminating double-render flicker and StrictMode double-invoke surprises.',
      ],
      codeExample: {
        title: 'Race-Safe Debounced Fetch Effect',
        language: 'tsx',
        code: `useEffect(() => {
  const controller = new AbortController();
  fetch(\`/api/search?q=\${encodeURIComponent(query)}\`, { signal: controller.signal })
    .then((r) => r.json())
    .then(setResults)
    .catch((err) => {
      if (err.name !== 'AbortError') setError(err);
    });
  return () => controller.abort();
}, [query]);`,
      },
      examTip:
        'Mentioning `AbortController` cleanup + `key` reset over derived `useEffect` immediately signals senior React maturity.',
    },
    {
      id: 'j-d4-l3',
      domainId: 'j-d4',
      moduleStep: 33,
      stageLabel: 'Stage 10 · React 18/19, TypeScript & UI Engineering',
      prerequisites: ['j-d4-l2'],
      title: 'State Management Architecture: TanStack Query vs Redux Toolkit vs Context',
      durationMinutes: 18,
      summary:
        'Separate server-cache synchronization from client UI state in scalable enterprise React + Spring Boot portals.',
      keyTakeaways: [
        'Treat server data (caching, deduplication, background refetch, optimistic rollback, pagination) as **Server State** via TanStack Query / RTK Query rather than manual Redux thunks.',
        'Reserve Redux Toolkit or Zustand for complex cross-route client workflow state (multi-step wizards, undo stacks, WebSocket streams).',
        'Always invalidate related query keys (`queryClient.invalidateQueries`) or apply optimistic updates with `onError` context rollback.',
      ],
      deepDive: [
        'Interviewers test whether you blindly stuff every API response into global Redux stores (writing endless loading/error boilerplate) vs separating Server Cache (React Query) from pure UI state and high-performance forms (`React Hook Form` + `Zod`).',
      ],
      examTip:
        'Explain `staleTime` vs `gcTime` and automatic request deduplication across sibling components sharing identical query keys.',
    },
    {
      id: 'j-d4-l4',
      domainId: 'j-d4',
      moduleStep: 34,
      stageLabel: 'Stage 10 · React 18/19, TypeScript & UI Engineering',
      prerequisites: ['j-d4-l3'],
      title: 'React 18/19 Concurrency, Code Splitting, Virtualization & Web Vitals',
      durationMinutes: 18,
      summary:
        'Keep UI typing responsive with `useTransition`/`useDeferredValue`, `React.lazy` bundles, and `@tanstack/react-virtual` list virtualization.',
      keyTakeaways: [
        '`useTransition` marks heavy filter/tab renders non-urgent so keyboard input stays 60fps responsive.',
        'Virtualize 5,000+ row tables/logs (`@tanstack/react-virtual`) rather than mounting 5,000 DOM rows.',
        'Split route bundles via `React.lazy` + `<Suspense>` wrapped by an `ErrorBoundary` to guard chunk-load failures.',
      ],
      deepDive: [
        'When asked how to diagnose a sluggish React enterprise portal, outline a concrete profiling workflow: React DevTools Profiler flamegraph + Chrome Performance INP/LCP metrics + bundle analyzer before prematurely slapping `useMemo` everywhere.',
      ],
      examTip:
        'Remind interviewers that wrapping cheap primitives in `React.memo` / `useCallback` without stable child props adds overhead for zero benefit.',
    },
    {
      id: 'j-d4-l5',
      domainId: 'j-d4',
      moduleStep: 35,
      stageLabel: 'Stage 10 · React 18/19, TypeScript & UI Engineering',
      prerequisites: ['j-d4-l2', 'j-d2-l3'],
      title: 'TypeScript Patterns, React Testing Library & Frontend Security (XSS/CSRF)',
      durationMinutes: 18,
      summary:
        'Write strict discriminated-union props, behavior-focused RTL tests, and keep auth tokens outside XSS-accessible Web Storage.',
      keyTakeaways: [
        'Never store long-lived refresh/access JWTs in `localStorage` if XSS risk exists—prefer HttpOnly, Secure, SameSite cookies via a BFF.',
        'Avoid `dangerouslySetInnerHTML`; sanitize rich HTML strictly with DOMPurify and enforce Content-Security-Policy headers.',
        'Query elements in React Testing Library by accessible role (`getByRole`, `findByText`) rather than brittle internal state/class selectors.',
      ],
      deepDive: [
        'Deloitte enterprise security audits routinely flag tokens in `localStorage` or unsanitized markdown rendering. Know both frontend protections (React auto-escaping, HttpOnly BFF cookies, CSP) and MSW (Mock Service Worker) for realistic integration tests.',
      ],
      examTip:
        'Contrast `getBy*` (synchronous, throws), `queryBy*` (asserting non-existence), and `findBy*` (async await up to timeout).',
    },
    {
      id: 'j-d4-l7',
      domainId: 'j-d4',
      moduleStep: 36,
      stageLabel: 'Stage 10 · React 18/19, TypeScript & UI Engineering',
      prerequisites: ['j-d4-l4', 'j-d4-l5'],
      title: 'React Build Tooling (Vite/Webpack), Testing & OpenAPI/GraphQL Contracts',
      durationMinutes: 18,
      summary:
        'Configure Vite/Webpack chunks, immutable env vars, Vitest/RTL/Playwright testing, and OpenAPI/GraphQL typed frontend-backend contracts.',
      keyTakeaways: [
        'Vite accelerates dev HMR via native ES Modules and bundles optimized production chunks (`manualChunks` / `codeSplitting`), while Webpack Module Federation still appears in enterprise microfrontends.',
        'Only `VITE_*` / `REACT_APP_*` env vars compile into public client JS—NEVER put secrets in frontend env files; keep container images immutable via relative `/api` routing.',
        'Pair contract-first OpenAPI codegen (`openapi-typescript` / `orval`) or GraphQL (`DataLoader` + depth caps on Spring, typed queries on React) with Vitest + RTL + MSW + thin Playwright E2E smoke tests.',
      ],
      deepDive: [
        'Serve `index.html` with `Cache-Control: no-cache` and content-hashed `/assets/*.js` with `max-age=31536000, immutable` so rolling deploys never suffer stale broken bundle references.',
        'Always verify production bundle sizes to catch accidentally imported monolithic CommonJS modules like full `lodash` or `moment` locales.',
      ],
      examTip:
        'State the Testing Trophy cleanly: static TypeScript/lint -> Vitest + RTL + MSW component integration tests -> Spring Testcontainers -> thin Playwright E2E.',
    },
  ],
  'j-d5': [
    {
      id: 'j-d5-l4',
      domainId: 'j-d5',
      moduleStep: 37,
      stageLabel: 'Stage 11 · Database Engineering, SQL & Redis Performance',
      prerequisites: ['j-d2-l0b'],
      title: 'RDBMS Normalization (1NF–BCNF) vs NoSQL Modeling (MongoDB / DynamoDB)',
      durationMinutes: 18,
      summary:
        'Balance 3NF relational integrity against intentional read denormalization, MongoDB document modeling, and DynamoDB access-pattern design.',
      keyTakeaways: [
        'Normalize OLTP schemas cleanly to **3NF** (atomic attributes, no partial key dependency, no transitive non-key dependency) to eliminate insert/update/delete anomalies.',
        'Denormalize deliberately ONLY for measured read/reporting bottlenecks or immutable historical snapshots (e.g., snapshotting `unit_price_at_purchase` on `order_lines`).',
        'Choose **PostgreSQL + JSONB** for hybrid relational flexibility; pick **MongoDB** (embed bounded 1:few sub-docs; reference unbounded 1:many logs!) or **DynamoDB** (`PK`/`SK` single-table design) for horizontal document/key-value scale.',
      ],
      deepDive: [
        'Beware unbounded array growth inside MongoDB documents (hitting the strict 16MB BSON doc limit and document reallocation churn)—reference unbounded comments/events in separate indexed collections.',
        'In 5-YOE interviews, explain why `unit_price` on an historical invoice row MUST be snapshotted (denormalized copy) rather than merely FK-joined to `products.current_price`: historical invoices must never mutate when tomorrow’s catalog price rises!',
      ],
      examTip:
        'Always give the classic "snapshot historical `price` & `tax_rate` on `order_items`" example when discussing intentional denormalization vs 3NF.',
    },
    {
      id: 'j-d5-l1',
      domainId: 'j-d5',
      moduleStep: 38,
      stageLabel: 'Stage 11 · Database Engineering, SQL & Redis Performance',
      prerequisites: ['j-d5-l4'],
      title: 'B-Tree Composite Indexes, Leftmost Prefix Rule & EXPLAIN ANALYZE',
      durationMinutes: 18,
      summary:
        'Design selective multi-column indexes, covering indexes, and eliminate Seq Scans & slow OFFSET pagination on multi-million row tables.',
      keyTakeaways: [
        'An index `(tenant_id, status, created_at)` accelerates `(tenant_id, status)` and `(tenant_id)` queries, NOT `WHERE status = ?` alone.',
        'Place equality columns BEFORE range columns (`created_at > ?`) in composite indexes so the B-Tree narrows cleanly.',
        'Avoid non-SARGable predicates on indexed columns (`WHERE LOWER(email) = ?` or `YEAR(created_at) = 2026`); use expression/functional indexes or range bounds instead.',
      ],
      deepDive: [
        'When `OFFSET 500000 LIMIT 20` crawls in pagination endpoints, switch to keyset / cursor pagination (`WHERE (created_at, id) < (:ts, :id) ORDER BY created_at DESC, id DESC LIMIT 20`) which executes in constant index-seek time.',
      ],
      examTip:
        'Always mention Keyset Pagination to replace deep `OFFSET` scans in large enterprise transaction tables.',
    },
    {
      id: 'j-d5-l2',
      domainId: 'j-d5',
      moduleStep: 39,
      stageLabel: 'Stage 11 · Database Engineering, SQL & Redis Performance',
      prerequisites: ['j-d5-l1'],
      title: 'ACID Isolation Levels, MVCC Snapshots & Deadlock Prevention',
      durationMinutes: 18,
      summary:
        'Choose Read Committed vs Repeatable Read vs Serializable wisely and eliminate row-lock deadlocks deterministically.',
      keyTakeaways: [
        'PostgreSQL default READ COMMITTED sees committed concurrent writes mid-transaction; REPEATABLE READ uses MVCC snapshot isolation preventing non-repeatable reads.',
        'Deadlocks occur when Tx1 locks Account A then B while Tx2 locks B then A—enforce canonical lock ordering (sort IDs ascending) before `SELECT FOR UPDATE`.',
        'Keep transactions ultra-short—never call external HTTP APIs (Stripe/SMTP) inside an open DB transaction.',
      ],
      deepDive: [
        'Interviewers love combining Spring `@Transactional` with DB locking: holding a transaction across a 3-second REST call pins DB row locks and drains HikariCP under modest load.',
      ],
      examTip:
        'Canonical lock-acquisition ordering (lock smallest ID first) eliminates 2-resource deadlock cycles deterministically.',
    },
    {
      id: 'j-d5-l3',
      domainId: 'j-d5',
      moduleStep: 40,
      stageLabel: 'Stage 11 · Database Engineering, SQL & Redis Performance',
      prerequisites: ['j-d5-l2'],
      title: 'Redis Caching Strategies, Cache Stampede & Eviction Policies',
      durationMinutes: 16,
      summary:
        'Implement Cache-Aside cleanly with TTL jitter, single-flight stampede protection, and post-commit cache invalidation.',
      keyTakeaways: [
        'Cache-Aside reads Redis first, falls back to DB on miss, and populates Redis with bounded TTL + random jitter to prevent simultaneous expiry avalanches.',
        'For hot-key stampedes, coalesce concurrent miss rebuilds with a per-key distributed mutex/single-flight lock.',
        'Configure `maxmemory-policy allkeys-lru` (or `volatile-lru`) explicitly so Redis caches never hit OOM write failures.',
      ],
      deepDive: [
        'Dual updates to DB and Redis can leave stale data during concurrent write/miss races; prefer invalidate-on-write with short TTL safety nets, or Spring `@CacheEvict` + transactional commit hooks (`TransactionSynchronization.afterCommit`).',
      ],
      examTip:
        'Never evict cache *before* the DB transaction commits—a concurrent reader will immediately re-cache stale uncommitted data.',
    },
  ],
};
