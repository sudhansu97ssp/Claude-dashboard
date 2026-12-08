import type { ExamQuestion } from '../types/certification';

export const QUESTIONS_JA4: ExamQuestion[] = [
  // ja-d1: High-Scale Distributed System Design (17 Qs)
  {
    id: 'qja4-01',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-4',
    difficulty: 'Architectural',
    type: 'single',
    scenarioContext: 'An enterprise team builds an **API Webhook & Audit Log Ingestion** system accepting up to 15,000 bursts/sec while guaranteeing zero lost accepted events and fast tenant filtering.',
    prompt: 'Why should the edge REST controller return **`202 Accepted`** right after durable Kafka `acks=all` (or partitioned SQS) append rather than executing full enrichment, DB indexing, and Slack notifications synchronously?',
    options: [
      { id: 'a', text: 'Decoupling edge **ingestion** (fast durable append to Kafka/SQS) from **async processing workers** keeps edge latency `<15ms`, survives downstream DB spikes safely via backpressure, and scales workers independently.', rationale: 'Edge buffering absorbs 10x partner bursts without dropping webhooks or exhausting DB pools.' },
      { id: 'b', text: 'Kafka runs inside PostgreSQL connection pools.', rationale: 'Kafka provides independent sequential log durability.' },
      { id: 'c', text: '`202 Accepted` deletes retry headers.', rationale: 'Tells partner cleanly the event was durably queued.' },
      { id: 'd', text: 'Synchronous Slack notifications speed up HTTP replies.', rationale: 'Third-party Slack HTTP hops add latency and failure coupling.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Buffer-First Ingestion (`202 Accepted` + Kafka/SQS) vs heavy synchronous processing.',
    explanation: 'Separating fast durable ingestion from downstream enrichment/storage transforms brittle spiky workloads into smooth autoscaled consumer pipelines.',
    referenceDoc: 'Cloud Architecture — Queue-Based Load Leveling'
  },
  {
    id: 'qja4-02',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In an **Enterprise Multi-Region Architecture**, why should **Static / CDN React Assets** use global Active-Active edge POPs, while **Financial / Inventory Writes** typically anchor cleanly to a **Single Writer Region** (or sharded home-region per tenant) rather than naive bidirectional Multi-Master SQL replication?',
    options: [
      { id: 'a', text: 'Bidirectional multi-master SQL writes risk write-write update conflicts, split-brain double-spends, and painful conflict resolution—anchoring each tenant/account’s writes to one home region (with cross-region async failover) preserves crisp ACID invariants cleanly.', rationale: 'Geo-partitioning writes per tenant (`EU tenants write eu-central-1`, `US tenants write us-east-1`) satisfies BOTH data residency AND single-leader ACID simplicity!' },
      { id: 'b', text: 'Browsers reject connecting to regional home APIs.', rationale: 'DNS geo-routing / login tenant discovery routes each tenant cleanly to its home regional API.' },
      { id: 'c', text: 'Multi-master PostgreSQL solves `A - B` concurrency conflicts magically with zero latency cost.', rationale: 'Synchronous cross-region consensus incurs 100ms+ RTT per write; async conflict causes split-brain.' },
      { id: 'd', text: 'CDNs cannot cache React bundles regionally.', rationale: 'Immutable React static assets replicate across global CDN POPs trivially.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Geo-Cell / Home-Region Partitioning (`EU -> EU`, `US -> US`) gives single-leader ACID + GDPR residency!',
    explanation: 'Using a lightweight global login/routing directory (`tenant -> homeRegion`) lets each region run clean single-leader ACID PostgreSQL clusters while keeping CDN UI assets global.',
    referenceDoc: 'Cell-Based & Home-Region Multi-Geo Architecture'
  },
  {
    id: 'qja4-03',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When designing a **Top-K Heavy Hitters / Trending Products** analytics feature (e.g., "Top 10 viewed SKUs in the last 1 hour" across 50M events/day) without scanning 50M rows per homepage render:',
    options: [
      { id: 'a', text: 'Stream view increments into Kafka -> Flink/Kafka Streams tumbling/sliding time windows updating a small **Redis Sorted Set (`ZINCRBY` / `ZREVRANGE 0 9`)** (or **Count-Min Sketch + Min-Heap** for massive cardinality), read in `<1ms`.', rationale: 'Incremental windowed aggregation + Redis ZSET serves Top-10 globally in `O(log N)`.' },
      { id: 'b', text: 'Run `SELECT sku, COUNT(*) FROM page_views WHERE ts > NOW() - INTERVAL \'1 hour\' GROUP BY sku ORDER BY 2 DESC LIMIT 10` on live OLTP Postgres per request.', rationale: 'Scanning 50M raw view logs on every homepage visit takes down OLTP Postgres.' },
      { id: 'c', text: 'Compute Top-10 inside React `useEffect` across all user clicks.', rationale: 'Single browser sees only 1 user’s clicks.' },
      { id: 'd', text: 'Sort alphabetically.', rationale: 'Not usage-ranked.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Streaming sliding-window aggregation into Redis Sorted Sets (`ZSET`) / Count-Min Sketch.',
    explanation: 'Maintain rolling 5-minute Redis ZSET buckets (`ZUNIONSTORE` into a 60-minute leaderboard refreshed every minute in background) for clean expiring sliding-window Top-K!',
    referenceDoc: 'System Design — Top-K Heavy Hitters & Sliding Redis ZSETs'
  },
  {
    id: 'qja4-04',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-4',
    difficulty: 'Architectural',
    type: 'single',
    prompt: 'In an **Enterprise Document / Video Transcoding Workflow** (uploading 2GB training videos that take 8 minutes to transcode into HLS adaptive bitrates):',
    options: [
      { id: 'a', text: 'Use **Multipart Pre-Signed S3 Upload** (parallel chunks directly from React with resume on drop) -> S3 ObjectCreated event -> **Chunked DAG Workers (Split -> Transcode segments in parallel -> Manifest Merge)** -> publish CloudFront HLS URL.', rationale: 'Multipart uploads handle unreliable 2GB uploads cleanly, and parallel segment transcoding cuts 40-min jobs down to minutes.' },
      { id: 'b', text: 'Upload the 2GB video synchronously in one single Spring MVC `byte[]` controller request.', rationale: 'Hits ALB body limits, timeouts, and pod OOM immediately.' },
      { id: 'c', text: 'Transcode 2GB videos sequentially inside Tomcat web threads.', rationale: 'Hangs web tier completely.' },
      { id: 'd', text: 'Store raw 2GB MP4s inside Redis strings.', rationale: 'Exhausts Redis cluster RAM immediately.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'S3 Multipart Resumable Direct Upload -> Parallel DAG Media Workers -> CloudFront HLS.',
    explanation: 'Multipart S3 pre-signed uploads let React upload 5–10MB parts concurrently with retry/resume per failed chunk before kicking off async media transcoding.',
    referenceDoc: 'AWS Media & Large-Upload Architecture — S3 Multipart + CloudFront HLS'
  },
  {
    id: 'qja4-05',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why is **Eventual Consistency with Optimistic / Pending UI States** (`PENDING -> CONFIRMED -> FAILED`) essential in React + Microservice architectures rather than forcing loading spinners until every downstream email/warehouse microservice finishes?',
    options: [
      { id: 'a', text: 'Designing React UX explicitly around clean intermediate statuses (`Order Received — Confirming Payment...`, polling/SSE update) improves perceived speed, prevents timeout UX breaks, and matches async Saga reality.', rationale: 'Co-designing async backend Sagas with transparent React status feedback makes systems both faster and far more resilient.' },
      { id: 'b', text: 'Because React prohibits `await fetch()`.', rationale: 'UX responsiveness and Saga reality drive pending states cleanly.' },
      { id: 'c', text: 'Pending states bypass payment authorization.', rationale: 'Capture/settlement still runs reliably via backend workflows before shipping.' },
      { id: 'd', text: 'Users prefer frozen 45-second checkout spinners.', rationale: 'Long blocking spinners drive mobile retry double-taps and cart abandonment.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Aligning backend Saga intermediate states seamlessly with React UX feedback.',
    explanation: 'Embrace async reality directly in UI design: instant confirmation + SSE/polling status badges + clear email receipt once settled.',
    referenceDoc: 'Full-Stack UX — Designing Around Eventual Consistency'
  },
  {
    id: 'qja4-06',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When designing a **Fraud Scoring / Rules Pipeline** on real-time card authorizations (`SLA < 100ms p99`), why do payments teams combine **fast in-memory Redis feature velocity counters** (e.g., `"cards used by this IP in last 10m"`) with async deep investigation queues?',
    options: [
      { id: 'a', text: 'Rolling velocity counters in Redis compute `< 3ms` cleanly within the 100ms authorization SLA, while ambiguous mid-risk transactions route asynchronously to manual review queues without stalling checkout.', rationale: 'Pre-computed real-time Redis counters + tight SLA tiers keep legitimate shoppers fast while blocking obvious velocity abuse.' },
      { id: 'b', text: 'Query 6 months of unindexed historical PostgreSQL logs synchronously inside the 100ms card swipe window.', rationale: 'Exceeds 100ms SLA immediately.' },
      { id: 'c', text: 'Run fraud checks 3 days after shipping the physical item.', rationale: 'High-velocity card fraud drains inventory before Day 3.' },
      { id: 'd', text: 'Trust `"fraudScore": 0` sent from React browser JSON.', rationale: 'Never trust client fraud assertions.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Sub-100ms real-time Redis velocity counters vs deep offline/async case review.',
    explanation: 'Maintain rolling sliding-window velocity features in Redis (plus ML model scoring sidecar/endpoint with strict 40ms timeout fallback) to guarantee checkout SLA.',
    referenceDoc: 'Real-Time Risk Architecture — Low-Latency Velocity Features'
  },
  {
    id: 'qja4-07',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In an **Enterprise Multi-Application SSO Platform** (5 different React apps sharing one login at `auth.corp.com`), how does **Single Sign-Out / Global Logout** invalidate sessions across sibling React apps?',
    options: [
      { id: 'a', text: 'Trigger **OIDC RP-Initiated Logout + Back-Channel Logout** webhooks from Keycloak/Okta/Entra to each app’s BFF -> clearing each app’s server Redis session + short-lived access token lifetimes (`5–10m`).', rationale: 'Back-Channel Logout notifies registered confidential BFFs directly so clearing SSO clears downstream BFF sessions promptly even if tabs weren’t refreshed.' },
      { id: 'b', text: 'Clear `localStorage` strictly on App #1’s browser tab and assume Apps #2–#5 know.', rationale: 'Different origins cannot wipe sibling origins’ `localStorage`!' },
      { id: 'c', text: 'Issue 30-day un-revocable stateless JWTs inside browser URLs.', rationale: 'Cannot revoke cleanly on logout.' },
      { id: 'd', text: 'Restart Kubernetes clusters whenever one user logs out.', rationale: 'Absurd operational disruption.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'OIDC Back-Channel Logout + Confidential BFF Redis session invalidation.',
    explanation: 'Back-Channel Logout cleanly removes server-side BFF sessions across sibling client apps upon centralized IdP sign-out.',
    referenceDoc: 'OpenID Connect Back-Channel Logout Specification'
  },
  {
    id: 'qja4-08',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-4',
    difficulty: 'Core',
    type: 'single',
    prompt: 'Compare **Long Polling**, **WebSockets**, and **Webhooks** cleanly across client-to-server vs server-to-server notification use cases.',
    options: [
      { id: 'a', text: '**Webhooks** excel for **server-to-server** B2B partner notifications (HMAC-signed `POST`); **WebSockets** excel for **bi-directional interactive browser** collaboration/chat; **SSE** fits server-to-browser feeds; **Long Polling** acts as legacy fallback.', rationale: 'Picking the simplest protocol matching directionality & client capabilities avoids brittle custom plumbing.' },
      { id: 'b', text: 'Webhooks work reliably straight from AWS to a user’s private laptop Chrome tab behind home NAT.', rationale: 'Browsers behind NAT/firewalls cannot accept inbound HTTP webhook POSTs from AWS!' },
      { id: 'c', text: 'WebSockets never require heartbeats/ping-pong keepalives through enterprise proxies.', rationale: 'Idle NAT/load balancers drop silent WebSockets unless ping/pong heartbeats run!' },
      { id: 'd', text: 'Long Polling uses UDP multicast.', rationale: 'Long Polling rides standard HTTP requests held open until data or timeout.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Server->Server (`Webhooks`) vs Full-Duplex Browser (`WebSockets`) vs Server->Browser (`SSE`).',
    explanation: 'Clarify browser NAT limitations (no inbound webhooks to browser!) and proxy idle drops (WebSocket ping/pong heartbeats + jittered client reconnect backoff).',
    referenceDoc: 'System Design — Real-Time Communication Protocols'
  },
  {
    id: 'qja4-09',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-4',
    difficulty: 'Architectural',
    type: 'single',
    prompt: 'When designing an **Idempotent Distributed File / Ledger Reconciliation Batch** processing nightly bank settlement files (5M transactions matching internal orders):',
    options: [
      { id: 'a', text: 'Stage the settlement file cleanly into an immutable import batch table keyed by `(file_checksum, external_tx_id)`, stream rows via Spring Batch chunked transactions (`SKIP` invalid lines cleanly to an exception table with exact diagnostics), and handle checkpoint restartability (`JobRepository`) from the last committed chunk on crash.', rationale: 'Spring Batch chunk-oriented processing + restartable `JobRepository` + unique external reference deduplication prevents partial-re-run corruption!' },
      { id: 'b', text: 'Load all 5M records into one ArrayList inside `@Scheduled` inside 1 pod with zero chunking or restart checkpoints.', rationale: 'Pod crash at row 4.9M forces full restart and double-posts settled rows!' },
      { id: 'c', text: 'Delete existing ledger payments before importing.', rationale: 'Destroys audit history.' },
      { id: 'd', text: 'Run all 5M reconciliations sequentially from a React browser click.', rationale: 'Must run securely as scheduled/triggered batch infra.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Spring Batch Chunk Checkpoints (`Restartable`), Idempotent Keys, and Exception Quarantining.',
    explanation: 'Deloitte FinTech platforms lean heavily on restartable chunked batch reconciliation (**Spring Batch** / AWS Glue / Step Functions) ensuring crash at chunk 999 resumes cleanly at chunk 1,000.',
    referenceDoc: 'Spring Batch Architecture — Chunk Processing & Idempotent Restart'
  },
  {
    id: 'qja4-10',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What problem does **Bloom Filter** pre-filtering solve in distributed storage systems (like Cassandra/RocksDB LSM-trees, Chrome Safe Browsing, or Redis miss shields)?',
    options: [
      { id: 'a', text: 'Space-efficient probabilistic membership check answering **"Definitely NOT present"** (zero false negatives!) or "Probably present", skipping wasted disk/DB lookups on missing keys.', rationale: 'LSM-trees check Bloom filters in RAM before reading immutable SSTable files on disk, cutting miss I/O dramatically!' },
      { id: 'b', text: 'Guarantees zero false positives while storing full entity JSON strings.', rationale: 'Bloom filters store compact bit arrays with small tunable false-positive rates and cannot retrieve stored payloads or delete easily (Counting Bloom filters handle deletes).' },
      { id: 'c', text: 'Replaces SQL foreign key integrity.', rationale: 'Cannot enforce relational ACID integrity.' },
      { id: 'd', text: 'Sorts distributed streams chronologically.', rationale: 'Pure set-membership test structure.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Zero false negatives ("Definitely NOT in DB") in tiny RAM footprints.',
    explanation: 'Remember Bloom filter semantics cleanly: *"Possibly yes (verify DB), Definitely NO (skip DB!)"*—ideal for malicious URL checks, duplicate username pre-checks, and Cache Penetration guards.',
    referenceDoc: 'System Design — Bloom Filters in Storage & Caching'
  },
  {
    id: 'qja4-11',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When designing a **Shopping / Enterprise Catalog Service** with frequent product reads (99%) and rare price/description updates (1%), why do **`Versioned Cache Keys` (`sku:123:v42`)** or **`Cache-Aside + Debezium CDC Invalidation`** prevent stale race conditions across regions?',
    options: [
      { id: 'a', text: 'Versioned cache keys are immutable per update (never race-overwritten by slow stale readers!), and **CDC-driven cache invalidation** reacts cleanly to committed DB WAL transactions even when multiple admin/batch writers update PostgreSQL!', rationale: 'Listening to Debezium Postgres WAL changes cleanly evicts/updates Redis even for out-of-band bulk SQL updates that bypassed your app `@CacheEvict`!' },
      { id: 'b', text: 'CDC reads Redis to update PostgreSQL silently.', rationale: 'CDC streams PostgreSQL WAL commits downstream to Kafka/Redis reliably.' },
      { id: 'c', text: 'Versioned cache keys never expire from Redis RAM.', rationale: 'Always keep bounded TTLs + `allkeys-lru` so stale old `v41` keys drop cleanly.' },
      { id: 'd', text: 'Debezium disables JPA transactions.', rationale: 'Reads committed WAL log asynchronously.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Out-of-band DB updates + CDC WAL-driven cache invalidation + immutable versioned keys.',
    explanation: 'Wait—think how impressive this insight is in HLD: *What if a batch import updates `products` in Postgres directly without going through `ProductService`?* Debezium CDC watching Postgres WAL invalidates Redis reliably regardless of which service wrote DB!',
    referenceDoc: 'Distributed Caching — CDC-Driven Cache Invalidation'
  },
  {
    id: 'qja4-12',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In **B2B Document / Multi-Step Approval Portals** (React + Spring Boot), how do you safely enforce **Optimistic Concurrency** when Alice and Bob open the exact same Draft Policy form at 10:00 AM, Alice saves changes at 10:03, and Bob clicks Save at 10:05?',
    options: [
      { id: 'a', text: 'Send entity `version` (via HTTP `ETag` / `If-Match` header or JSON `version` field) when React fetches the draft, pass it back on `PUT`/`PATCH`, enforce `@Version` check in Spring/DB, and reject Bob’s stale overwrite with **`409 Conflict` / `412 Precondition Failed`** showing a clean React diff/reload prompt.', rationale: 'Prevents Bob from silently wiping out Alice’s 10:03 edits ("Last Write Wins" silent data loss).' },
      { id: 'b', text: 'Let Bob overwrite Alice’s edits silently without checking `version`.', rationale: 'Silent Lost Update anomaly!' },
      { id: 'c', text: 'Hold an exclusive PostgreSQL row lock while Alice drinks coffee for 2 hours.', rationale: 'Long database locks across user think-time destroy concurrency and break on browser tab close!' },
      { id: 'd', text: 'Check only React client `useState` without checking DB `@Version`.', rationale: 'Alice and Bob run in separate browsers—client memory cannot detect Alice’s save!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'HTTP `ETag`/`If-Match` + JPA `@Version` -> `409/412` + friendly React merge/refresh UX.',
    explanation: 'Never hold DB locks across human think-time; combine optimistic `@Version` / `ETag` enforcement on the backend with clean conflict resolution UX in React.',
    referenceDoc: 'Web Architecture — ETag & Optimistic Concurrency Control in Forms'
  },
  {
    id: 'qja4-13',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why should **Idempotency Keys** (`POST /api/orders` -> `Idempotency-Key` stored in Redis/Postgres) have a **bounded TTL** (e.g., 24–72 hours) instead of keeping trillions of keys forever?',
    options: [
      { id: 'a', text: 'Client network retry windows span seconds to hours, not decades; bounding TTL (or partitioning `idempotency_keys` by week) caps storage cost and keeps B-Tree lookups blazing fast while covering all realistic retries.', rationale: 'Practical retention hygiene keeps idempotency tables fast indefinitely.' },
      { id: 'b', text: 'UUIDv4 keys repeat every 5 minutes naturally.', rationale: 'Storage/index bloat over multi-year datasets is the real motivation.' },
      { id: 'c', text: 'PostgreSQL deletes tables above 10,000 rows.', rationale: 'Postgres holds billions cleanly, just faster with pruned partitions/TTL.' },
      { id: 'd', text: 'TTL 1 second covers flaky client offline sync.', rationale: '1 second is too short for mobile offline retries; 24–72h covers retries cleanly.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Bounded 24–72h retention on idempotency stores (Redis TTL / partitioned Postgres table).',
    explanation: 'Pair 24–72h idempotency retention with explicit business uniqueness constraints (e.g., unique `cart_checkout_id` or `external_order_ref`) for permanent duplicate prevention.',
    referenceDoc: 'IETF Idempotency-Key Header Draft & Storage Hygiene'
  },
  {
    id: 'qja4-14',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-4',
    difficulty: 'Core',
    type: 'single',
    prompt: 'In distributed **Message Ordering & Causality**, why are **Lamport / Hybrid Logical Clocks (HLC) & Monotonic Sequence IDs** used in distributed databases instead of trusting raw NTP OS wall clocks (`System.currentTimeMillis()`)?',
    options: [
      { id: 'a', text: 'Physical server NTP clocks suffer drift, leap seconds, and sudden backward clock jumps across VMs; logical/per-partition sequence numbers preserve causal happened-before ordering without clock-skew corruption.', rationale: 'Never rely purely on raw wall-clock timestamps from different servers to arbitrate last-writer-wins or strict financial sequence!' },
      { id: 'b', text: 'Java `System.currentTimeMillis()` takes 500ms per call.', rationale: 'Clock skew across distributed nodes—not call speed—breaks ordering.' },
      { id: 'c', text: 'PostgreSQL refuses `TIMESTAMPTZ` columns.', rationale: 'Timestamps remain great for human reporting; use DB sequence / `@Version` / Kafka offset for causal ordering.' },
      { id: 'd', text: 'NTP guarantees microsecond synchronization across AWS regions automatically.', rationale: 'Standard NTP drifts milliseconds to tens of milliseconds cleanly (only specialized hardware like AWS Time Sync / Google TrueTime tightens bounds).' }
    ],
    correctOptionIds: ['a'],
    nudge: 'NTP clock drift & backward jumps across nodes vs DB `@Version`/Kafka offsets/HLC.',
    explanation: 'In microservices, reconcile concurrent updates using monotonic `@Version` or partition offsets rather than assuming `Server B`’s clock never ran 80ms behind `Server A`.',
    referenceDoc: 'Designing Data-Intensive Applications — Clocks, Drift & Ordering'
  },
  {
    id: 'qja4-15',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-4',
    difficulty: 'Architectural',
    type: 'single',
    prompt: 'When designing a **High-Throughput URL Shortener / Redirect Service** (`50,000 Read RPS` vs `500 Write RPS`), how do you scale reads without hitting PostgreSQL on every redirect click while STILL recording click analytics accurately?',
    options: [
      { id: 'a', text: 'Serve redirect targets directly from **Edge CDN / Global Redis Cache** (`302 Found` with short/no browser cache if tracking clicks, `< 5ms` RTT) and emit click events asynchronously via batched ring-buffer -> **Kafka -> ClickHouse analytics** (zero synchronous DB writes on redirect!).', rationale: 'Decoupling analytics capture off the redirect critical path keeps click latency `<10ms` under massive spikes.' },
      { id: 'b', text: 'Run `UPDATE links SET clicks = clicks + 1 WHERE code = ?` synchronously inside PostgreSQL on all 50,000 read redirects/sec!', rationale: 'Turning read redirects into hot-row SQL `UPDATE`s on viral links melts PostgreSQL with row-lock contention instantly!' },
      { id: 'c', text: 'Return `301 Moved Permanently` with `max-age=31536000` when per-click analytics are strictly required.', rationale: '`301` makes browsers cache the destination permanently, bypassing your server completely on repeat clicks—missing analytics!' },
      { id: 'd', text: 'Send an email per click.', rationale: 'Non-scalable.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Never put a synchronous SQL `UPDATE clicks = clicks + 1` on a hot 50k RPS read path (`301` vs `302`)!',
    explanation: 'Spot that hot-row write amplification trap immediately: cache lookups in Redis, push click logs asynchronously to Kafka, and choose `302` (analytics/mutable targets) vs `301` (max browser caching, zero repeat analytics).',
    referenceDoc: 'System Design — Scaling Viral Redirects & Async Analytics'
  },
  {
    id: 'qja4-16',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In an **AI / Search / Analytics Enterprise Portal** integrating **Spring AI / LLM APIs** cleanly into existing Java + React microservices without blocking Tomcat threads or leaking tenant data:',
    options: [
      { id: 'a', text: 'Isolate AI orchestration behind a Spring service enforcing strict tenant ACL pre-filters on RAG queries, stream tokens cleanly to React via **SSE (`Flux<ServerSentEvent>`)** / Virtual Threads, enforce per-tenant Redis token/budget quotas, and cache static system prompt prefixes.', rationale: 'Applies identical 5-YOE production discipline—tenant ACLs, non-blocking SSE streaming, rate/cost quotas, timeouts, and observability—to AI endpoints.' },
      { id: 'b', text: 'Call OpenAI/Anthropic directly from React client code with your company API key inside `VITE_API_KEY`.', rationale: 'Exposes your paid enterprise API key to every browser visitor and leaks raw prompts!' },
      { id: 'c', text: 'Hold open synchronous JDBC database transactions during a 15-second streaming LLM call.', rationale: 'Starves HikariCP.' },
      { id: 'd', text: 'Skip timeouts and budget caps on external AI calls.', rationale: 'Allows runaway loops and unbounded bills.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Server-side AI BFF + pre-filtered tenant ACLs + SSE streaming + Redis token budgets (never `VITE_API_KEY`!).',
    explanation: 'Deloitte increasingly probes Java + React engineers on adding safe GenAI/RAG workflows into enterprise systems—apply SSE streaming, server-side secret custody, and pre-filtered RAG ACLs.',
    referenceDoc: 'Spring AI & Enterprise GenAI Integration Architecture'
  },
  {
    id: 'qja4-17',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-4',
    difficulty: 'Core',
    type: 'single',
    prompt: 'What is the difference between **Vertical Scaling**, **Horizontal Scaling**, and **Database Read/Write Splitting**, and in what pragmatic sequence should a 5-YOE team apply them when PostgreSQL hits 80% CPU?',
    options: [
      { id: 'a', text: 'First **Optimize Queries & Indexes** (`pg_stat_statements`, N+1 fixes, Redis cache-aside—often 10x cheaper!) -> **Vertical Scale** RDS tier cleanly if needed -> **Offload Reads** via Read Replicas -> **Functional Partitioning / Sharding** only when write IOPS/storage truly outgrow single primary.', rationale: 'Don’t jump to complex database sharding before fixing missing indexes, N+1s, and read-replica offloading!' },
      { id: 'b', text: 'Immediately shard PostgreSQL across 16 shards before checking `EXPLAIN ANALYZE` for missing indexes.', rationale: 'Premature sharding introduces huge distributed complexity to hide a simple missing index.' },
      { id: 'c', text: 'Always add more Kubernetes Spring pods even when PostgreSQL CPU is 100% saturated.', rationale: 'Adding more app pods only hammers an already overloaded DB with more Hikari connections!' },
      { id: 'd', text: 'Switch from PostgreSQL to CSV files on S3 for OLTP orders.', rationale: 'Loses ACID transactions and indexing.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Fix SQL/N+1/Indexes -> Redis Cache -> Vertical Scale / Read Replicas -> Partition/Shard last.',
    explanation: 'Remember that scaling Spring pods *without* fixing DB bottlenecks makes outages worse—optimize queries, index, cache, and split reads before sharding.',
    referenceDoc: 'Scalability Playbook — Pragmatic Database Scaling Order'
  },

  // ja-d2: Cloud, Docker, Kubernetes & CI/CD (13 Qs)
  {
    id: 'qja4-18',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When troubleshooting a **Kubernetes Service (`ClusterIP`) -> Pod** networking bug where requests work inside `curl localhost:8080` inside the container (`kubectl exec`) YET time out from external traffic or sibling pods:',
    options: [
      { id: 'a', text: 'Verify Spring Boot binds `0.0.0.0` (default) rather than `127.0.0.1` loopback, inspect `kubectl get endpoints <svc>` to confirm pod selector labels & readiness probes match `targetPort`, and check `NetworkPolicy` allow rules.', rationale: 'Empty `kubectl get endpoints` immediately reveals either a label-selector typo, mismatched `targetPort`, or failing `readinessProbe`!' },
      { id: 'b', text: 'Recompile Maven JAR with `-Xdebug`.', rationale: 'Local `localhost:8080` worked, proving the app runs—Service selector/port/readiness/NetworkPolicy wiring is the bug.' },
      { id: 'c', text: 'Change `ClusterIP` to `LoadBalancer` on every internal database.', rationale: 'Exposes internal databases publicly!' },
      { id: 'd', text: 'Disable `readinessProbe` forever.', rationale: 'Fix the failing readiness dependency instead of blinding K8s.' }
    ],
    correctOptionIds: ['a'],
    nudge: '`kubectl get endpoints <service>` + selector label/port match + `0.0.0.0` bind + `NetworkPolicy`.',
    explanation: 'Checking `kubectl get endpoints` / `EndpointSlice` is step #1 for every Kubernetes connectivity issue.',
    referenceDoc: 'Kubernetes Debugging — Debugging Services & Endpoints'
  },
  {
    id: 'qja4-19',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In **AWS ECS Fargate vs AWS EKS (Kubernetes) vs AWS Lambda** for hosting a suite of 8 Spring Boot 3 microservices + React portal at Deloitte:',
    options: [
      { id: 'a', text: 'Choose **ECS Fargate** for lean AWS-native container teams wanting low ops overhead without managing Kubernetes control planes/CNI/upgrades; choose **EKS** when multi-cloud portability, complex service mesh/ArgoCD GitOps ecosystem, or large platform teams exist; reserve **Lambda** (+ SnapStart/CRaC) for spiky event-driven glue rather than heavy stateful JVM monoliths.', rationale: 'Matching orchestration weight to team ops maturity avoids unnecessary K8s platform tax for small teams.' },
      { id: 'b', text: 'Always insist on self-managed kubeadm Kubernetes on bare EC2 for a 3-developer startup.', rationale: 'Massive operational overhead compared to ECS Fargate or managed EKS.' },
      { id: 'c', text: 'Deploy a 600MB Hibernate ORM monolith onto 128MB AWS Lambda without SnapStart for latency-sensitive synchronous checkout APIs.', rationale: 'Severe JVM cold-start latency spikes unless tuned carefully (or using containers).' },
      { id: 'd', text: 'Fargate forces manual patching of underlying EC2 OS kernels.', rationale: 'AWS Fargate manages host OS patching serverless-style.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Pragmatic compute tier selection: ECS Fargate (lean AWS) vs EKS (rich GitOps/portability) vs Lambda (spiky events).',
    explanation: 'Consulting clients respect architects who weigh *total engineering + operational cost* when comparing ECS Fargate vs EKS vs Lambda.',
    referenceDoc: 'AWS Container Strategy — ECS Fargate vs EKS vs Lambda'
  },
  {
    id: 'qja4-20',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why should **Helm Charts / Kustomize** parameterize Kubernetes environments (`dev`, `staging`, `prod`) using shared base templates + minimal environment value overlays instead of copy-pasting three divergent 800-line YAML folders?',
    options: [
      { id: 'a', text: 'Prevents environment drift where a critical security header, probe timeout, or `MaxRAMPercentage` fix applied to `staging` is accidentally forgotten in `prod`.', rationale: 'DRY overlays (`Kustomize` / `Helm` base + `values-prod.yaml`) keep config parity tight while isolating replicas, ingress hosts, and DB endpoints.' },
      { id: 'b', text: 'Kustomize compiles Java Maven plugins.', rationale: 'Manages declarative Kubernetes manifest composition.' },
      { id: 'c', text: 'Helm allows committing raw prod DB passwords plainly in `values-prod.yaml` safely.', rationale: 'NEVER store raw secrets in Helm `values.yaml`—reference Vault/AWS Secrets Manager via External Secrets Operator!' },
      { id: 'd', text: 'Copy-pasting YAML guarantees zero drift.', rationale: 'Copy-pasted folders drift inevitably.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Environment parity via DRY Helm/Kustomize base + overlays (without plaintext secrets!).',
    explanation: 'Keep probes, `securityContext`, and resource structures consistent in shared templates while tuning only replica counts, hostnames, and externalized secret refs per environment.',
    referenceDoc: 'GitOps Manifest Management — Helm & Kustomize Overlays'
  },
  {
    id: 'qja4-21',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When configuring **Kubernetes ConfigMap / Secret updates**, why does updating a key inside a mounted ConfigMap or Secrets Manager secret NOT automatically update a Spring Boot pod’s Java `@Value` strings unless handled explicitly?',
    options: [
      { id: 'a', text: 'Environment variables (`envFrom`) freeze at container startup (`PID 1`), and Spring `@Value` fields bind once at context boot! Trigger controlled rolling restarts on config hash change (`Reloader` / Helm `checksum/config` annotation) OR use mounted volume reloads + `@RefreshScope` / Secrets SDK caching.', rationale: 'Adding `checksum/config: {{ include ... | sha256sum }}` in Helm pod annotations guarantees clean zero-downtime rolling reloads whenever config changes!' },
      { id: 'b', text: 'Linux kernel hot-patches JVM static strings immediately on `kubectl edit configmap`.', rationale: 'Process `environ` never updates dynamically after `execve`!' },
      { id: 'c', text: 'Spring Boot exits with code 137 whenever a ConfigMap changes.', rationale: 'Running pods keep stale old values until restarted or explicitly refreshed.' },
      { id: 'd', text: 'Kubernetes deletes all deployments on ConfigMap save.', rationale: 'Requires pod template annotation change (`checksum/config`) or reloader controller.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Process `env` freezes at boot -> Helm `checksum/config` rolling restart / Stakater Reloader / `@RefreshScope`.',
    explanation: 'Remember that `envFrom` env vars stay frozen for the container’s lifetime; triggering a clean rolling restart via ConfigMap content-hash annotations avoids silent half-configured pods!',
    referenceDoc: 'Kubernetes & Spring Boot — ConfigMap Reload & Checksum Rolling Updates'
  },
  {
    id: 'qja4-22',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-4',
    difficulty: 'Core',
    type: 'single',
    prompt: 'What is the purpose of **Container Image Signing & Provenance Attestation (`Cosign` / Sigstore / AWS Signer)** inside hardened enterprise CI/CD pipelines?',
    options: [
      { id: 'a', text: 'Cryptographically proves the Kubernetes-deployed container digest was genuinely built by your trusted CI workflow (and not tampered with in the registry), enforced at admission time via **Kyverno / OPA Gatekeeper**.', rationale: 'Supply-chain provenance stops unauthorized unsigned images from ever scheduling onto prod nodes.' },
      { id: 'b', text: 'Shrinks Docker image file size by 80%.', rationale: 'Provides cryptographic authenticity/attestation, not compression.' },
      { id: 'c', text: 'Eliminates unit tests.', rationale: 'Complements CI testing before signing.' },
      { id: 'd', text: 'Encrypts React CSS classes.', rationale: 'Attests OCI container image integrity.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'CI artifact signing (`Cosign`) + Kubernetes Admission Policy (`Kyverno`/`OPA`) verification.',
    explanation: 'SLSA / Supply-Chain security pairs OIDC keyless `cosign sign` in GitHub Actions with cluster admission verification rejecting unsigned/untrusted container digests.',
    referenceDoc: 'Supply Chain Security — Sigstore Cosign & Kubernetes Admission Policies'
  },
  {
    id: 'qja4-23',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why should an enterprise **Kubernetes `Ingress` / API Gateway** enforce sensible **Request Body Size (`client_max_body_size` / WAF payload cap)** and **Header Buffer Limits**?',
    options: [
      { id: 'a', text: 'Rejects oversized multi-hundred-MB malicious JSON/XML floods cleanly at the edge proxy before burning Spring Boot heap/Jackson parsing threads (`413 Payload Too Large`), routing legitimate large uploads directly via pre-signed S3 URLs.', rationale: 'Edge payload caps prevent memory/CPU DoS while direct S3 uploads handle legitimate large files safely.' },
      { id: 'b', text: 'Setting `client_max_body_size 1GB` on JSON API gateways protects heap best.', rationale: 'Letting unauthenticated callers stream 1GB JSON bodies into Spring Jackson causes instant pod OOMs!' },
      { id: 'c', text: 'Blocks GET requests cleanly.', rationale: 'Applies to upload/POST/PUT request bodies.' },
      { id: 'd', text: 'Replaces OAuth2 authentication.', rationale: 'Edge DoS protection complementing authentication.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Edge `413 Payload Too Large` protection on JSON APIs + S3 pre-signed URLs for large blobs.',
    explanation: 'Keep normal JSON API body limits tight (e.g., `1–2 MB`) at WAF/Ingress/Gateway and direct big documents straight to S3 pre-signed URLs.',
    referenceDoc: 'API Edge Hardening — Request Size Caps & Slowloris Defense'
  },
  {
    id: 'qja4-24',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When troubleshooting a slow **React Vite Production Site** hosted on AWS S3 + CloudFront where `main-vendor.js` downloads slowly on 3G mobile, which two quick build/CDN wins improve load times most?',
    options: [
      { id: 'a', text: 'Verify **Brotli (`br`) / Gzip compression** is enabled on CloudFront, split heavy routes/charts cleanly via `React.lazy` + `manualChunks` keeping chunks `<250–400KB`, and strip huge accidentally bundled locales/dev libraries.', rationale: 'Brotli shrinks JS ~20% smaller than gzip and lazy route chunks minimize critical-path JS parse/execute time.' },
      { id: 'b', text: 'Bundle all 50 dashboard pages, PDF.js, and Monaco Editor eagerly into one 6MB `app.js` file with no compression.', rationale: 'Kills mobile LCP/TTI cleanly.' },
      { id: 'c', text: 'Serve unminified `.tsx` source files directly in prod.', rationale: 'Always serve production-minified Vite chunks.' },
      { id: 'd', text: 'Set `Cache-Control: no-store` on all static JS/CSS/fonts.', rationale: 'Disables browser & CDN caching on static assets.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'CloudFront Brotli compression + `React.lazy` route splits + `manualChunks` bundle hygiene.',
    explanation: 'Pair CloudFront automatic Brotli compression + `immutable` chunk caching with Vite `rollupOptions.output.manualChunks` and lazy route splits.',
    referenceDoc: 'Web Performance — CloudFront Brotli + Vite Code Splitting'
  },
  {
    id: 'qja4-25',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In an **AWS RDS PostgreSQL** production cluster, what operational surprise occurs if **Automated Minor Version Upgrades** OR **Storage Autoscaling** are misconfigured, OR **FreeableMemory / Disk Queue Depth** isn’t alerted?',
    options: [
      { id: 'a', text: 'Running out of RDS EBS storage flips PostgreSQL read-only or crashes WAL writes (alert at 80% disk + enable storage autoscaling cleanly); apply minor/OS patches strictly inside approved **maintenance windows** in Multi-AZ staging -> prod order.', rationale: 'Exhausting WAL/data disk halts an entire enterprise immediately; proactive 75–80% alerts + staged maintenance windows protect uptime.' },
      { id: 'b', text: 'PostgreSQL expands RDS storage automatically past account quotas instantaneously with zero alerts needed.', rationale: 'AWS RDS storage autoscaling actually has a 6-hour cooldown between scale events and stops at `max_allocated_storage`!' },
      { id: 'c', text: 'Unbounded table bloat from missing `autovacuum` shrinks disk usage.', rationale: 'Dead tuples inflate disk usage unless tuned cleanly.' },
      { id: 'd', text: 'Minor version patches never reboot RDS instances.', rationale: 'Security/engine upgrades require brief Multi-AZ failover/reboot during maintenance windows.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'RDS disk alerts (`80%`), storage autoscaling cooldown nuance, and staged maintenance windows.',
    explanation: 'Remember RDS Storage Autoscaling’s cooldown limit (`6 hours`): if a runaway script balloons WAL/temp files fast, monitor `FreeStorageSpace` proactively!',
    referenceDoc: 'AWS RDS Operations — Storage Autoscaling & Maintenance Windows'
  },
  {
    id: 'qja4-26',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-4',
    difficulty: 'Core',
    type: 'single',
    prompt: 'Why should **Database Connection Strings** in cloud Kubernetes deployments prefer **TLS Verified (`sslmode=verify-full`)** or **AWS IAM Database Authentication** over plain `sslmode=disable` inside VPCs?',
    options: [
      { id: 'a', text: 'Enforces encrypted in-transit DB sessions (required by HIPAA/PCI/SOC2) with server CA verification (`verify-full` stops intra-VPC MITM spoofing), and IAM DB auth swaps static passwords for 15-minute rotating STS tokens.', rationale: 'Encrypting App -> DB hops satisfies compliance and eliminates long-lived static DB passwords where IAM auth fits (note: watch IAM auth’s ~200 new-conn/sec limit—great with long-lived Hikari pools, watch high churn!).' },
      { id: 'b', text: '`sslmode=verify-full` converts SQL into GraphQL.', rationale: 'Verifies PostgreSQL server TLS certificate chain and hostname strictly.' },
      { id: 'c', text: 'Inside one AWS VPC, plain unencrypted DB credentials never trigger audit findings.', rationale: 'Big-4 security audits flag `sslmode=disable` consistently.' },
      { id: 'd', text: 'IAM DB tokens work for 10 years without refresh.', rationale: 'IAM tokens expire every 15 minutes (fine for long-lived pooled connections or custom Hikari credential refresh).' }
    ],
    correctOptionIds: ['a'],
    nudge: 'PostgreSQL `sslmode=verify-full` + AWS RDS IAM auth / rotating Secrets Manager.',
    explanation: 'Distinguish `sslmode=require` (encrypts wire, skips CA/hostname verification) from **`sslmode=verify-full`** (encrypts AND verifies server identity!).',
    referenceDoc: 'PostgreSQL JDBC Docs — SSL Modes & IAM DB Authentication'
  },
  {
    id: 'qja4-27',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When configuring **Maven / Gradle Dependency Management** across 15 Spring Boot microservices in an enterprise organization, what solves "works on Service A’s Spring/Jackson version, crashes on Service B" drift?',
    options: [
      { id: 'a', text: 'Centralize aligned versions inside a shared **Platform BOM (`dependencyManagement` / Gradle Version Catalog `libs.versions.toml`)** inheriting `spring-boot-dependencies` + vetted internal starter versions, enforced via Maven Enforcer (`banDuplicateClasses`, convergence checks).', rationale: 'A company BOM keeps Jackson, Netty, OpenTelemetry, and Spring Boot aligned consistently without fragile parent-POM rigidity.' },
      { id: 'b', text: 'Copy-paste 120 random `<version>` overrides independently in each repo.', rationale: 'Produces dependency conflicts and CVE lag across teams.' },
      { id: 'c', text: 'Use `-DskipTests` and dynamic `LATEST` snapshot versions in production builds.', rationale: 'Never depend on mutable `-SNAPSHOT` or unpinned versions in prod!' },
      { id: 'd', text: 'Commit compiled `.jar` files directly into every repo’s `src/` folder.', rationale: 'Breaks artifact governance and security scanning.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Shared Platform BOM (`<dependencyManagement>` / `libs.versions.toml`) + Maven Enforcer.',
    explanation: 'Using an internal BOM + Maven Enforcer (`dependencyConvergence`) catches conflicting transitive Netty/Jackson versions at build time rather than `NoSuchMethodError` at runtime.',
    referenceDoc: 'Enterprise Java Build Engineering — BOMs & Maven Enforcer'
  },
  {
    id: 'qja4-28',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What happens in **Kubernetes** if a CronJob / batch Spring Boot container completes its work (`Job` pod), YET leaves a sidecar container (like Istio `istio-proxy` or Cloud SQL Proxy) running forever?',
    options: [
      { id: 'a', text: 'The Job stays permanently stuck in **`NotReady` / `Running`** and never terminates cleanly! Use Kubernetes **Native Sidecars (`initContainers` with `restartPolicy: Always` in K8s 1.29+)** or explicitly signal the sidecar shutdown endpoint (`/quitquitquit`) on batch job completion.', rationale: 'Classic Kubernetes sidecar lifecycle bug on batch `Job`/`CronJob` workloads—fixed cleanly by K8s 1.29+ Native Sidecars!' },
      { id: 'b', text: 'Kubernetes automatically kills all sidecars the instant the main app returns.', rationale: 'Traditional sidecars in `spec.containers` keep the Pod alive indefinitely!' },
      { id: 'c', text: 'Istio converts `CronJob` into a `StatefulSet`.', rationale: 'Does not convert resource types.' },
      { id: 'd', text: 'Sidecars only run in `dev`.', rationale: 'Mesh proxies inject into batch namespaces too unless configured cleanly.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Kubernetes 1.29+ Native Sidecars (`initContainers` + `restartPolicy: Always`) vs stuck `Job` pods.',
    explanation: 'Kubernetes 1.29+ Native Sidecars solve both startup ordering (proxy ready *before* Spring Boot connects to DB!) and clean CronJob teardown automatically.',
    referenceDoc: 'Kubernetes 1.29+ Docs — Native Sidecar Containers'
  },
  {
    id: 'qja4-29',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why should **Docker containers running Java** avoid using legacy **Alpine Linux (`musl libc`)** blindly for memory-sensitive / JNI-heavy workloads unless explicitly tested, preferring **Debian Bookworm Slim / Ubuntu / Eclipse Temurin Jammy / Distroless (`glibc`)**?',
    options: [
      { id: 'a', text: 'Alpine `musl libc` can hit subtle DNS resolver differences (`ndots` / musl UDP/TCP DNS), native JNI library incompatibilities (Netty native epoll, Chromium/PDF/crypto libs needing `glibc`), and smaller default thread stacks—unless specifically validated with Alpine JRE builds.', rationale: 'Standard `eclipse-temurin:21-jre-jammy` or Google `distroless/java21-debian12` gives reliable glibc compatibility with slim minimal CVE footprints.' },
      { id: 'b', text: 'Alpine Linux refuses to run Java bytecode.', rationale: 'Temurin ships Alpine musl JDKs, yet `glibc`-based slim/distroless images avoid subtle DNS/JNI production surprises cleanly.' },
      { id: 'c', text: '`distroless` ships 2GB of Python compilers.', rationale: '`distroless` omits package managers and shells completely (~150MB minimal!).' },
      { id: 'd', text: 'Alpine runs Windows `.exe` binaries natively.', rationale: 'Linux container only.' }
    ],
    correctOptionIds: ['a'],
    nudge: '`musl` vs `glibc` JNI/DNS compatibility -> Eclipse Temurin slim or `distroless/java21`.',
    explanation: 'Using `gcr.io/distroless/java21-debian12:nonroot` (or UBI minimal / Temurin `jre-jammy`) gives enterprise security teams tiny CVE counts + zero `musl` DNS/JNI surprises.',
    referenceDoc: 'Container Base Images — Distroless / Jammy vs Alpine musl Caveats'
  },
  {
    id: 'qja4-30',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-4',
    difficulty: 'Core',
    type: 'single',
    prompt: 'In **Enterprise Backup & Restore Drills**, why does AWS/DevOps best practice insist on **Periodic Automated Restore Verification** in an isolated sandbox rather than assuming green "Backup Snapshot Completed" emails mean you can recover?',
    options: [
      { id: 'a', text: 'Untested backups frequently fail during real Sev-1 disasters due to missing KMS key permissions across accounts, corrupted WAL chains, missing S3 replication, or slow 6-hour restore times exceeding the 30-minute RTO SLA!', rationale: 'An untested backup is merely hope; regular automated restore drills verify both integrity and real RTO timing.' },
      { id: 'b', text: 'Restoring backups in a sandbox deletes production RDS.', rationale: 'Isolated sandbox restore tests touch zero production instances.' },
      { id: 'c', text: 'RDS snapshots automatically verify Flyway app logins.', rationale: 'Only an actual restored DB + app boot check confirms full recovery readiness.' },
      { id: 'd', text: 'Backups encrypt themselves into unreadable noise intentionally.', rationale: 'KMS CMK key access across DR accounts must be tested cleanly.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Untested backups != recoverable backups (verify KMS cross-region access & actual RTO duration!).',
    explanation: 'Also copy encrypted RDS/S3 backups to a separate secondary DR account/vault with immutable Object Lock against ransomware/rogue-admin deletion!',
    referenceDoc: 'AWS Reliability Pillar — Backup Restore Drills & Cross-Account Vaults'
  },

  // ja-d3: Enterprise Security, OAuth2/OIDC & Compliance (11 Qs)
  {
    id: 'qja4-31',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-4',
    difficulty: 'Architectural',
    type: 'single',
    prompt: 'When implementing **CORS** on a Spring Boot backend called by a React SPA, why is **CORS NEVER an authentication or server security mechanism** against unauthorized API clients?',
    options: [
      { id: 'a', text: 'CORS is enforced strictly by **web browsers** to stop malicious websites from reading cross-origin responses; attackers using `curl`, Postman, Python, or custom servers ignore CORS headers completely—so JWT auth, RBAC, and CSRF protections remain 100% mandatory!', rationale: 'Never confuse browser same-origin policy (CORS) with backend authentication/authorization.' },
      { id: 'b', text: 'CORS blocks `curl` and Postman requests automatically at Tomcat.', rationale: 'Non-browser HTTP clients completely ignore `Origin` / `Access-Control-Allow-Origin` headers!' },
      { id: 'c', text: 'CORS disables SQL injection.', rationale: 'Unrelated to SQLi.' },
      { id: 'd', text: 'Preflight `OPTIONS` requests verify user passwords.', rationale: 'Preflights check browser permission to issue non-simple cross-origin methods/headers.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'CORS protects browsers from rogue websites—`curl`/scripts ignore CORS completely!',
    explanation: 'Also never blindly mirror the incoming `Origin` header directly into `Access-Control-Allow-Origin` alongside `Allow-Credentials: true`—that lets `evil.com` steal authenticated responses in the browser!',
    referenceDoc: 'MDN & PortSwigger — CORS Misconfigurations & Trust Boundaries'
  },
  {
    id: 'qja4-32',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What security gap opens if a Spring Boot backend disables **`CSRF`** globally even though authentication STILL relies on a browser cookie (`SESSION` or `auth_cookie`), arguing *"Well, it is a JSON REST API!"*?',
    options: [
      { id: 'a', text: 'Browsers attach cookies automatically on cross-site `fetch(..., { method: "POST", credentials: "include" })` or HTML `<form enctype="text/plain">` submissions! Even JSON endpoints using cookie authentication remain vulnerable to CSRF unless guarded by `SameSite` + explicit CSRF tokens (`X-XSRF-TOKEN`) or custom non-cookie `Authorization: Bearer` headers.', rationale: 'The rule is crystal clear: **Cookie auth = CSRF protection REQUIRED**; **Non-cookie Bearer header = CSRF not needed**.' },
      { id: 'b', text: 'Browsers never attach cookies on cross-site `POST` requests.', rationale: 'Simple requests and `credentials: "include"` attach cookies unless `SameSite=Strict/Lax` blocks them!' },
      { id: 'c', text: 'Checking `Content-Type: application/json` in Spring alone blocks `<form enctype="text/plain">` completely with zero CORS preflight.', rationale: 'Note: `<form>` `text/plain` sends JSON-looking strings *without* preflight if controllers don’t enforce strict `consumes = application/json`—still, real CSRF tokens + `SameSite=Lax` are mandatory defense-in-depth!' },
      { id: 'd', text: 'CSRF tokens leak passwords to third parties.', rationale: 'Double-submit / synchronizer CSRF tokens prevent cross-site state forgery.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Auth relies on browser cookies -> Keep CSRF protection enabled!',
    explanation: 'Pair `SameSite=Lax`, `HttpOnly`, `Secure` BFF session cookies with Spring Security’s `SpaCsrfTokenRequestHandler` (`X-XSRF-TOKEN`) so both SSO redirects and API CSRF protection work seamlessly.',
    referenceDoc: 'OWASP Cross-Site Request Forgery (CSRF) Prevention'
  },
  {
    id: 'qja4-33',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In **Spring Data JPA / Native SQL**, why does `@Query("SELECT u FROM User u WHERE u.name = :name")` protect against SQL Injection whereas `@Query("SELECT * FROM users WHERE name = \'" + name + "\'")` or dynamic `ORDER BY` string concatenation fails?',
    options: [
      { id: 'a', text: 'Bind parameters (`:name` / `?`) keep SQL structure separate from data inside JDBC `PreparedStatement`, whereas string concatenation mixes user input into SQL syntax—and beware **`Sort.by(userParam)` / dynamic `ORDER BY`** columns (`JpaSort.unsafe`), which MUST be allowlisted strictly via an enum/set of safe column names!', rationale: 'Even experienced JPA developers forget that `ORDER BY` / column identifiers CANNOT use JDBC `?` bind parameters and require strict allowlists!' },
      { id: 'b', text: 'JPA `@Query` forbids bind parameters.', rationale: '`:name` bind parameters are native JPA safe practice.' },
      { id: 'c', text: 'JDBC `PreparedStatement` allows binding table names and `ORDER BY` directions with `?`.', rationale: 'SQL parameters bind *values* only, never identifiers (`column`, `table`, `ASC/DESC`)—so always allowlist `Pageable` sort fields!' },
      { id: 'd', text: 'Spring Security automatically strips single quotes from every JSON string globally.', rationale: 'Global quote stripping breaks names like `"O\'Connor"`; use parameterized queries + strict sort-field allowlists!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Parameterized values (`:param`) + strict allowlisting on dynamic `Pageable` `sort=` column names!',
    explanation: 'Always enforce an explicit allowlist of sortable DTO fields (`Set.of("createdAt", "totalAmount", "status")`) on endpoints accepting Spring Data `Pageable` so attackers cannot probe internal entity columns or trigger DoS sorts!',
    referenceDoc: 'OWASP SQL Injection Prevention — Sort Order Allowlisting'
  },
  {
    id: 'qja4-34',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When implementing **Role/Permission Caching** in Spring Security or a Gateway (mapping `userId -> 50 permissions` inside Redis/JWT for 15 minutes), what security risk occurs if an administrator **immediately revokes an employee’s admin role** after termination?',
    options: [
      { id: 'a', text: 'Already-issued 15-min JWTs or stale Redis caches stay valid until expiry unless paired with an instant **Revocation / Permission-Version Bump** (e.g., checking a fast Redis `user:revoked_before:{sub}` timestamp on high-privilege routes or revoking BFF Redis sessions immediately).', rationale: 'Combining short-lived tokens/BFF session stores with immediate `revoked_before` checks on sensitive operations ensures instant offboarding.' },
      { id: 'b', text: 'JWT claims inside browsers update themselves live via magic when a DB row updates.', rationale: 'Signed JWTs are immutable snapshots until expiration.' },
      { id: 'c', text: 'Deleting a user in Okta logs out every active stateless JWT everywhere in 0ms automatically without session/revocation checks.', rationale: 'Stateless JWT resource servers don’t know Okta revoked a user unless checked or using BFF sessions + short TTL + Back-Channel Logout!' },
      { id: 'd', text: 'Increase JWT expiry to 90 days.', rationale: 'Makes revocation delays 90 days worse!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Instant employee offboarding vs stateless JWT caching latency (BFF sessions / short TTL + Redis revocation timestamp).',
    explanation: 'Storing sessions cleanly in a Redis-backed BFF lets HR/Admin offboarding delete all user sessions across the platform instantaneously!',
    referenceDoc: 'Enterprise IAM — Immediate Offboarding & Token Revocation'
  },
  {
    id: 'qja4-35',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What security risk is **Broken Function Level Authorization (OWASP API5)** in a React + Spring Boot admin dashboard?',
    options: [
      { id: 'a', text: 'Hiding an `"Export All Payroll"` or `"Approve Refund"` button strictly in React JSX UI (`if (user.isAdmin)`) while leaving the backend `@PostMapping("/api/admin/refunds/approve")` endpoint unguarded (`authenticated()` only without `@PreAuthorize("hasRole(\'ADMIN\')")`)!', rationale: 'Any standard logged-in user can invoke the hidden admin endpoint directly via browser DevTools/`curl` unless backend enforces role/permission checks on EVERY route!' },
      { id: 'b', text: 'Minifying React JSX variable names in Vite.', rationale: 'Client obfuscation never secures backend endpoints.' },
      { id: 'c', text: 'Enforcing `@PreAuthorize` inside Spring controllers.', rationale: 'Server-side role/permission enforcement prevents API5 properly.' },
      { id: 'd', text: 'Using HTTPS on `/api/admin`.', rationale: 'TLS protects transport, not privilege checks.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Hiding buttons in React != backend Authorization (verify `@PreAuthorize` + deny-all security tests!).',
    explanation: 'Write automated `@WebMvcTest` negative authorization tests (`with(userWithRole("VIEWER")) -> expect().isForbidden()`) for EVERY admin/privileged endpoint!',
    referenceDoc: 'OWASP API5 — Broken Function Level Authorization'
  },
  {
    id: 'qja4-36',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-4',
    difficulty: 'Core',
    type: 'single',
    prompt: 'When handling **Third-Party JavaScript Widgets** (analytics, chat widgets, support embeds) inside an enterprise React finance/healthcare portal, what security rule protects sensitive customer views?',
    options: [
      { id: 'a', text: 'Isolate untrusted third-party scripts cleanly via **strict CSP allowlists**, avoid embedding arbitrary marketing/analytics tags on sensitive payment/PII checkout pages (or sandbox inside isolated `<iframe>` origins), and verify PCI-DSS v4 client-script integrity (`SRI` + monitoring)!', rationale: 'PCI-DSS v4 explicitly mandates strict inventory and tamper monitoring of every JS script running on payment pages (`Magecart` defense!).' },
      { id: 'b', text: 'Drop 20 marketing pixels directly onto `/checkout/credit-card` with `unsafe-inline` CSP.', rationale: 'Classic Magecart payment-skimming breach vector!' },
      { id: 'c', text: 'Store raw credit card numbers in React global Redux state.', rationale: 'Tokenize cards via hosted Stripe Elements/Adyen Drop-in iframes so raw PANs never touch your app’s JS or Spring servers (minimizing PCI scope to SAQ-A!).' },
      { id: 'd', text: 'Disable CSP monitoring completely.', rationale: 'Use `Content-Security-Policy-Report-Only` / strict CSP reporting cleanly.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Hosted Payment Iframes (Stripe Elements -> SAQ-A PCI isolation) + strict CSP script governance (`PCI-DSS v4`).',
    explanation: 'Always use hosted provider iframes (Stripe Elements / Adyen) for card entry so raw card PANs never touch React DOM or Spring Boot logs!',
    referenceDoc: 'PCI-DSS v4 & OWASP Third-Party JavaScript Risk Management'
  },
  {
    id: 'qja4-37',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What is **Insecure Direct Reference / ID Enumeration** when exposing customer URLs like `/api/invoices/1001`, `/api/invoices/1002`, and how do **UUIDs + Server AuthZ** work together cleanly?',
    options: [
      { id: 'a', text: 'Sequential database integer PKs leak total business volume (`1002` invoices -> competitor counts daily growth!) and invite trivial `for (i=1..10000)` scraping; expose opaque **`UUID` / `TSID` / prefixed public IDs (`inv_01J...`)** externally AND enforce mandatory **server tenant/owner AuthZ** on every query.', rationale: 'Opaque external IDs stop business-volume reconnaissance while server-side ownership AuthZ stops BOLA/IDOR completely.' },
      { id: 'b', text: 'Switching from integer `1001` to UUIDv4 makes `@PreAuthorize` and `tenant_id` checks unnecessary.', rationale: 'NEVER treat UUID obscurity as authorization—enforce tenant/owner AuthZ strictly!' },
      { id: 'c', text: 'Sequential integers compress better so leak risk doesn’t matter.', rationale: 'Use internal `BIGINT`/TSID or `UUIDv7` cleanly paired with opaque public slugs/IDs if business-count privacy matters.' },
      { id: 'd', text: 'React automatically hides URL numbers from browser Network DevTools.', rationale: 'HTTP paths are always visible in client Network inspectors.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Opaque external IDs prevent volume leaks + mandatory server ownership checks prevent BOLA.',
    explanation: 'Expose opaque random UUIDs (or encrypted/mapped public IDs) at the API boundary while keeping strict server-side `findByPublicIdAndTenantId()` enforcement.',
    referenceDoc: 'API Security — Enumeration Prevention + BOLA Defense'
  },
  {
    id: 'qja4-38',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When generating **PDF Reports or HTML Emails** dynamically from user-entered data (names, company titles, order notes) on the Spring Boot backend (e.g., Flying Saucer / Playwright / Thymeleaf HTML->PDF):',
    options: [
      { id: 'a', text: 'Ensure template auto-escaping is strictly ON (`th:text`, never raw `th:utext`), block external network/file `file://` SSRF fetches inside headless Chromium/PDF renderers, and sanitize inputs so attackers cannot inject `<script>` or `<iframe src="http://169.254.169.254/...">` to exfiltrate AWS IAM secrets inside generated PDFs!', rationale: 'Server-side HTML-to-PDF generators running headless Chromium are a famous SSRF vector when untrusted text isn’t escaped and local/metadata egress isn’t blocked!' },
      { id: 'b', text: 'HTML-to-PDF runs sandboxed automatically with zero SSRF risk even with `th:utext`.', rationale: 'Raw HTML tags in PDF generators routinely execute JS/iframes accessing local files or AWS IMDS!' },
      { id: 'c', text: 'Use string concatenation `"<h1>" + userCompany + "</h1>"` before Chromium PDF render.', rationale: 'Direct XSS -> Server-Side SSRF / Local File Read inside Chromium!' },
      { id: 'd', text: 'Include AWS admin secrets in PDF headers.', rationale: 'Never expose infrastructure credentials.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'HTML-to-PDF SSRF (`th:text` escaping + block Chromium local/metadata egress + IMDSv2).',
    explanation: 'Calling out server-side HTML-to-PDF SSRF (`<iframe>` hitting `169.254.169.254` or `file:///etc/passwd`) shows sharp enterprise AppSec awareness!',
    referenceDoc: 'PortSwigger / AppSec — Server-Side XSS & PDF Generator SSRF'
  },
  {
    id: 'qja4-39',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In an enterprise consulting engagement requiring **SOC 2 Type II Compliance**, what engineering controls are auditors checking across Git, CI/CD, and Production Access?',
    options: [
      { id: 'a', text: 'Mandatory peer **PR review + protected `main` branch** (no direct pushes by authors), automated security/lint CI checks, least-privilege IAM with MFA + short-lived JIT prod access (zero shared generic logins), encrypted storage/TLS, and immutable audit logs linking Jira tickets to releases.', rationale: 'Clean SDLC engineering discipline (`branch protection`, `peer review`, `least privilege`, `audit logs`) satisfies SOC 2 naturally.' },
      { id: 'b', text: 'Everyone pushes straight to `main` with a shared `prod-admin` root password kept in Google Sheets.', rationale: 'Guaranteed SOC 2 audit failure.' },
      { id: 'c', text: 'Turn off Git commit history weekly.', rationale: 'Change traceability is mandatory.' },
      { id: 'd', text: 'Allow developers to SSH directly into live prod RDS/Kubernetes and hot-edit code without PRs.', rationale: 'Breaks change-management separation of duties completely.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Change Management Traceability + Protected `main` + Least-Privilege JIT Access + Encryption.',
    explanation: 'Tie PR templates cleanly to Jira tickets, enforce 1+ approving reviewer on `main`, and log all break-glass production access cleanly via SSO/SSM Session Manager.',
    referenceDoc: 'SOC 2 Engineering Controls — SDLC & Access Governance'
  },
  {
    id: 'qja4-40',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-4',
    difficulty: 'Core',
    type: 'single',
    prompt: 'What happens if an organization uses **ECB Mode (`AES/ECB/PKCS5Padding`)** vs **AES-GCM (`AES/GCM/NoPadding`)** for encrypting sensitive PII columns in PostgreSQL?',
    options: [
      { id: 'a', text: '`AES-ECB` is **deterministic and unauthenticated**—identical plaintext blocks produce identical ciphertext revealing data patterns ("ECB penguin"), and attackers can tamper with ciphertext silently; always use **Authenticated Encryption (`AES-GCM` / `ChaCha20-Poly1305`)** with unique 96-bit random IV/nonce per encryption.', rationale: 'AEAD (`AES-256-GCM`) guarantees both confidentiality AND ciphertext tamper detection via authentication tags!' },
      { id: 'b', text: 'Note that Java `Cipher.getInstance("AES")` defaults cleanly to `AES/GCM` automatically.', rationale: 'DEADLY JAVA CRYPTO TRAP: `Cipher.getInstance("AES")` in SunJCE defaults to insecure **`AES/ECB/PKCS5Padding`**! Always specify `"AES/GCM/NoPadding"` explicitly!' },
      { id: 'c', text: '`AES-GCM` does not require random IV/nonces—reusing the exact same IV with the same key is completely safe.', rationale: 'Reusing an `(key, nonce)` pair in AES-GCM destroys confidentiality and allows keystream recovery!' },
      { id: 'd', text: '`ECB` compresses fields automatically.', rationale: 'Insecure block cipher mode only.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Specify `"AES/GCM/NoPadding"` explicitly with fresh `SecureRandom` 96-bit IVs (never bare `"AES"`!).',
    explanation: 'Prefer high-level vetted crypto libraries (**Google Tink** / AWS Encryption SDK) over low-level raw `Cipher` calls so nonce uniqueness, key rotation, and GCM auth tags are handled safely.',
    referenceDoc: 'OWASP Cryptographic Storage — AEAD (AES-GCM) & Google Tink'
  },
  {
    id: 'qja4-41',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When implementing **Zip/Archive Upload Extraction** in a Spring Boot document processing worker, what classic vulnerability must you check before writing entries to disk?',
    options: [
      { id: 'a', text: '**Zip Slip (Path Traversal)** + **Zip Bomb (Decompression DoS)**: canonicalize every `ZipEntry` target path (`targetDir.resolve(entry).normalize().startsWith(targetDir)`) and enforce strict max extracted byte count + entry count limits while streaming decompression!', rationale: 'Untrusted `.zip` files commonly hide `../../../etc/cron.d/pwn` entry names or 10KB bombs expanding to 10GB!' },
      { id: 'b', text: 'Trust `entry.getName()` directly inside `Files.copy` since Java strips `../` automatically.', rationale: 'Java `ZipInputStream` preserves raw `../` entry names untouched!' },
      { id: 'c', text: 'Check only compressed `.zip` upload size without capping uncompressed bytes.', rationale: 'A 42KB zip bomb (`42.zip`) unpacks to 4.5 petabytes!' },
      { id: 'd', text: 'Allow symlink entries cleanly.', rationale: 'Reject symlinks or skip external link traversal completely.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Zip Slip (`normalize().startsWith(destRoot)`) + Zip Bomb (track actual decompressed byte sum!).',
    explanation: 'Count actual bytes read dynamically from `ZipInputStream` (never trusting attacker-editable `ZipEntry.getSize()` header metadata!) and verify normalized destination prefixes.',
    referenceDoc: 'Snyk / OWASP — Zip Slip & Decompression Bomb Prevention'
  },

  // ja-d4: Observability, Production Debugging & Testing Pyramid (10 Qs)
  {
    id: 'qja4-42',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When debugging a production **Spring Boot WebClient / RestClient Connection Pool Exhaustion** (`TimeoutException: Did not observe any item or terminal signal` / Reactor Netty `PendingAcquireTimeoutException`), what usually caused it?',
    options: [
      { id: 'a', text: 'Leaking/unconsumed HTTP response bodies (not draining/closing responses cleanly), undersized connection pool (`maxConnections`) for burst concurrency, OR stale idle connections dropped silently by downstream NAT/firewalls without `maxIdleTime` eviction!', rationale: 'Configure Reactor Netty `ConnectionProvider` explicitly with `maxIdleTime` shorter than upstream NAT/ALB idle timeout, `evictInBackground`, and bounded `pendingAcquireTimeout`!' },
      { id: 'b', text: 'Reactor Netty opens unlimited infinite connections cleanly with zero configuration.', rationale: 'Default Reactor Netty `maxConnections` (500) + zero `maxIdleTime` hits stale NAT drops unless tuned.' },
      { id: 'c', text: 'Increasing React CSS font size fixes Netty connection leaks.', rationale: 'Unrelated.' },
      { id: 'd', text: 'Removing `responseTimeout` fixes pending acquire timeouts.', rationale: 'Removing timeouts pins all connections permanently until total outage.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Reactor Netty `ConnectionProvider` (`maxIdleTime`, `maxLifeTime`, `evictInBackground`) + draining responses.',
    explanation: 'Always tune outbound HTTP client connection pools (`maxIdleTime` < NAT/ALB timeout, `maxLifeTime`, connect & response timeouts) and expose `reactor.netty.*` metrics in Prometheus.',
    referenceDoc: 'Spring WebClient & Reactor Netty — Connection Pool Exhaustion Tuning'
  },
  {
    id: 'qja4-43',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What causes **`504 Gateway Timeout`** at AWS ALB / Nginx while Spring Boot logs show NO errors—and then 20 seconds later Spring Boot logs `ClientAbortException: Broken pipe`?',
    options: [
      { id: 'a', text: 'The Spring endpoint took **longer than the ALB/Gateway idle timeout (e.g., 60s)**—so the ALB hung up and returned `504` to React while Tomcat kept grinding for 20 more seconds until failing on `Broken pipe` when trying to write bytes back to the closed socket!', rationale: 'Match internal timeouts cleanly (`ALB 60s > Spring Boot request/async timeout 45s > DB statement_timeout 10s`) so Spring fails fast and rolls back instead of doing wasted zombie work after clients disconnect!' },
      { id: 'b', text: 'React closed the browser intentionally after 1ms.', rationale: 'Classic inverted timeout hierarchy (`ALB timeout < backend execution timeout`).' },
      { id: 'c', text: 'PostgreSQL sent `504` directly.', rationale: 'Reverse proxies/ALBs emit `504` when origin endpoints don’t respond before proxy timeout.' },
      { id: 'd', text: 'DNS TTL expired mid-request.', rationale: 'TCP socket was already connected—origin response took longer than ALB timeout.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Inverted Timeout Hierarchy + wasted zombie DB work after ALB already sent `504`.',
    explanation: 'Align timeout budgets strictly inside-out: `Edge/ALB (60s) > API/Gateway (45s) > Service Downstream Calls (5–10s) > DB Statement Timeout (5–10s)` (and move >10s jobs to async `202 Accepted`).',
    referenceDoc: 'Distributed Resilience — End-to-End Timeout Budgets'
  },
  {
    id: 'qja4-44',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In an **Automated Performance Regression Pipeline** (running `k6` nightly against Staging before releases), which thresholds verify reliability cleanly rather than checking only happy-path average ms?',
    options: [
      { id: 'a', text: 'Assert `http_req_failed < 0.1%`, `http_req_duration{p(95)} < 250ms` and `p(99) < 600ms`, zero Hikari pending timeouts, bounded pod RSS memory (no monotonic creep), and stable Kafka consumer lag.', rationale: 'Multi-signal pass/fail thresholds catch tail-latency regressions, silent error spikes, and memory leaks early before prod!' },
      { id: 'b', text: 'Assert only `mean_latency < 1000ms` while ignoring 15% HTTP 500s.', rationale: 'Fast 5ms HTTP 500 crashes artificially LOWER mean latency while the app is broken!' },
      { id: 'c', text: 'Run 1 single virtual user (`vus: 1`) once.', rationale: 'Single-user smoke checks miss concurrency deadlocks and Hikari contention completely.' },
      { id: 'd', text: 'Ignore GC pauses and DB CPU completely.', rationale: 'Always correlate `k6` client curves against server Grafana CPU/GC/DB telemetry.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Beware the fast-500 trap lowering mean latency—gate on error rate + P95/P99 + server memory/DB health!',
    explanation: '`k6` thresholds integrated into Grafana + Prometheus reveal immediately when a new PR introduces an N+1 query or memory leak under realistic concurrency.',
    referenceDoc: 'k6 Docs — Performance Thresholds & Multi-Signal Validation'
  },
  {
    id: 'qja4-45',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'How does **Contract / Snapshot Schema Testing** on **Kafka Events + REST OpenAPI** prevent subtle frontend/downstream microservice breaks during independent weekly deployments?',
    options: [
      { id: 'a', text: 'CI validates OpenAPI diffs (`oasdiff` failing breaking removals/renames) and Confluent Schema Registry `BACKWARD` compatibility checks on every PR BEFORE merging.', rationale: 'Automated breaking-change linters on API/event specs enforce zero-surprise compatibility across teams with zero manual coordination meetings.' },
      { id: 'b', text: 'Email PDF specs whenever someone remembers to change a Java record field.', rationale: 'Manual docs go stale immediately.' },
      { id: 'c', text: 'Freeze all API fields permanently with zero evolution forever.', rationale: 'Automated compatibility checks allow additive evolution freely while blocking breaking edits!' },
      { id: 'd', text: 'Turn off Jackson deserialization tests.', rationale: 'Keep serialization round-trip unit tests active (`@JsonTest`!).' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Automated PR spec diffing (`oasdiff` + Schema Registry compatibility) + `@JsonTest`.',
    explanation: 'Using Spring Boot **`@JsonTest`** + `oasdiff` / Schema Registry checks catches accidental breaking field renames or Jackson annotation slips in <2 seconds inside PR CI!',
    referenceDoc: 'Spring Boot @JsonTest & OpenAPI Breaking-Change Checks'
  },
  {
    id: 'qja4-46',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-4',
    difficulty: 'Core',
    type: 'single',
    prompt: 'When monitoring **Kafka Production Health**, which **three** JMX/Prometheus metrics immediately signal an impending broker or consumer outage?',
    options: [
      { id: 'a', text: '**Consumer Group Lag** climbing steadily, **`UnderReplicatedPartitions` > 0** (or `OfflinePartitionsCount` > 0), and **Broker Disk Utilization / Request Handler Idle %**.', rationale: '`OfflinePartitionsCount > 0` means data unavailability; `UnderReplicatedPartitions > 0` warns of broker/disk stress; consumer lag tracks downstream processing backlog.' },
      { id: 'b', text: 'Browser local storage byte count only.', rationale: 'Unrelated.' },
      { id: 'c', text: 'Total number of Java files in Git.', rationale: 'Not runtime Kafka telemetry.' },
      { id: 'd', text: 'CSS border radius pixels.', rationale: 'Unrelated.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Offline/Under-Replicated Partitions + Consumer Lag + Broker Disk/CPU.',
    explanation: 'Watch **`OfflinePartitionsCount`** (page immediately if >0!), **`UnderReplicatedPartitions`** (sustained >0 threatens durability), and per-group **Consumer Lag**.',
    referenceDoc: 'Confluent Production Monitoring — Key Kafka Alerts'
  },
  {
    id: 'qja4-47',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In **React + Vitest Component Testing**, why should teams avoid **Snapshot Testing (`expect(container).toMatchSnapshot()`)** on large UI pages, reserving structured assertions (`getByRole`, `toHaveTextContent`, `toBeDisabled`) instead?',
    options: [
      { id: 'a', text: 'Huge serialized HTML snapshots break constantly on minor CSS class or whitespace tweaks—conditioning developers to blindly hit `u` ("update all snapshots") without reading diffs, passing broken behavior!', rationale: 'Small focused semantic assertions verify real user behavior cleanly without noisy fragile snapshot fatigue.' },
      { id: 'b', text: 'Vitest deleted `expect()` assertions.', rationale: 'Targeted RTL queries + semantic assertions remain primary.' },
      { id: 'c', text: 'Snapshots execute live Spring Boot SQL.', rationale: 'Snapshots strictly compare serialized DOM text.' },
      { id: 'd', text: 'Snapshots test async accessibility automatically.', rationale: 'Use explicit `getByRole` / `axe-core` assertions for accessibility.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Brittle giant HTML snapshots -> blind `jest -u` fatigue vs semantic behavior assertions.',
    explanation: 'If using snapshots at all, keep them strictly tiny inline (`toMatchInlineSnapshot`) for small error strings/AST shapes—never multi-hundred-line DOM trees!',
    referenceDoc: 'Testing Library Best Practices — Avoiding Brittle Snapshots'
  },
  {
    id: 'qja4-48',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'How does **Distributed Tracing Correlation Across Browser -> Spring Gateway -> Kafka** help isolate whether a "slow checkout" complaint came from React rendering, network RTT, Spring logic, or a PostgreSQL lock?',
    options: [
      { id: 'a', text: 'Viewing a single end-to-end **Trace Waterfall** breaks down exact millisecond duration per hop (`Browser fetch span -> Gateway filter -> OrderController -> Hikari/JDBC span -> Downstream Payment call`) with zero guesswork.', rationale: 'Trace waterfalls immediately point a finger at the exact bottleneck span (e.g., 2.4s waiting inside `PaymentClient` vs 12ms inside Postgres).' },
      { id: 'b', text: 'Tracing only logs total day-end revenue.', rationale: 'Shows span-by-span millisecond latency trees.' },
      { id: 'c', text: 'Traces hide external HTTP spans by default.', rationale: 'Auto-instrumented OTel clients record outgoing HTTP, JDBC, Redis, and Kafka spans cleanly.' },
      { id: 'd', text: 'Tracing slows down apps 10x in prod even at 1% sampling.', rationale: 'Lightweight sampling + async batch OTLP export keeps overhead negligible (~<1%).' }
    ],
    correctOptionIds: ['a'],
    nudge: 'End-to-end Trace Waterfall eliminating cross-team finger-pointing ("It’s frontend!" / "It’s DB!").',
    explanation: 'Full-stack trace waterfalls end inter-team blame games cleanly during incidents by isolating frontend, gateway, microservice, Kafka queue delay, and DB query times on one timeline.',
    referenceDoc: 'OpenTelemetry — Full-Stack Distributed Trace Waterfalls'
  },
  {
    id: 'qja4-49',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What security/ops hazard occurs if a team monitors **only Average CPU** across a 16-core Kubernetes node hosting a **Java app stuck in a single-threaded deadlock / infinite loop**, OR **Garbage Collector thrashing**?',
    options: [
      { id: 'a', text: '1 core pegged at 100% inside a single-threaded loop shows only **6% node CPU average**, while users experience 100% outage—always monitor **thread pool saturation, GC pause time/CPU (`jvm_gc_pause_seconds`), HTTP 5xx/latency SLOs, and readiness status**!', rationale: 'Node CPU alone misses deadlocks, Hikari pool starvation, and single-thread saturation completely.' },
      { id: 'b', text: '100% thread-pool deadlock always pins node CPU to 100%.', rationale: 'Deadlocked `BLOCKED`/`WAITING` threads consume ~0% CPU while the entire service hangs!' },
      { id: 'c', text: 'JVM automatically restarts itself if `jvm_gc_pause` hits 5 seconds.', rationale: 'JVM keeps limping on tiny free memory unless alerted or OOMKilled.' },
      { id: 'd', text: 'CPU metrics measure database disk space.', rationale: 'Infrastructure resource metrics don’t measure logical service health.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Deadlocks = ~0% CPU + 100% outage! Monitor Golden Signals (Latency, Traffic, Errors, Saturation).',
    explanation: 'Monitoring the **Four Golden Signals** (Latency, Traffic, Errors, Saturation—specifically Tomcat threads, Hikari pending connections, and GC overhead) beats raw CPU alerts every time.',
    referenceDoc: 'Google SRE — Four Golden Signals & JVM Saturation'
  },
  {
    id: 'qja4-50',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When automating database schema & query reviews in CI (`Flyway` + PostgreSQL), what catches catastrophic locking migrations (like `ALTER TABLE large_table ADD COLUMN x VARCHAR(50) NOT NULL DEFAULT ...` on older engines or `ALTER TYPE`) BEFORE production deploys?',
    options: [
      { id: 'a', text: 'Run **Migration Linters (`Squawk` / Flyway checks)** + **Testcontainers/Staging pre-flight runs against production-like volume** flagging `ACCESS EXCLUSIVE` long table rewrites, missing `CONCURRENTLY` index builds, and unsafe default rewrites.', rationale: 'Static SQL migration linters (`Squawk`) warn immediately on lock-heavy DDL inside PR reviews!' },
      { id: 'b', text: 'Test DDL migrations strictly against empty 0-row tables in H2.', rationale: 'Empty tables acquire and release `ACCESS EXCLUSIVE` locks in 1ms—completely hiding 20-minute prod outages!' },
      { id: 'c', text: 'Disable Flyway transaction locks globally.', rationale: 'Does not eliminate table-level Postgres DDL locks.' },
      { id: 'd', text: 'Always drop and recreate tables in prod.', rationale: 'Deletes customer data!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Static SQL DDL linting (`Squawk` + `lock_timeout` in migrations!) prevents `ACCESS EXCLUSIVE` outage queues.',
    explanation: 'Also set `SET lock_timeout = \'2s\';` at the top of Flyway DDL scripts! Why? If an `ALTER TABLE` waiting for a `ACCESS EXCLUSIVE` lock queues behind a 10-second report, ALL incoming `SELECT`s queue behind that waiting `ALTER TABLE`—failing fast at `2s` prevents total site lockups!',
    referenceDoc: 'PostgreSQL Zero-Downtime DDL — lock_timeout & Migration Linting'
  },
  {
    id: 'qja4-51',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-4',
    difficulty: 'Core',
    type: 'single',
    prompt: 'Why should an enterprise React frontend test suite avoid checking internal component implementation state (`wrapper.state()`, mocking internal hook state setters directly) in favor of **Testing Library behavioral tests**?',
    options: [
      { id: 'a', text: 'Implementation-coupled Enzyme-style tests break whenever refactoring `useState` -> `useReducer` or splitting a child component even though user-facing behavior stays 100% intact; behavioral RTL tests survive clean refactoring reliably.', rationale: 'Test inputs, clicks, API calls (MSW), and visible accessible DOM outcomes—not internal React variable names.' },
      { id: 'b', text: 'Enzyme runs faster than native browser DOM APIs cleanly in React 19.', rationale: 'Enzyme is discontinued and unsupported in React 18/19.' },
      { id: 'c', text: 'Behavioral tests cannot simulate clicking buttons.', rationale: '`userEvent.click(...)` simulates full pointer/focus/keyboard interactions cleanly.' },
      { id: 'd', text: 'Mocking `useState` proves real forms submit accurately.', rationale: 'Mocking `useState` breaks testing real state updates completely.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Test user-observable inputs & DOM outputs (RTL + MSW), not internal hook names.',
    explanation: 'Behavioral tests act as living user acceptance specs that stay green during healthy internal component refactoring.',
    referenceDoc: 'Kent C. Dodds / Testing Library — Testing Implementation Details'
  },

  // ja-d5: Deloitte Managerial, Agile & Consulting Rounds (9 Qs)
  {
    id: 'qja4-52',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In a Deloitte Managerial round: *"Suppose your US/client architect prefers Technology X (say Azure Service Bus + AKS), while your team knows Technology Y (Kafka + AWS EKS) better. What factor actually decides what you recommend?"*',
    options: [
      { id: 'a', text: 'Anchor strictly on **Client Ecosystem Constraints, Compliance, Long-Term Operability by the Client’s Run Team, and TCO** rather than resume preference—for example, if the client runs 95% on Azure Entra + AKS with existing Run engineers trained on Azure, clean Azure Service Bus/Event Hubs fits far better than forcing an isolated AWS stack!', rationale: 'Consultants optimize for client long-term operational success, never personal tech resumes.' },
      { id: 'b', text: 'Always insist on whichever framework looks trendiest on Hacker News this week.', rationale: 'Hype-driven architecture creates unmaintainable orphaned client systems.' },
      { id: 'c', text: 'Refuse to learn Azure equivalents cleanly.', rationale: '5-YOE architects translate core distributed principles (AMQP/Kafka, K8s, Managed Postgres, OIDC) smoothly across AWS, Azure, and GCP.' },
      { id: 'd', text: 'Build half on AWS and half on Azure with zero latency budgeting.', rationale: 'Cross-cloud split without strong reason adds huge egress fees and operational drag.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Optimize for Client Ecosystem, Run-Team Maintainability & Cloud TCO—transfer fundamentals across clouds.',
    explanation: 'Deloitte serves massive AWS, Azure, and GCP enterprise transformations—showing cloud-agnostic conceptual mastery paired with pragmatic respect for the client’s existing platform footprint stands out strongly.',
    referenceDoc: 'Deloitte Consulting — Pragmatic Platform Fit Over Tech Hype'
  },
  {
    id: 'qja4-53',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'You take over ownership of a lagging delivery module with **low morale, 40 open flaky Jira bugs, and unclear ownership** across frontend and backend engineers. What 2-week turnaround plan works best?',
    options: [
      { id: 'a', text: 'Triage & deduplicate the 40 bugs quickly by severity/customer impact (fixing top systemic root causes rather than whack-a-mole), establish clear daily 15-min **Frontend-Backend unblocking syncs** + shared OpenAPI specs, shrink WIP limits so things finish cleanly, and celebrate small visible progress wins.', rationale: 'Focus, WIP reduction, systemic triage, and unblocking FE-BE seams restore calm velocity quickly.' },
      { id: 'b', text: 'Demand mandatory 14-hour shifts including Sundays immediately on Day 1.', rationale: 'Burnout worsens defect rates and causes attrition.' },
      { id: 'c', text: 'Close all 40 bug tickets as `"Cannot Reproduce"` without checking.', rationale: 'Hides real client issues.' },
      { id: 'd', text: 'Blame the previous tech lead continuously during every standup.', rationale: 'Focus forward calmly on triage, alignment, and visible fixes.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Severity Triage -> Limit WIP -> Unblock FE/BE Seams -> Systemic Root Fixes.',
    explanation: 'Reducing Work-In-Progress (WIP) + stabilizing CI/OpenAPI seams stops thrashing fast and rebuilds team pride.',
    referenceDoc: 'Engineering Leadership — Turning Around Struggling Delivery Modules'
  },
  {
    id: 'qja4-54',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When interviewing for a **Full Stack Role (Java + React)** at 5 YOE, what honest framing works best if you have slightly stronger depth on Java/Spring Backend (say 65/35) while maintaining strong production React delivery?',
    options: [
      { id: 'a', text: 'Be candid and confident: highlight your primary strength driving Spring Boot/DB/distributed architectures end-to-end PLUS concrete production React features you shipped (hooks/race-fix, TanStack Query/RTK, TypeScript forms, vitest/RTL), showing full-stack API-to-UI ownership.', rationale: 'Panels appreciate authentic T-shaped depth (`deep Java backend + solid production React engineering`) over pretending equal 100/100 perfection everywhere.' },
      { id: 'b', text: 'Claim you know every React browser internal and Spring internal 100% identically, then stumble on basic `useEffect` cleanup.', rationale: 'Overclaiming invites tough probing that breaks credibility.' },
      { id: 'c', text: 'Say "I actually hate writing React/frontend code and will only touch Java."', rationale: 'Signals inflexibility on Full Stack client pods.' },
      { id: 'd', text: 'Dismiss frontend engineering as "just easy HTML coloring".', rationale: 'Diminishing frontend engineering signals weak state/perf/accessibility maturity.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Confident T-Shaped Full-Stack Identity + genuine API-to-UI ownership examples.',
    explanation: 'Most top 5-YOE Full Stack consultants are T-shaped (`Backend-leaning Full Stack` or `Frontend-leaning Full Stack`) who own features cleanly end-to-end across contracts, security, testing, and UX.',
    referenceDoc: 'Deloitte Career Strategy — T-Shaped Full Stack Positioning'
  },
  {
    id: 'qja4-55',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'How do you handle a situation where **Security / Legal Review** flags a blocking finding 5 days before scheduled client Go-Live (e.g., missing IDOR ownership filter or unmasked PII in logs)?',
    options: [
      { id: 'a', text: 'Treat critical security findings as non-negotiable launch blockers: immediately mobilize a targeted fix + automated regression test (`@WebMvcTest` negative BOLA test + log scrub check), verify cleanly in Staging with InfoSec, and communicate transparent ETA to Leadership.', rationale: 'Protecting client customer data always outranks hitting an arbitrary marketing date with a known vulnerability.' },
      { id: 'b', text: 'Ask InfoSec to ignore the IDOR bug until Quarter 3 after public launch.', rationale: 'Exposing live customer PII knowingly creates severe legal/reputational liability.' },
      { id: 'c', text: 'Hide the Security scan report inside a separate private Jira board.', rationale: 'Never conceal security risks.' },
      { id: 'd', text: 'Turn off logging entirely everywhere.', rationale: 'Loses audit/ops visibility instead of scrubbing sensitive fields properly.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Critical Security/Data findings = Hard Go-Live Blocker -> fast targeted fix + negative test + transparent ETA.',
    explanation: 'Also emphasize *"Shift Left"*: running SAST/DAST/BOLA negative tests in Sprint 1 instead of discovering blockers 5 days before Go-Live!',
    referenceDoc: 'Shift-Left Security & Release Governance'
  },
  {
    id: 'qja4-56',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-4',
    difficulty: 'Core',
    type: 'single',
    prompt: 'Why is demonstrating **Business Domain Curiosity** (understanding *why* insurance underwriting rules, HIPAA workflows, or B2B settlement cutoffs exist) a massive differentiator in Big-4 consulting interviews?',
    options: [
      { id: 'a', text: 'Engineers who understand business edge cases catch subtle bugs specifications miss (like settlement holidays, multi-currency rounding, or HIPAA consent revocation) and propose high-ROI technical simplifications.', rationale: 'Bridging business intent cleanly with Spring/React implementation turns a coder into a trusted technical consultant.' },
      { id: 'b', text: 'Allows skipping unit tests cleanly.', rationale: 'Domain awareness improves test edge cases rather than skipping tests.' },
      { id: 'c', text: 'Replaces SQL indexing knowledge.', rationale: 'Complements deep engineering fundamentals.' },
      { id: 'd', text: 'Means engineers write invoices manually.', rationale: 'Means designing software grounded in real user & financial workflows.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Technical excellence × Business domain judgment = Top Consulting Engineer.',
    explanation: 'When walking through past projects in Deloitte interviews, open with 2 sentences on *the business problem and users* before diving into Spring Boot / Kafka / React details.',
    referenceDoc: 'Deloitte Consulting Attributes — Business + Tech Bridge'
  },
  {
    id: 'qja4-57',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When presenting **Architecture Options** to a Client Architecture Review Board (ARB), how should a slide/ADR present two competing options cleanly (e.g., Kafka Event Streaming vs Simpler Postgres `SKIP LOCKED` Queue)?',
    options: [
      { id: 'a', text: 'Present **Option A vs Option B** objectively across shared criteria (Throughput headroom, Latency, Operational/Infra cost, Team ramp time, Reversibility), state **your clear Recommendation** + concrete rationale, and note exact triggers that would warrant revisiting Option B later.', rationale: 'Objective comparison tables + crisp recommendation + revisit triggers empower fast executive sign-off.' },
      { id: 'b', text: 'Present only 1 rigid option with zero alternatives or cost numbers.', rationale: 'Architect boards expect to see considered alternatives and explicit trade-offs.' },
      { id: 'c', text: 'Say "Both work fine, you pick whatever you like."', rationale: 'Senior consultants make an explicit well-reasoned recommendation rather than punting accountability.' },
      { id: 'd', text: 'List 20 low-level Maven XML snippets on the ARB slide.', rationale: 'Match communication abstraction cleanly to an Architecture Review audience.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Trade-off Matrix -> Clear Recommendation -> Reversibility / Future Scale Triggers.',
    explanation: 'Showing *when we would evolve* from the simpler Phase-1 choice to Phase-2 (`"Once throughput crosses 5k msgs/sec or 4 consumer teams join, extract Postgres Outbox into Kafka"`) wins ARBs effortlessly.',
    referenceDoc: 'Architecture Decision Communication — ARB & RFC Playbook'
  },
  {
    id: 'qja4-58',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'During a high-pressure **Live Coding / Pair Programming** interview round when you hit a temporary mental block or subtle bug on edge case #3:',
    options: [
      { id: 'a', text: 'Think aloud calmly, isolate the mismatch cleanly with a small concrete trace example (`arr = [2, 2, 1]`), narrow off-by-one/null boundary assumptions, and communicate next check clearly—interviewers judge structured debugging demeanor as much as instant perfection!', rationale: 'Calm structured verbal debugging under pressure mirrors real Sev-1 pair-troubleshooting on client engagements.' },
      { id: 'b', text: 'Go completely silent for 4 minutes deleting random lines frantically.', rationale: 'Silent guessing prevents interviewers from seeing your reasoning or offering helpful nudges.' },
      { id: 'c', text: 'Claim the compiler/IDE test runner must be broken.', rationale: 'Defensive excuses reflect poorly.' },
      { id: 'd', text: 'Stop immediately and ask to cancel the interview.', rationale: 'Composure + structured example-tracing recovers bugs cleanly!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Think aloud calmly + dry-run small edge inputs cleanly (`[]`, `[1]`, duplicates, `null`).',
    explanation: 'Habitually dry-running 3 edge inputs (`empty`, `1 element`, `duplicates/ties`) before calling a live coding solution "done" catches 90% of bugs first!',
    referenceDoc: 'Live Coding Execution — Calm Verbal Debugging & Boundary Dry-Runs'
  },
  {
    id: 'qja4-59',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-4',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In an Agile **Sprint Retrospective**, how do you keep retros actionable so they produce real engineering improvements instead of turning into recurring weekly venting sessions?',
    options: [
      { id: 'a', text: 'Pick **max 1–2 concrete, high-impact root-cause action items** with a specific owner and target sprint completion date (e.g., `"Reduce flaky Testcontainers time by adding singleton container reuse — Owner: Alex, Sprint 14"`), and review last retro’s status at the start of the next one.', rationale: 'Small tracked systemic wins build massive cumulative velocity across quarters.' },
      { id: 'b', text: 'Write 18 vague wishes ("communicate better", "fewer bugs") with zero owners and never revisit them.', rationale: 'Zero ownership guarantees zero follow-through.' },
      { id: 'c', text: 'Cancel retrospectives forever once CI passes.', rationale: 'Continuous process & tooling inspection sustains healthy teams.' },
      { id: 'd', text: 'Point fingers publicly at individual teammates.', rationale: 'Follow the Retrospective Prime Directive: focus on systems/processes cleanly.' }
    ],
    correctOptionIds: ['a'],
    nudge: '1–2 specific owned action items tracked inside the next sprint backlog.',
    explanation: 'Treating top retro fixes as real prioritized sprint work keeps team morale and engineering velocity climbing steadily.',
    referenceDoc: 'Agile Retrospectives — Actionable Ownership & Prime Directive'
  },
  {
    id: 'qja4-60',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-4',
    difficulty: 'Core',
    type: 'single',
    prompt: 'What 3-part narrative formula keeps **Behavioral STAR Answers** crisp under 2–3 minutes in Deloitte interviews without losing technical credibility?',
    options: [
      { id: 'a', text: '~20% **Situation + Task** (business stakes & technical constraints cleanly) -> ~60% **Action** (YOUR concrete engineering/architecture/stakeholder steps & trade-offs) -> ~20% **Result** (quantified metrics + systemic prevention + key takeaway).', rationale: 'Most candidates spend 70% rambling on backstory Situation and rush Action/Result; 20/60/20 keeps answers crisp and impactful.' },
      { id: 'b', text: '90% backstory explaining company org charts -> 10% "and then we fixed it".', rationale: 'Fails to show what *you* specifically did or achieved.' },
      { id: 'c', text: 'Recite purely theoretical textbook definitions with zero real project examples.', rationale: 'Managerial rounds test genuine lived experience via concrete examples.' },
      { id: 'd', text: 'Use strictly `"we did everything"` with zero clarity on your individual role.', rationale: 'Use `"I"` clearly for your personal analysis, design, and actions while crediting teammates fairly.' }
    ],
    correctOptionIds: ['a'],
    nudge: '20% Situation/Task -> 60% YOUR Action & Trade-offs -> 20% Quantified Result & Lesson.',
    explanation: 'Prepare 5 versatile modular STAR stories beforehand (Incident Recovery, Performance Rescue, Legacy Modernization, Conflict/Disagreement, Mentorship/Scope Trade-off) that map cleanly to almost any Deloitte prompt!',
    referenceDoc: 'Deloitte Behavioral Prep — 20/60/20 STAR Framework'
  }
];
