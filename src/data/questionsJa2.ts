import type { ExamQuestion } from '../types/certification';

export const QUESTIONS_JA2: ExamQuestion[] = [
  // ja-d1: High-Scale Distributed System Design (17 Qs)
  {
    id: 'qja2-01',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-2',
    difficulty: 'Architectural',
    type: 'single',
    scenarioContext: 'You are designing an enterprise **Document E-Signature & Audit Platform** (like DocuSign) where PDFs up to 50MB are uploaded, signed sequentially by 3–5 recipients, and verified for legal tamper resistance.',
    prompt: 'Which storage + workflow architecture ensures scalability, legal non-repudiation, and clean React status UX?',
    options: [
      { id: 'a', text: 'Upload PDFs via pre-signed S3 URLs (`Object Lock WORM` / SSE-KMS), store signer workflow state + SHA-256 document hash in PostgreSQL, drive multi-signer sequence via an orchestrated state machine/Kafka events, and push real-time updates over SSE.', rationale: 'Object storage handles heavy blobs cleanly, SHA-256 + KMS/signing certs prove integrity, and Postgres tracks transactional workflow state.' },
      { id: 'b', text: 'Store 50MB PDF binary blobs directly inside PostgreSQL `TEXT` columns alongside JWT cookies.', rationale: 'Bloat WAL/backups massively and chokes DB memory.' },
      { id: 'c', text: 'Have the React frontend email the raw PDF directly from browser JavaScript to signers.', rationale: 'Loses audit provenance, security, and legal integrity.' },
      { id: 'd', text: 'Keep all signed contracts exclusively in local pod `/tmp` directories.', rationale: 'Ephemeral pod disks wipe on Kubernetes restart.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Pre-signed S3 + SHA-256 + transactional workflow DB + async event notifications.',
    explanation: 'Separating heavy immutable PDF storage (S3 WORM/Object Lock) from lightweight relational workflow orchestration (PostgreSQL + Outbox) scales cleanly while meeting strict legal audit requirements.',
    referenceDoc: 'Enterprise System Design — Document Workflow & S3 Object Lock'
  },
  {
    id: 'qja2-02',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-2',
    difficulty: 'Architectural',
    type: 'single',
    prompt: 'When designing a **Distributed Job Scheduler / Recurring Invoice Engine** processing 2 million scheduled billing jobs/day across Spring Boot worker pods, why should you replace naive `SELECT * FROM jobs WHERE run_at <= NOW()` every second with a time-bucketed queue / partitioned scheduler?',
    options: [
      { id: 'a', text: 'Repeated full scans lock/thrash hot DB tables; **time-bucketed partitions (minute/hour shards)** + `FOR UPDATE SKIP LOCKED` worker claims (or dedicated Temporal/SQS delayed messages) keep lock contention near zero.', rationale: 'Partitioning pending jobs by due time bucket + `SKIP LOCKED` claims scales horizontally across dozens of worker pods.' },
      { id: 'b', text: 'Spawn 2 million separate `Thread.sleep` threads in one JVM.', rationale: 'Loses everything on pod restart and exhausts memory/timers.' },
      { id: 'c', text: 'Run all 2 million invoices serially on `@Scheduled` inside 1 pod.', rationale: 'Creates a single point of failure and misses SLA windows.' },
      { id: 'd', text: 'Store cron triggers inside React `useEffect`.', rationale: 'Requires server-side execution even when browsers close.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Partitioned pending-job queues + `SKIP LOCKED` vs polling bottlenecks.',
    explanation: 'Time-partitioned pending queues + `FOR UPDATE SKIP LOCKED` (or **Temporal** / SQS delay queues) pair cleanly with idempotent worker execution (`idempotency_key`).',
    referenceDoc: 'Distributed Task Scheduling — Partitioned Queues & SKIP LOCKED'
  },
  {
    id: 'qja2-03',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In **Feed / Activity Timeline** system design (e.g., an enterprise collaboration portal where 5,000 employees follow teams and executives with 50,000 followers), why is a **Hybrid Fan-out** (`Fan-out on Write` for normal teams + `Fan-out on Read` for VIP/exec broadcasts) used?',
    options: [
      { id: 'a', text: 'Pure fan-out-on-write on a 50k-follower executive post triggers 50,000 slow inbox writes ("celebrity problem"), whereas pure fan-out-on-read forces slow multi-join timelines; Hybrid writes normal updates to Redis/inbox caches and merges VIP posts dynamically at read time.', rationale: 'Hybrid Fan-out bounds write amplification on high-fanout actors while keeping timeline reads sub-50ms.' },
      { id: 'b', text: 'Fan-out on write drops all posts from users with >10 followers.', rationale: 'Only high-fanout "celebrity" accounts switch to read-time merge.' },
      { id: 'c', text: 'Pure SQL `JOIN` across 100M feed rows per page load runs in <2ms without caching.', rationale: 'High-fanout timeline joins degrade sharply at scale.' },
      { id: 'd', text: 'Redis disables Sorted Sets on timelines.', rationale: '`ZSET` timeline caches power fast fan-out-on-write feeds cleanly.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Solving the "Celebrity / Hot Actor Fan-Out" problem cleanly.',
    explanation: 'Using Push (fan-out-on-write) for typical users + Pull (fan-out-on-read) for high-follower accounts balances read latency against write storms.',
    referenceDoc: 'System Design — News Feed Hybrid Fan-Out Architecture'
  },
  {
    id: 'qja2-04',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When sharding a massive multi-terabyte PostgreSQL table horizontally across 8 database shards, which **Shard Key** choice avoids severe hot-spot skew and minimizes cross-shard joins?',
    options: [
      { id: 'a', text: 'Choose a high-cardinality, evenly distributed key matching dominant access paths (e.g., `tenant_id` for B2B multi-tenant queries or `customer_id` / `account_id` for consumer ledgers), rather than `country` or `created_date`.', rationale: 'Sharding by `created_date` sends 100% of today’s writes to ONE hot shard; sharding by `account_id` / `tenant_id` keeps entity queries single-shard and spreads writes evenly.' },
      { id: 'b', text: 'Shard strictly by `created_date` (month/day).', rationale: 'All live writes hammer only the latest shard.' },
      { id: 'c', text: 'Shard by boolean `is_active`.', rationale: 'Low cardinality (2 shards total, one holding 99% archived rows!).' },
      { id: 'd', text: 'Shard every table by a different unrelated random UUID so joins hit all 8 shards on every query.', rationale: 'Cross-shard scatter-gather joins kill latency.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'High-cardinality balanced access key (`tenant_id`/`account_id`) vs hot-shard temporal keys.',
    explanation: 'Only shard relational DBs after vertical scaling, indexing, partitioning, and read replicas are exhausted—and when sharding (`Citus` / Vitess / custom hash), align shard key tightly with dominant co-located entity lookups.',
    referenceDoc: 'Designing Data-Intensive Applications — Partitioning & Shard Keys'
  },
  {
    id: 'qja2-05',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-2',
    difficulty: 'Architectural',
    type: 'single',
    prompt: 'How do you design a **Seat Reservation / Ticket Booking Engine** (100,000 fans competing for 15,000 stadium seats) cleanly across React + Spring Boot + Redis + PostgreSQL?',
    options: [
      { id: 'a', text: 'Use short-lived atomic **Seat Hold Leases** (e.g., `10-min` temporary `HELD` status with `expires_at` enforced via atomic conditional SQL `UPDATE seats SET status=\'HELD\', held_by=:u, expires_at=:exp WHERE id=:s AND (status=\'AVAILABLE\' OR expires_at < NOW())` or Redis Lua), then confirm cleanly on webhook/payment capture.', rationale: 'Time-boxed atomic holds prevent indefinite dead inventory when users close browser tabs without checking out.' },
      { id: 'b', text: 'Lock the database table exclusively for 15 minutes while the first user types their credit card.', rationale: 'Blocks all other 99,999 fans completely!' },
      { id: 'c', text: 'Allow multiple users to reserve the same seat until payment finishes, then email apologies afterward.', rationale: 'Severe double-booking customer experience defect.' },
      { id: 'd', text: 'Store seat availability strictly in browser `useState`.', rationale: 'Single-user browser memory cannot coordinate 100,000 concurrent buyers.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Atomic time-boxed `HELD` lease (`expires_at`) + expired-hold cleanup/override.',
    explanation: 'Combine atomic conditional hold acquisition (`FOR UPDATE SKIP LOCKED` / conditional `UPDATE`) with a 10-minute lease expiration (`expires_at < NOW()`) so abandoned carts automatically free seats without fragile cron races.',
    referenceDoc: 'System Design — Ticketmaster Concurrent Seat Locking'
  },
  {
    id: 'qja2-06',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In an **Analytics Event Ingestion Pipeline** capturing 80,000 click/telemetry events/sec from React browsers, why should Spring/Go Edge Collectors write raw events directly to **Kafka** (`acks=1` or buffered `acks=all`) -> batch column store (**ClickHouse / Snowflake / Parquet S3**) instead of inserting 80,000 rows/sec directly into OLTP PostgreSQL?',
    options: [
      { id: 'a', text: 'PostgreSQL row-oriented B-Tree index updates saturate IOPS and starve core transactional orders; Kafka absorbs traffic bursts cleanly while columnar stores (`ClickHouse`/`Parquet`) compress and aggregate billion-row analytics 100x faster.', rationale: 'Decouple bursty telemetry writes via Kafka into columnar OLAP stores so primary OLTP databases stay clean.' },
      { id: 'b', text: 'React browsers cannot send `POST` beacons to Kafka gateways.', rationale: 'Browsers send batched telemetry cleanly via `navigator.sendBeacon` / `fetch` to lightweight stateless collector endpoints.' },
      { id: 'c', text: 'ClickHouse forbids SQL `GROUP BY`.', rationale: 'Columnar OLAP engines are built specifically for sub-second `GROUP BY` aggregations.' },
      { id: 'd', text: 'PostgreSQL deletes click rows after 1 second.', rationale: 'Row-oriented OLTP storage is simply poorly suited for high-ingest time-series scans.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'OLTP isolation + Kafka burst buffering + Columnar OLAP ingestion.',
    explanation: 'Pair client `navigator.sendBeacon()` / batched telemetry uploads -> stateless Gateway -> Kafka -> batch loader into ClickHouse/S3 Parquet + Iceberg.',
    referenceDoc: 'Data Architecture — OLTP Isolation vs Kafka + Columnar OLAP'
  },
  {
    id: 'qja2-07',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When designing a **Location / Nearby Providers Search** (e.g., Deloitte healthcare portal finding clinics within 10km of a zip code), what spatial indexing approach accelerates radius queries without computing trigonometric Haversine distance across every row in the DB?',
    options: [
      { id: 'a', text: 'Use **PostGIS (`GEOGRAPHY` + GiST R-Tree index)** (`ST_DWithin`) or **Geohash / Uber H3 hexagonal grid** bounding prefixes + **Redis GEO (`GEOADD`/`GEOSEARCH`)** for live mobile coordinates.', rationale: 'Spatial GiST / Geohash / Redis GEO filters narrow down candidates cleanly in `O(log N)` before exact distance sorting.' },
      { id: 'b', text: 'Compute `acos(sin(...) * cos(...))` inside a full-table SQL scan on 5 million clinics per request.', rationale: 'Full-table trigonometric scans burn 100% CPU under modest QPS.' },
      { id: 'c', text: 'Sort alphabetically by clinic street name.', rationale: 'Alphabetical ordering has zero geographic proximity correlation.' },
      { id: 'd', text: 'Download all 5 million clinic coordinates into React browser RAM on page load.', rationale: 'Multi-hundred-MB download crashes mobile browsers.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'PostGIS `ST_DWithin` GiST vs Geohash/H3 vs Redis `GEOSEARCH`.',
    explanation: 'For mostly static clinics/stores, PostgreSQL PostGIS (`ST_DWithin` with GiST index) handles spatial radius queries effortlessly inside your existing DB; for live moving drivers, use Redis GEO / H3 cells.',
    referenceDoc: 'PostGIS & System Design — Geospatial Indexing (GiST / H3 / Redis GEO)'
  },
  {
    id: 'qja2-08',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why is a **Bounded Queue + Async Worker Pool** paired with **`429 Retry-After` / `503`** safer than unbounded `CompletableFuture.supplyAsync` spawning inside a PDF/Report generation microservice?',
    options: [
      { id: 'a', text: 'PDF rendering (Chromium/OpenPDF) consumes large heap & CPU per concurrent render; bounding worker concurrency stops memory crashes while cleanly queuing or shedding excess load.', rationale: 'Heavy CPU/native-memory jobs require strict concurrency caps plus durable job queues (SQS/Kafka + S3 output).' },
      { id: 'b', text: 'Java 21 forbids async report generation.', rationale: 'Works cleanly once bounded cleanly via durable queues + fixed worker permits.' },
      { id: 'c', text: 'Returning `200 OK` blank PDFs is preferable to `503`.', rationale: 'Corrupt empty PDFs fail customer workflows.' },
      { id: 'd', text: 'Unbounded queues reduce RAM usage.', rationale: 'Unbounded queues consume infinite RAM until OOMKill.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Heavy native/CPU jobs need strict bounded concurrency + durable job queues (`202 Accepted`).',
    explanation: 'Offload heavyweight PDF/Excel exports cleanly via `202 Accepted` -> SQS/Kafka -> autoscaled bounded worker pods writing finished artifacts to S3.',
    referenceDoc: 'Cloud Architecture — Competing Workers & Bounded PDF/Export Pipelines'
  },
  {
    id: 'qja2-09',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-2',
    difficulty: 'Architectural',
    type: 'single',
    prompt: 'In an **Event Sourcing + CQRS** financial/audit domain, what happens as an entity’s event stream grows to **200,000 historical events** over 5 years, and how do you prevent aggregate hydration latency from climbing linearly?',
    options: [
      { id: 'a', text: 'Persist periodic **Snapshots** every N events (e.g., every 100 events) so aggregate reconstruction loads the latest snapshot + replays only the tiny delta of subsequent events.', rationale: 'Snapshots preserve full immutable audit history while bounding aggregate hydration time cleanly.' },
      { id: 'b', text: 'Delete older events from the Event Store to keep only 10 events.', rationale: 'Deleting historical events destroys the Event Sourcing audit invariant.' },
      { id: 'c', text: 'Force the React browser to replay all 200,000 events on load.', rationale: 'React queries denormalized CQRS Read Projections, never raw event streams.' },
      { id: 'd', text: 'Stop using Event Sourcing completely even when full point-in-time replay is legally required.', rationale: 'Snapshots solve replay scaling cleanly when temporal audit/replay justifies Event Sourcing (and avoid Event Sourcing when simple CRUD + audit log table suffices!).' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Periodic Snapshots + explicit rule: only use Event Sourcing when temporal/replay requirements truly warrant it.',
    explanation: 'Highlight both **Snapshotting** (fixing long stream replay) AND consulting pragmatism: standard CRUD + immutable `audit_log` / Outbox table fits 85% of enterprise apps much more simply than full Event Sourcing.',
    referenceDoc: 'DDD & Event Sourcing — Snapshots & Pragmatic Adoption'
  },
  {
    id: 'qja2-10',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What problem does **Circuit Breaking + Request Coalescing (SingleFlight)** solve when an unexpected 50,000 users refresh the homepage simultaneously while a 60s Redis key (`homepage_config`) expires?',
    options: [
      { id: 'a', text: 'Request coalescing lets ONE leader fetch/compute the config from DB while the other 49,999 in-flight pod requests await that single rebuild—preventing the cache-miss stampede from crushing PostgreSQL.', rationale: 'Even if Redis key expired, collapsing duplicate identical concurrent DB fetches keeps DB load to 1 query per pod.' },
      { id: 'b', text: 'Drops 49,999 users with HTTP 404 permanently.', rationale: 'Coalesced waiters receive the freshly rebuilt cached response cleanly.' },
      { id: 'c', text: 'Turns off TLS encryption during spikes.', rationale: 'Unrelated to TLS.' },
      { id: 'd', text: 'Increases Redis TTL to infinite even when config updates.', rationale: 'Still respects clean TTL invalidation + soft-TTL background refresh.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Collapsing duplicate concurrent misses (`Caffeine.refreshAfterWrite` / `@Cacheable(sync=true)` / distributed lock).',
    explanation: 'Combining a tiny L1 local Caffeine cache (`10s` TTL) + Redis L2 cache (`60m ± jitter` + soft-TTL async refresh) shields PostgreSQL completely against homepage thundering herds.',
    referenceDoc: 'High-Scale Caching — Two-Tier L1 Caffeine + L2 Redis'
  },
  {
    id: 'qja2-11',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When designing a **Chat / Enterprise Messaging System** (1:1 and team channels up to 500 members) with offline mobile sync and unread badges, how should **Message Sequence Ordering** across multi-device clients work cleanly?',
    options: [
      { id: 'a', text: 'Assign monotonic **server-generated per-channel sequence IDs / TSIDs** (never client device wall-clocks!), persist messages per channel partition, and have clients sync missing messages cleanly via `GET /channels/{id}/messages?afterSeq=...`.', rationale: 'Client mobile/laptop clocks skew by minutes or hours; server monotonic IDs guarantee total per-channel message order and gap-free offline catchup.' },
      { id: 'b', text: 'Sort messages across servers strictly using browser `new Date().toISOString()`.', rationale: 'Client clock skew corrupts conversation order cleanly.' },
      { id: 'c', text: 'Send messages strictly peer-to-peer between React tabs without persistence.', rationale: 'Offline devices miss messages completely.' },
      { id: 'd', text: 'Poll every channel every 200ms over HTTP even when idle.', rationale: 'Use WebSocket/SSE push for live sessions + cursor `afterSeq` sync on reconnect.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Never trust client wall clocks for distributed message ordering—use server monotonic/TSID sequences.',
    explanation: 'Track `last_read_seq` per `(user_id, channel_id)` rather than storing N per-message read rows for huge channels—making unread count `latest_channel_seq - last_read_seq` `O(1)`!',
    referenceDoc: 'System Design — Chat Messaging & Unread Cursor Math'
  },
  {
    id: 'qja2-12',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-2',
    difficulty: 'Core',
    type: 'single',
    prompt: 'What is the fundamental trade-off between **Pull-Based (Polling/Long-Polling/SSE/Kafka Consumer)** vs **Push-Based (Webhooks/WebSockets)** integration architectures?',
    options: [
      { id: 'a', text: 'Push offers lowest event latency cleanly yet requires receivers to expose reachable endpoints and survive burst spikes (rate limits/backpressure); Pull lets consumers pace throughput cleanly at their own speed and replay history at slight latency/complexity cost.', rationale: 'Picking Push for live UI/webhooks + Pull (Kafka/SQS workers) for bursty backend ingestion gives rock-solid backpressure.' },
      { id: 'b', text: 'Pull architectures cannot recover from downstream restarts.', rationale: 'Pull queues (`Kafka`, `SQS`) naturally retain unacked events during receiver downtime!' },
      { id: 'c', text: 'Push webhooks never require retries.', rationale: 'Webhook senders must still implement retries + exponential backoff + DLT.' },
      { id: 'd', text: 'Kafka forces consumers into synchronous Push HTTP callbacks.', rationale: 'Standard Kafka consumers poll (`pull`) batches cleanly at their own processing pace.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Backpressure & burst absorption (Pull queues) vs instant delivery (Push WebSockets/Webhooks).',
    explanation: 'Remember why Kafka uses consumer `poll()` (pull): each consumer pulls only as fast as its DB can absorb, preventing fast brokers from drowning slow consumers.',
    referenceDoc: 'Distributed Architecture — Push vs Pull Backpressure'
  },
  {
    id: 'qja2-13',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In an enterprise **SSO + API Gateway** setup handling 10,000 microservices RPS, why should downstream microservices verify **short-lived JWTs locally via cached JWKS public keys** instead of calling the Auth Server (`/oauth/introspect`) synchronously on every single API request?',
    options: [
      { id: 'a', text: 'Local RSA/ECDSA signature verification takes microseconds with zero network hop, eliminating the Identity Provider as a synchronous single point of failure and bottleneck under 10k RPS.', rationale: 'Cache JWKS public keys (refreshing cleanly on unknown `kid` with rate-limiting) so auth checks stay ultra-fast and fault-tolerant.' },
      { id: 'b', text: 'JWT verification in memory bypasses checking token expiration `exp`.', rationale: '`JwtDecoder` still enforces `exp`, `nbf`, `iss`, and `aud` locally.' },
      { id: 'c', text: 'Calling `/oauth/introspect` synchronously scales linearly for free.', rationale: 'Turns every single microservice read into an external Auth DB lookup!' },
      { id: 'd', text: 'JWKS public keys must remain secret inside Kubernetes.', rationale: 'Public verification keys (`JWKS`) are safely public; private signing keys stay strictly inside the Identity Provider.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Local stateless JWKS signature verification vs synchronous IdP introspection bottleneck.',
    explanation: 'Reserve `/introspect` or Redis `jti` deny-list checks strictly for opaque tokens or specific ultra-sensitive operations while using locally cached JWKS keys for scale.',
    referenceDoc: 'OAuth2 Resource Server — Local JWKS Verification Performance'
  },
  {
    id: 'qja2-14',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-2',
    difficulty: 'Architectural',
    type: 'single',
    prompt: 'When designing a **Feature Flagging & Experimentation Platform** (supporting instant kill-switches across 50 Spring Boot pods + React clients with <1s propagation and zero outage even if the Flag Service goes down):',
    options: [
      { id: 'a', text: 'Evaluate rules **locally in-memory** inside SDKs using consistent hashing (`murmur3(userId + flagKey) % 100`) synced via CDN/SSE streaming diffs, with safe **compiled-in defaults** if Flag Control Plane is unreachable.', rationale: 'In-process deterministic bucketing eliminates network round-trips per `if (flagEnabled)` check and survives control-plane outages cleanly.' },
      { id: 'b', text: 'Make a synchronous REST call to the Flag database for every `if (flag)` check inside loops.', rationale: 'Adds 20+ HTTP calls per request and crashes the whole app if Flag DB blips!' },
      { id: 'c', text: 'Use `Math.random() < 0.1` on every render.', rationale: 'Random flips every page refresh—users jump randomly between v1 and v2 experiences!' },
      { id: 'd', text: 'Require full Kubernetes rolling restarts to toggle a feature off during a Sev-1.', rationale: 'Kills instant kill-switch recovery speed.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Local deterministic hash bucketing + SSE/CDN rule sync + fail-safe defaults.',
    explanation: 'Deterministic hash bucketing keeps users consistently in `v2` across page reloads and microservices without central runtime round-trips.',
    referenceDoc: 'Feature Flagging Architecture — Deterministic Bucketing & Local SDKs'
  },
  {
    id: 'qja2-15',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'How do you prevent **Split-Brain** or duplicate execution when building a **Leader-Elected Background Coordinator** across 3 Spring Boot pods in Kubernetes?',
    options: [
      { id: 'a', text: 'Use **Kubernetes Lease API / etcd / ZooKeeper / PostgreSQL Advisory Lock with monotonic Fencing Token**—and verify the fencing token on downstream writes so a paused/stale ex-leader can never commit outdated mutations.', rationale: 'Simple heartbeat pings without lease TTLs & fencing tokens fail during asymmetric network partitions or GC freezes.' },
      { id: 'b', text: 'Elect whichever pod has the alphabetically smallest hostname.', rationale: 'Hostname comparisons don’t revoke stale leaders during network partitions.' },
      { id: 'c', text: 'Let all 3 pods run as leader concurrently and pick randomly.', rationale: 'Guarantees duplicate conflicting mutations.' },
      { id: 'd', text: 'Hardcode Pod IP `10.0.1.5` in Java.', rationale: 'Pod IPs change on every reschedule.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Kubernetes Leases (`Lease` resource / Spring Integration Leader) + monotonic Fencing Tokens.',
    explanation: 'Often better yet: make jobs **stateless & idempotent** (`SKIP LOCKED` / ShedLock / K8s `CronJob`) so single-leader coordination isn’t needed at all!',
    referenceDoc: 'Distributed Consensus — Leases & Fencing Tokens'
  },
  {
    id: 'qja2-16',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When architecting a **Bulk CSV / Excel Import (100,000 rows)** uploaded via React admin portal into a Spring Boot + PostgreSQL SaaS:',
    options: [
      { id: 'a', text: 'Upload file to S3 via pre-signed URL -> return `202 Accepted` (`jobId`) -> async worker streams CSV line-by-line cleanly, validates schema, chunks valid rows via JDBC `batchUpdate` (500 rows/tx), writes per-row validation error report back to S3, and streams progress over SSE/polling.', rationale: 'Constant `O(1)` memory streaming + chunked JDBC batches + detailed downloadable error report gives resilience on massive client imports.' },
      { id: 'b', text: 'Parse all 100,000 rows inside `MockMultipartFile` -> `jpaRepo.saveAll(100k)` inside ONE synchronous HTTP controller request.', rationale: 'Gateway times out at 60s, L1 Persistence Context OOMs the pod, and one bad row at #99,999 rolls back the entire 10-minute upload!' },
      { id: 'c', text: 'Convert CSV into 100,000 separate HTTP requests fired simultaneously from React `forEach`.', rationale: 'DDoSes your own backend and hits browser 6-connection domain limits.' },
      { id: 'd', text: 'Ignore invalid rows silently without telling the admin which rows failed.', rationale: 'Admins need an exact downloadable row-number error summary.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'S3 Upload -> `202 Accepted` -> Streaming CSV chunk batching -> S3 Error Report.',
    explanation: 'Deloitte enterprise admin portals almost always include massive Excel/CSV onboarding imports—knowing S3 staging + `202` async chunked ingestion + row-level error CSV download is a huge interview win.',
    referenceDoc: 'Enterprise Ingestion Architecture — Streaming Bulk Imports'
  },
  {
    id: 'qja2-17',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-2',
    difficulty: 'Core',
    type: 'single',
    prompt: 'What is the primary architectural benefit of **Anti-Corruption Layer (ACL)** adapters when integrating a clean new Spring Boot domain model with a messy legacy 1990s SAP / Mainframe SOAP API?',
    options: [
      { id: 'a', text: 'Translates cryptic legacy SOAP fields (`KUNNR_01`, magic `"Z9"` status codes) strictly at the integration boundary so messy vendor models never leak into and pollute core domain entities, React UIs, or sibling services.', rationale: 'An ACL lets you swap or modernize the legacy backend later without rewriting every domain service and React screen.' },
      { id: 'b', text: 'Compresses XML tags using gzip.', rationale: 'ACL is a Domain-Driven Design boundary isolation pattern, not compression.' },
      { id: 'c', text: 'Bypasses authentication against SAP.', rationale: 'Adapters carry proper mutual-TLS/service credentials cleanly.' },
      { id: 'd', text: 'Shares SAP’s undocumented database tables directly with React components.', rationale: 'Exactly the coupling an ACL prevents!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'DDD boundary translation isolating clean domain code from messy legacy schemas.',
    explanation: 'In Deloitte legacy-modernization interviews, always place an Anti-Corruption Layer between modernized Spring microservices and legacy SOAP/Mainframe/ERP systems.',
    referenceDoc: 'Domain-Driven Design — Anti-Corruption Layer (ACL)'
  },

  // ja-d2: Cloud, Docker, Kubernetes & CI/CD (13 Qs)
  {
    id: 'qja2-18',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Kubernetes, what is the critical difference between **`resources.requests`** and **`resources.limits`** for CPU and Memory on Spring Boot pods?',
    options: [
      { id: 'a', text: '**`requests`** govern K8s Scheduler placement (guaranteed minimum) and HPA % math; exceeding **`limits.memory`** triggers instant **`OOMKill` (Exit 137)**, while exceeding **`limits.cpu`** triggers CFS CPU **throttling** (not pod termination!).', rationale: 'Know CPU throttling vs Memory OOMKill—many teams omit `limits.cpu` (setting `requests.cpu` accurately while avoiding artificial burst throttling) OR size CPU limits thoughtfully!' },
      { id: 'b', text: 'Exceeding `limits.cpu` triggers instant OOMKill (137).', rationale: 'CPU is compressible—exceeding `limits.cpu` causes CFS throttling latency spikes, NOT OOMKill.' },
      { id: 'c', text: 'Exceeding `limits.memory` politely throttles allocation without killing.', rationale: 'Memory is incompressible—breaching cgroup memory limits triggers kernel OOMKill!' },
      { id: 'd', text: '`requests` is ignored by Kubernetes scheduling.', rationale: 'The scheduler relies strictly on `requests` to bin-pack pods onto nodes.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Compressible CPU (`throttling`) vs Incompressible Memory (`OOMKill 137`).',
    explanation: 'Setting overly tight `limits.cpu` (like `500m`) on Spring Boot apps causes painful JVM JIT/GC startup throttling pauses while the host node sits mostly idle!',
    referenceDoc: 'Kubernetes Resource Management — Requests vs Limits & CPU Throttling'
  },
  {
    id: 'qja2-19',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why should production Kubernetes deployments define a **`PodDisruptionBudget` (PDB)** alongside `minReplicas >= 2` and multi-AZ **`topologySpreadConstraints`**?',
    options: [
      { id: 'a', text: 'Ensures voluntary node drains/cluster upgrades (`kubectl drain` / EKS managed node upgrades) never evict all replicas simultaneously (`minAvailable: 1` or `maxUnavailable: 1`), preserving high availability across AZs.', rationale: 'Without a PDB and AZ spreading, node upgrades or single-AZ issues can take an entire service offline.' },
      { id: 'b', text: 'Caps AWS EC2 billing costs automatically.', rationale: 'PDB governs voluntary Kubernetes evictions to maintain uptime.' },
      { id: 'c', text: 'Turns off Kubernetes horizontal autoscaling.', rationale: 'Works cleanly alongside HPA.' },
      { id: 'd', text: 'Stores database backups inside etcd.', rationale: 'Pure availability scheduling policy.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Protecting uptime during EKS/AKS node upgrades and AZ failures.',
    explanation: 'Note the famous PDB gotcha: never set `minAvailable: 100%` or `maxUnavailable: 0`—that blocks Kubernetes node maintenance drains forever!',
    referenceDoc: 'Kubernetes Reliability — PodDisruptionBudget & Topology Spread'
  },
  {
    id: 'qja2-20',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-2',
    difficulty: 'Architectural',
    type: 'single',
    prompt: 'Compare **GitOps (ArgoCD / Flux)** pull-based Kubernetes deployments against imperative **`kubectl apply` push pipelines** in Jenkins/GitHub Actions.',
    options: [
      { id: 'a', text: 'GitOps continuously reconciles desired Git cluster state from INSIDE the cluster (eliminating external cluster-admin kubeconfig secrets in CI, auto-detecting/fixing manual configuration drift, and giving instant Git-revert rollbacks).', rationale: 'Pull-based GitOps strengthens security boundaries and auditability across multi-cluster enterprise platforms.' },
      { id: 'b', text: 'GitOps forbids Kubernetes Secrets encryption (SOPS/ExternalSecrets).', rationale: 'ArgoCD pairs cleanly with External Secrets Operator / AWS Secrets Manager / SealedSecrets (never commit raw Secrets in Git!).' },
      { id: 'c', text: '`kubectl apply` push automatically reverts manual `kubectl edit` drift.', rationale: 'Imperative CI push runs blindly once per build and misses live manual drift.' },
      { id: 'd', text: 'ArgoCD compiles Java Maven artifacts.', rationale: 'CI builds/tests/scans the immutable container digest; GitOps updates the target digest tag in the deployment repo and syncs K8s.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Separation of CI (build/test/scan image) and GitOps CD (pull reconciliation & drift repair).',
    explanation: 'Always separate CI repo builds from the GitOps environment manifest repository (updating immutable digests cleanly via PR) paired with **External Secrets Operator** pulling secrets from KMS/Vault at runtime.',
    referenceDoc: 'CNCF GitOps Principles — ArgoCD & External Secrets'
  },
  {
    id: 'qja2-21',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why should an enterprise **Spring Boot Container** enable **`securityContext.readOnlyRootFilesystem: true`** and **`runAsNonRoot: true`** in Kubernetes?',
    options: [
      { id: 'a', text: 'Prevents compromised containers from overwriting binaries/config or dropping persistent malware payloads on the container filesystem, and blocks root-privilege container escapes (mount small `emptyDir` only for `/tmp` if Tomcat/Netty needs temp scratch).', rationale: 'Defense-in-depth Pod Security Standards (`Restricted`) neutralize common post-exploitation steps cleanly.' },
      { id: 'b', text: '`readOnlyRootFilesystem: true` disables PostgreSQL SQL inserts.', rationale: 'Applies only to the container’s local root filesystem, never external databases or `/tmp` `emptyDir`.' },
      { id: 'c', text: 'Java 21 requires running as `UID 0` (root) to bind port 8080.', rationale: 'Any non-privileged port (`>= 1024`, such as `8080`) runs smoothly as unprivileged non-root UID `10001`.' },
      { id: 'd', text: 'Prevents container logs from reaching `stdout`.', rationale: '`stdout`/`stderr` streams bypass the root filesystem cleanly.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Kubernetes Pod Security (`runAsNonRoot`, `readOnlyRootFilesystem`, drop `ALL` capabilities + `/tmp emptyDir`).',
    explanation: 'Remember to mount an explicit size-bounded `emptyDir` at `/tmp` when setting `readOnlyRootFilesystem: true`, since Tomcat work dirs and JRE diagnostic temp files write to `/tmp`.',
    referenceDoc: 'Kubernetes Pod Security Standards — Restricted Profile'
  },
  {
    id: 'qja2-22',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When tuning **Spring Boot Startup Time** on Kubernetes autoscaling (HPA needing pods ready fast during sudden 5x bursts), which two Spring/JVM techniques accelerate boot from 18s down to ~2–4s cleanly?',
    options: [
      { id: 'a', text: 'Use **JVM AppCDS (Class Data Sharing)** (`spring.context.checkpoint` / Spring Boot 3.3+ CDS `-XX:SharedArchiveFile`) and/or **CRaC** / **GraalVM Native Image** for ultra-fast cold starts where reflection limits fit cleanly.', rationale: 'Spring Boot 3.3+ AppCDS cuts startup memory & boot time ~30–40% effortlessly with ZERO GraalVM compatibility tradeoffs, while GraalVM Native fits sub-100ms serverless/scale-to-zero!' },
      { id: 'b', text: 'Turn on `spring.main.lazy-initialization=true` blindly in production web services.', rationale: 'WARNING: global `lazy-initialization=true` pushes slow first-request compilation/bean-creation latency onto the very first live user request AND hides startup bean errors!' },
      { id: 'c', text: 'Disable Flyway and Spring Security.', rationale: 'Unsafe.' },
      { id: 'd', text: 'Increase `-Xms` to 32GB on a 2GB container.', rationale: 'Triggers instant OOM.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'AppCDS (`Boot 3.3+`) vs GraalVM Native Image tradeoffs + why global `lazy-initialization` hurts prod first-request latency.',
    explanation: 'Mention AppCDS for zero-risk Spring Boot startup gains (and GraalVM Native vs standard JIT peak-throughput tradeoff: JIT still wins sustained high-throughput long-running APIs!).',
    referenceDoc: 'Spring Boot 3.3+ Docs — Class Data Sharing (CDS) & GraalVM'
  },
  {
    id: 'qja2-23',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In AWS cloud networking for a secure Spring Boot + RDS PostgreSQL microservice deployment, where should **Application Pods (EKS/ECS)** and **RDS Databases** live across VPC subnets?',
    options: [
      { id: 'a', text: 'Public internet ingress hits **Application Load Balancer / CloudFront in Public Subnets** -> **Spring Boot ECS/EKS pods in Private Subnets** (egress via NAT/VPC Endpoints) -> **RDS PostgreSQL in Isolated Private DB Subnets** with strict Security Group rules (`App-SG -> DB-SG:5432` only).', rationale: 'Neither Spring pods nor RDS databases ever receive public Internet IPs!' },
      { id: 'b', text: 'Enable `Publicly Accessible = Yes` on RDS PostgreSQL (`0.0.0.0/0`) so developers query prod easily from laptops.', rationale: 'Critical cloud audit failure—requires bastion/SSM Session Manager/VPN + IAM auth.' },
      { id: 'c', text: 'Put everything into one single public subnet with no Security Groups.', rationale: 'Violates zero-trust network segmentation.' },
      { id: 'd', text: 'Route internal S3 and Secrets Manager traffic over the public Internet rather than VPC Gateway/Interface Endpoints.', rationale: 'VPC Endpoints keep AWS service calls cleanly inside private AWS backbone routing and save NAT Gateway egress costs!' }
    ],
    correctOptionIds: ['a'],
    nudge: '3-Tier VPC Subnet Segmentation + Security Group chaining + VPC Endpoints.',
    explanation: 'Also call out **NAT Gateway cost savings**: adding an S3 Gateway Endpoint (free!) prevents gigabytes of container/blob traffic from paying per-GB NAT Gateway processing fees.',
    referenceDoc: 'AWS VPC Architecture — 3-Tier Subnets & VPC Endpoints'
  },
  {
    id: 'qja2-24',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-2',
    difficulty: 'Core',
    type: 'single',
    prompt: 'Why should an enterprise **Docker / Kubernetes Logging Setup** configure Spring Boot to log purely JSON to **`stdout` / `stderr`** instead of rolling local log files inside `/var/log/app/*.log` on container disk?',
    options: [
      { id: 'a', text: '12-Factor **Logs as Event Streams**: container agents (`Fluent Bit` / `Promtail` / CloudWatch) tail `stdout` directly and ship centrally, whereas writing local rolling files fills ephemeral pod storage (`Evicted` pods!) and loses logs on crash.', rationale: 'Let Kubernetes/node log agents collect structured `stdout` JSON cleanly rather than managing Logback file rotation inside ephemeral containers.' },
      { id: 'b', text: 'Linux containers forbid writing strings to `stdout`.', rationale: 'Containers natively capture `stdout`/`stderr`.' },
      { id: 'c', text: 'Logback `RollingFileAppender` deletes Kibana dashboards.', rationale: 'Local disk rotation wastes ephemeral node storage.' },
      { id: 'd', text: 'Docker deletes `stderr` every 10 seconds.', rationale: 'Node containerd logs persist cleanly until shipped and rotated by kubelet.' }
    ],
    correctOptionIds: ['a'],
    nudge: '12-Factor Factor XI: Treat logs as event streams written to `stdout`.',
    explanation: 'Note: when using synchronous blocking `stdout` ConsoleAppender at extreme throughput (`>10k log lines/sec`), either keep INFO logs focused/concise or wrap Logback `AsyncAppender` (`neverBlock=true`) so slow log shipping never stalls request threads!',
    referenceDoc: '12-Factor App — Logs & Kubernetes Fluent Bit Collection'
  },
  {
    id: 'qja2-25',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When configuring **Build Caching in GitHub Actions / CI** for a monorepo containing both a Java 21 **Maven/Gradle** backend and a **Vite React** frontend, what keeps PR feedback loops fast (< 4 min) safely?',
    options: [
      { id: 'a', text: 'Use **path-filtered jobs (`paths: backend/**`, `frontend/**`)** alongside dependency caches (`actions/setup-java` Maven/Gradle cache, `actions/setup-node` npm cache) and parallel matrix execution.', rationale: 'Skipping heavy Testcontainers backend runs on pure CSS copy edits—while enforcing full checks on shared contract/config changes—keeps developer velocity high.' },
      { id: 'b', text: 'Download 500MB of Maven Central JARs and `node_modules` fresh with zero cache on every commit.', rationale: 'Wastes minutes of network download per run.' },
      { id: 'c', text: 'Skip unit tests whenever a PR touches `.java` files.', rationale: 'Must run affected service tests + contract verification.' },
      { id: 'd', text: 'Merge all unit tests and Playwright E2E sequentially in 1 single runner thread.', rationale: 'Parallel CI stages cut wall-clock PR wait times by 3x–5x.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Path-filtered parallel CI + dependency layer caching.',
    explanation: 'Remember to keep branch protection **required status checks** compatible with path-filtered CI (e.g., via a lightweight `ci-gate` aggregator workflow or `dorny/paths-filter` reporting skipped checks cleanly as passed!).',
    referenceDoc: 'GitHub Actions Best Practices — Monorepo Caching & Gate Jobs'
  },
  {
    id: 'qja2-26',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What happens if an AWS **Application Load Balancer (ALB)** idle timeout is left at default **`60s`**, while Tomcat’s `server.tomcat.keep-alive-timeout` is shorter (`20s`)—OR inversely, why should backend **`keepAliveTimeout`** be slightly **LONGER** than the upstream ALB idle timeout?',
    options: [
      { id: 'a', text: 'If the backend closes an idle keep-alive TCP connection right as the ALB reuses it (`Race condition`), users receive random **`502 Bad Gateway`** errors! Always set Tomcat/Node keep-alive timeout **strictly greater** (e.g., `65s` vs ALB `60s`).', rationale: 'Classic cloud SRE pitfall: ALB must always initiate closing idle pooled connections before the backend server drops them!' },
      { id: 'b', text: 'Tomcat keep-alive should always be 5 seconds while ALB is 300 seconds.', rationale: 'Creates maximum random 502 race windows.' },
      { id: 'c', text: 'Keep-alive timeouts govern database password expiration.', rationale: 'Governs persistent HTTP/1.1 TCP socket reuse.' },
      { id: 'd', text: 'ALB never reuses TCP connections.', rationale: 'ALBs actively pool/reuse keep-alive connections cleanly when HTTP/1.1 targets allow.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Backend `keepAliveTimeout` (`65s`) > Load Balancer idle timeout (`60s`) stops intermittent 502s!',
    explanation: 'Whenever intermittent `502 Bad Gateway` errors appear with zero error logs inside Spring Boot, immediately inspect ALB vs Nginx/Tomcat keep-alive timeout asymmetry!',
    referenceDoc: 'AWS ALB Troubleshooting — Intermittent 502 Keep-Alive Race'
  },
  {
    id: 'qja2-27',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'How do you manage **Cloud Cost Optimization (FinOps)** cleanly in a Deloitte enterprise Kubernetes + AWS Java/React deployment without sacrificing production SLAs?',
    options: [
      { id: 'a', text: 'Right-size pod requests/limits via actual VPA/Prometheus metrics, run **Karpenter / Spot instances** on stateless non-critical workers & non-prod clusters, schedule dev/QA cluster scale-to-zero nights/weekends, enforce S3 Intelligent-Tiering/lifecycle rules, and apply Savings Plans on baseline prod compute.', rationale: 'Target idle waste (oversized requests, always-on dev environments, unarchived logs) before squeezing prod headroom.' },
      { id: 'b', text: 'Run all primary PostgreSQL databases exclusively on preemptible Spot VMs with zero backups.', rationale: '2-minute Spot interruptions corrupt availability on primary stateful DBs.' },
      { id: 'c', text: 'Turn off staging environments permanently and test directly in prod.', rationale: 'Severe operational risk.' },
      { id: 'd', text: 'Retain debug trace telemetry 100% uncompressed forever in CloudWatch.', rationale: 'Debug trace/log bloat often dwarfs compute spend—use sampling + retention policies.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Stateless Spot/Karpenter + off-hours dev shutdown + right-sizing + log retention.',
    explanation: 'Spot nodes work safely when pods handle `SIGTERM` cleanly across multi-AZ diverse instance types—never place stateful primary DBs or single-replica critical coordinators on Spot.',
    referenceDoc: 'AWS FinOps & Kubernetes Cost Optimization'
  },
  {
    id: 'qja2-28',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When troubleshooting a Docker **React Vite Build** where `VITE_API_URL` changes between Dev, QA, and Production environments, why does baking `VITE_API_URL` at `npm run build` compile time violate **"Build Once, Deploy Anywhere"**—and how do teams fix it?',
    options: [
      { id: 'a', text: 'Vite inlines `import.meta.env.VITE_*` statically at compile time! Fix by using **relative same-origin paths (`/api`)** routed via Nginx/CloudFront Ingress OR injecting runtime `/config.js` generated at container boot.', rationale: 'Relative `/api` paths (or runtime `env-config.js`) let the exact same immutable React Docker digest promote cleanly across Dev, Staging, and Prod!' },
      { id: 'b', text: 'Recompile `vite build` separately for every customer deployment.', rationale: 'Breaks immutable artifact promotion and invalidates QA sign-off on exact tested bits.' },
      { id: 'c', text: 'Store `VITE_SECRET_DB_PASSWORD` safely inside Vite `.env.production` for React to read.', rationale: 'EVERY `VITE_*` variable compiles into public readable client JS! Never put backend secrets in `VITE_*`!' },
      { id: 'd', text: 'Vite updates `import.meta.env` dynamically inside browser `localStorage`.', rationale: 'Env replacement happens strictly at build bundling time.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Vite build-time env inlining vs relative `/api` routing / runtime `/config.js` + NEVER leak secrets in `VITE_*`.',
    explanation: 'Highlight both insights: (1) use relative `/api` routing via reverse proxy/CloudFront or runtime `/env.js` to keep React images immutable; (2) NEVER put API keys/secrets in `VITE_*` vars because end-users can inspect the JS bundle!',
    referenceDoc: 'Vite Env Variables — Immutable Artifacts & Secret Exposure'
  },
  {
    id: 'qja2-29',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-2',
    difficulty: 'Core',
    type: 'single',
    prompt: 'In Git branching & release strategy for continuous consulting delivery (5–15 developers shipping weekly), why does **Trunk-Based Development + Short-Lived Feature Branches + Feature Flags** beat long-lived multi-month **GitFlow** release branches?',
    options: [
      { id: 'a', text: 'Eliminates painful multi-week merge hell before release day, enables continuous small verified PRs, and lets incomplete work sit dark in production cleanly behind feature toggles.', rationale: 'DORA research consistently links Trunk-Based Development + Feature Flags to elite deployment frequency and lower change-failure rates.' },
      { id: 'b', text: 'Trunk-based development bans PR reviews and CI tests.', rationale: 'Short-lived PRs still pass automated CI checks + peer review before merging to `main` daily.' },
      { id: 'c', text: 'GitFlow merges automatically with zero conflicts.', rationale: 'Long-lived parallel feature/develop/release branches accumulate massive integration drift.' },
      { id: 'd', text: 'Feature flags must stay permanently in code for 10 years.', rationale: 'Remember **Flag Hygiene**: schedule ticket cleanup to remove stale flags once a rollout hits 100% GA!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'DORA Elite Delivery: Trunk-Based Dev + Small PRs + Ephemeral Feature Flags.',
    explanation: 'Remember to mention cleaning up short-lived feature flags promptly post-launch so dead `if (flag)` branches don’t accumulate tech debt.',
    referenceDoc: 'DORA / Accelerate — Trunk-Based Development'
  },
  {
    id: 'qja2-30',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What security risk happens when Kubernetes pods share an overly permissive **`ServiceAccount`** (`default` bound to cluster-admin) or mount unneeded SA tokens automatically?',
    options: [
      { id: 'a', text: 'If an SSRF or RCE flaw hits the pod, attackers read `/var/run/secrets/kubernetes.io/serviceaccount/token` to pivot across the cluster; assign dedicated least-privilege ServiceAccounts and set **`automountServiceAccountToken: false`** on regular app pods.', rationale: 'Standard web APIs rarely query the Kubernetes API directly—disabling automounting shuts down lateral K8s escalation completely.' },
      { id: 'b', text: 'Disabling SA token mounting blocks PostgreSQL connections.', rationale: 'DB auth uses Secrets Manager / IAM DB roles, not K8s API tokens.' },
      { id: 'c', text: 'Default ServiceAccounts always have zero permissions anywhere.', rationale: 'Even if unused, following least privilege (`automountServiceAccountToken: false` + IRSA/Pod Identity per microservice) is best practice.' },
      { id: 'd', text: 'Sharing one ServiceAccount makes IAM AWS CloudTrail auditing clearer.', rationale: 'Per-service IAM Roles for Service Accounts (IRSA / EKS Pod Identity) make CloudTrail blast-radius and auditing crisp!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Least-privilege IRSA / Pod Identity + `automountServiceAccountToken: false`.',
    explanation: 'Assign each microservice its own minimal Kubernetes ServiceAccount + AWS IAM Pod Identity (only the exact S3 bucket/SQS queue it needs) and disable unused K8s API token automounting.',
    referenceDoc: 'Kubernetes Security — ServiceAccount Hygiene & EKS Pod Identity'
  },

  // ja-d3: Enterprise Security, OAuth2/OIDC & Compliance (11 Qs)
  {
    id: 'qja2-31',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-2',
    difficulty: 'Architectural',
    type: 'single',
    prompt: 'When integrating **OAuth 2.1 + OpenID Connect (OIDC)** between React, Spring Cloud Gateway (BFF), and Okta/Entra ID, what is the crucial difference between the **ID Token**, **Access Token**, and **Refresh Token**?',
    options: [
      { id: 'a', text: '**ID Token** proves user identity to the client app (`aud=client_id`, read by BFF only—NEVER send ID tokens as API bearer auth!); **Access Token** authorizes downstream resource APIs (`aud=api://orders`, short TTL); **Refresh Token** stays strictly confidential inside BFF Redis to mint fresh access tokens.', rationale: 'Sending OIDC ID tokens as Bearer tokens to backend microservices confuses authentication with delegated API authorization (`Confused Deputy`!).' },
      { id: 'b', text: 'Access Tokens must be stored in React `localStorage` while ID tokens live in URL hashes.', rationale: 'Keep all OAuth tokens safely server-side in a confidential BFF.' },
      { id: 'c', text: 'Refresh Tokens expire after 10 seconds while Access Tokens last 1 year.', rationale: 'Access Tokens are short-lived (`5–15 min`); Refresh Tokens outlive them securely in confidential storage with rotation.' },
      { id: 'd', text: 'ID Tokens encrypt the user’s PostgreSQL rows.', rationale: 'ID tokens carry signed OIDC identity claims.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Never send an OIDC ID Token as an API Bearer Access Token!',
    explanation: 'Keep token roles strictly separated: ID Token -> Client/BFF login session establishment; Access Token -> Resource API (`aud` validated); Refresh Token -> Confidential BFF rotation only.',
    referenceDoc: 'OpenID Connect & OAuth 2.1 — Token Roles Separation'
  },
  {
    id: 'qja2-32',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What does **OAuth 2.1 Refresh Token Rotation + Reuse Detection** protect against if a thief manages to steal an active Refresh Token once?',
    options: [
      { id: 'a', text: 'Every `/token` refresh issues a brand-new Refresh Token and invalidates the old one; if the old rotated token is replayed later (reuse detected!), the Authorization Server **immediately revokes the entire token family**, forcing clean re-login.', rationale: 'Caps stolen refresh-token utility cleanly and invalidates the compromised session automatically.' },
      { id: 'b', text: 'Allows the exact same refresh token to mint infinite sessions across 50 devices forever.', rationale: 'Single-use rotation invalidates prior refresh tokens immediately.' },
      { id: 'c', text: 'Skips TLS certificate verification on `/token`.', rationale: 'TLS stays strictly enforced.' },
      { id: 'd', text: 'Rotates PostgreSQL root passwords on every login.', rationale: 'Governs OAuth session refresh chains only.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Single-use Refresh Tokens + family revocation on replay.',
    explanation: 'Note why frontend/BFF clients MUST coalesce concurrent 401 refresh calls via a single-flight lock/mutex: otherwise legitimate parallel requests trigger false Refresh Token Reuse alarms!',
    referenceDoc: 'OAuth 2.1 — Refresh Token Rotation & Reuse Detection'
  },
  {
    id: 'qja2-33',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'A Spring Boot API uses `DocumentBuilderFactory` (DOM/SAX XML parser) to ingest legacy B2B partner XML invoices. Which vulnerability triggers critical enterprise penetration findings if left unconfigured?',
    options: [
      { id: 'a', text: '**XXE (XML External Entity Injection)**: attackers craft `<!DOCTYPE foo [ <!ENTITY xxe SYSTEM "file:///etc/passwd"> ]>` to read server files or perform SSRF; explicitly disable `disallow-doctype-decl` and external general/parameter entities.', rationale: 'OWASP Top 10 A05 Security Misconfiguration: disable `DOCTYPE` declarations (`http://apache.org/xml/features/disallow-doctype-decl = true`) on every Java XML parser!' },
      { id: 'b', text: 'Java `DocumentBuilderFactory` disables external entities by default in every version.', rationale: 'Historically enabled by default in JDK XML factories—must be explicitly hardened!' },
      { id: 'c', text: 'XML parsers leak XSS into PostgreSQL tables only.', rationale: 'XXE leaks arbitrary local files and internal cloud metadata endpoints.' },
      { id: 'd', text: 'Jackson JSON causes XXE automatically.', rationale: 'XXE specifically targets XML parsers (note `XmlMapper` should also explicitly use hardened `XMLInputFactory`!).' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Disabling `DOCTYPE` & external entities (`XXE`) on legacy XML parsers.',
    explanation: 'Always configure `disallow-doctype-decl = true` and `ACCESS_EXTERNAL_DTD = ""` on `DocumentBuilderFactory`, `SAXParserFactory`, and `XMLInputFactory`.',
    referenceDoc: 'OWASP XXE Prevention Cheat Sheet — Java'
  },
  {
    id: 'qja2-34',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In a React + Spring Boot enterprise app, what happens if an admin downloads an untrusted user-supplied string cleanly from PostgreSQL into a **CSV Export** (`=cmd|\' /C calc\'!A0` or `=HYPERLINK(...)`) opened in Microsoft Excel?',
    options: [
      { id: 'a', text: '**CSV Formula Injection (DDE / Excel Formula Execution)**: cells starting with `=`, `+`, `-`, `@`, `\\t`, or `\\r` execute Excel formulas/commands on finance analysts’ laptops! Prefix risky leading characters cleanly (e.g., single-quote escape or strict sanitization) at CSV generation time.', rationale: 'Deloitte audit teams flag unescaped CSV exports regularly on financial admin portals!' },
      { id: 'b', text: 'Excel treats `=cmd|...` strictly as harmless plain text always.', rationale: 'Excel interprets leading `=`, `+`, `-`, `@` characters as formulas unless neutralized.' },
      { id: 'c', text: 'React JSX escaping prevents formula injection inside downloaded `.csv` files.', rationale: 'CSV export endpoints run on Spring Boot without JSX rendering.' },
      { id: 'd', text: 'Setting `Content-Type: text/csv` disables Excel formulas.', rationale: 'Content-Type does not neutralize leading `=` cells in Excel.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Preventing CSV Formula Injection (`=`, `+`, `-`, `@`) on downloadable Excel/CSV reports.',
    explanation: 'Neutralize cells starting with `=`, `+`, `-`, `@`, tab, or CR cleanly when writing CSV exports (and note OWASP guidance on quoting + prefixing `\'` while documenting for downstream automated parsers).',
    referenceDoc: 'OWASP CSV Injection Defense'
  },
  {
    id: 'qja2-35',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When implementing **Audit Trails** for regulated healthcare/banking entities (`HIPAA`, `SOX`, `SOC 2`), why must audit event records be written to an **append-only isolated store / WORM S3 archive** rather than editable application tables where admins hold `UPDATE`/`DELETE` SQL roles?',
    options: [
      { id: 'a', text: 'Separation of duties & non-repudiation: even compromised app admins or rogue DBAs cannot silently alter or erase historical compliance audit trails if audit streams land in restricted append-only storage with cryptographic hash chaining or S3 Object Lock.', rationale: 'Immunity against tampering satisfies SOC 2 / SOX / HIPAA forensic integrity controls.' },
      { id: 'b', text: 'Append-only stores speed up React CSS animations.', rationale: 'Addresses forensic integrity and compliance governance.' },
      { id: 'c', text: 'App admins need `DELETE` permissions on `audit_logs` for daily cleanup.', rationale: 'Lifecycle retention runs via automated immutable policies/partitions—never ad-hoc admin `DELETE`.' },
      { id: 'd', text: 'PostgreSQL logs delete old orders automatically.', rationale: 'Audit provenance requires explicit immutable retention.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Tamper-evident append-only audit streams + separation of duties.',
    explanation: 'Record `(who, on_behalf_of, action, resource_id, before/after_diff_redacted, timestamp, trace_id, source_ip)` cleanly into an immutable audit log pipeline.',
    referenceDoc: 'SOC 2 / HIPAA Audit Logging & Tamper-Resistant Archives'
  },
  {
    id: 'qja2-36',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-2',
    difficulty: 'Core',
    type: 'single',
    prompt: 'In Spring Security, why does **`@EnableWebSecurity`** paired with strict **`authorizeHttpRequests`** recommend ending rules with `.anyRequest().authenticated()` (or `.denyAll()` in high-security zones) instead of `.anyRequest().permitAll()`?',
    options: [
      { id: 'a', text: '**Fail-Closed / Default-Deny Security**: any newly added controller endpoint is protected automatically by default rather than accidentally shipped public on the Internet if a developer forgets a security annotation.', rationale: 'Default-deny prevents accidental unauthenticated routes as microservices evolve.' },
      { id: 'b', text: '`.permitAll()` disables HTTPS TLS globally.', rationale: 'TLS works cleanly—default-allow leaves new endpoints unauthenticated!' },
      { id: 'c', text: '`.denyAll()` blocks logged-in admins from explicitly matched routes above it.', rationale: 'Matchers evaluate top-to-bottom; explicit rules above `.anyRequest().denyAll()` still work normally.' },
      { id: 'd', text: '`.authenticated()` automatically grants `ROLE_ADMIN`.', rationale: 'Requires any valid authenticated principal; combine with role/ownership checks.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Fail-Closed Default-Deny Security Posture.',
    explanation: 'Default-deny ensures forgotten endpoints fail safely (401/403) in tests immediately rather than leaking production data silently.',
    referenceDoc: 'OWASP Secure Design — Fail Securely (Default Deny)'
  },
  {
    id: 'qja2-37',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What vulnerability is **Open Redirect** (`GET /auth/login?next=https://phishing-evil.com`), and how do React + Spring Boot BFF login callbacks stop it?',
    options: [
      { id: 'a', text: 'Post-login redirects to unvalidated `next` query URLs trick users clicking legitimate corporate links into landing on phishing clones; strictly allowlist **relative paths starting with single `/` (not `//evil.com`)** or exact pre-registered origins.', rationale: 'Notice the `//evil.com` protocol-relative bypass—`url.startsWith("/")` alone IS NOT enough without verifying `!url.startsWith("//")` and URI host parsing!' },
      { id: 'b', text: 'Check only `next.contains("deloitte.com")` anywhere in the URL.', rationale: 'Trivially bypassed with `https://evil.com/?q=deloitte.com` or `https://deloitte.com.evil.com`!' },
      { id: 'c', text: 'Allow any `https://` redirect globally.', rationale: 'Phishing domains hold valid HTTPS Let’s Encrypt certificates!' },
      { id: 'd', text: 'OAuth `state` parameter prevents Open Redirect automatically without redirect validation.', rationale: 'Validate `redirect_uri` / `next` explicitly against exact registered allowlists or safe local path parsing.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Beware `//evil.com` and `client.com.evil.com` bypasses on redirect validators!',
    explanation: 'Validate post-login targets strictly via `UriComponentsBuilder` verifying relative origin or exact host equality against an explicit origin allowlist.',
    referenceDoc: 'OWASP Unvalidated Redirects & Forwards Cheat Sheet'
  },
  {
    id: 'qja2-38',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When handling **Clickjacking** protection on sensitive enterprise React admin/payment screens (or selective CRM iframe embedding), which header replaces deprecated `X-Frame-Options` cleanly?',
    options: [
      { id: 'a', text: '`Content-Security-Policy: frame-ancestors \'none\';` (or `frame-ancestors https://trusted-portal.client.com` for explicit allowed parent origins).', rationale: '`frame-ancestors` supports fine-grained origin lists natively across modern browsers and supersedes `X-Frame-Options`.' },
      { id: 'b', text: '`Access-Control-Allow-Origin: *`', rationale: 'CORS controls JS API reads, NOT `<iframe>` clickjacking framing.' },
      { id: 'c', text: '`Referrer-Policy: no-referrer`', rationale: 'Controls `Referer` header leakage, not framing.' },
      { id: 'd', text: 'JavaScript `if (top !== self)` framebusting alone.', rationale: 'Can be bypassed cleanly with HTML `<iframe sandbox>` blocking scripts.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Modern CSP framing directive (`frame-ancestors`).',
    explanation: 'Keep `X-Frame-Options: DENY` for legacy compatibility alongside `Content-Security-Policy: frame-ancestors \'none\'` (note: Spring Security enables `X-Frame-Options: DENY` automatically!).',
    referenceDoc: 'OWASP Clickjacking Defense — CSP frame-ancestors'
  },
  {
    id: 'qja2-39',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'How should **Sensitive Field-Level PII** (like SSN, Tax ID, or Bank Account Numbers) stored in PostgreSQL still support **exact lookup (`findBySsn`)** without keeping raw plaintext SSNs searchable in SQL logs or DB dumps?',
    options: [
      { id: 'a', text: 'Store encrypted ciphertext (`AES-256-GCM` via KMS DEK) PLUS a keyed **HMAC-SHA256 blind index (`ssn_hmac`)** derived from a server pepper key in Secrets Manager for indexed exact lookups—NEVER plain unsalted SHA-256!', rationale: 'Plain unsalted SHA-256 of a 9-digit SSN can be reversed in seconds (`10^9` possibilities); a secret KMS-backed HMAC blind index prevents rainbow-table cracking while enabling indexed `WHERE ssn_hmac = ?`!' },
      { id: 'b', text: 'Store plaintext `ssn` in a B-Tree index.', rationale: 'Full plaintext DB dump exposure.' },
      { id: 'c', text: 'Hash SSN with plain unsalted `MD5(ssn)`.', rationale: '9-digit SSNs have only 1 billion combinations—cracked in <1 second offline without a secret HMAC pepper!' },
      { id: 'd', text: 'Disable indexing and decrypt every row in Java sequentially.', rationale: 'Fails lookup latency on millions of rows.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Encrypted column + secret-keyed HMAC blind index (`CipherSweet` pattern).',
    explanation: 'Keyed HMAC blind indexes let PostgreSQL index exact PII lookups cleanly without exposing small-domain values like SSNs/phone numbers to brute-force rainbow attacks.',
    referenceDoc: 'Application Cryptography — Encrypted Columns & Blind Indexes'
  },
  {
    id: 'qja2-40',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-2',
    difficulty: 'Core',
    type: 'single',
    prompt: 'Why is **Least-Privilege Database User Separation** (migration user vs runtime app user) critical in production PostgreSQL / Spring Boot deployments?',
    options: [
      { id: 'a', text: 'Run **Flyway/Liquibase** schema migrations with an elevated DDL owner credential during CI/deploy init ONLY, while the runtime Spring Boot app connects with a restricted **DML-only user (`SELECT/INSERT/UPDATE/DELETE`, zero `DROP/ALTER/CREATE`)**—limiting SQLi/compromise blast radius.', rationale: 'Runtime app pods have no legitimate reason to hold `DROP TABLE` or superuser DDL privileges!' },
      { id: 'b', text: 'Runtime apps must connect as PostgreSQL `postgres` superuser for JPA performance.', rationale: 'Superuser runtime accounts violate least privilege and bypass PostgreSQL Row-Level Security (`BYPASSRLS`)!' },
      { id: 'c', text: 'PostgreSQL Row-Level Security enforces cleanly on `postgres` table owners automatically.', rationale: 'CRITICAL FACT: Table owners & superusers **bypass PostgreSQL RLS by default** unless `FORCE ROW LEVEL SECURITY` is set and runtime uses a non-owner role!' },
      { id: 'd', text: 'DML-only roles disable HikariCP.', rationale: 'Hikari works cleanly with any valid DB credential.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'DDL deploy role != DML runtime role (AND remember table owners/superusers bypass Postgres RLS!).',
    explanation: 'Connecting Spring Boot runtime pods as `postgres` superuser silently defeats PostgreSQL Row-Level Security! Always run runtime pods under a restricted non-owner role.',
    referenceDoc: 'PostgreSQL Security — Least Privilege Roles & RLS Ownership Caveat'
  },
  {
    id: 'qja2-41',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When deploying **WAF (AWS WAF / Cloudflare)** + **API Gateway** in front of a React + Spring Boot platform, what should WAF handle vs what MUST still stay enforced inside Spring Boot?',
    options: [
      { id: 'a', text: 'WAF blocks volumetric L7 floods, bot IP reputation, and common SQLi/XSS signatures at the edge; Spring Boot MUST still enforce JWT authentication, RBAC/IDOR tenant checks, Jakarta validation, and parameterized SQL queries (defense-in-depth).', rationale: 'WAF signature rules can have edge bypasses—never treat a WAF as permission to skip parameterized SQL or server AuthZ!' },
      { id: 'b', text: 'Once AWS WAF is enabled, remove `@PreAuthorize`, JWT checks, and parameterized JPA queries.', rationale: 'Disastrous anti-pattern if an internal caller or WAF bypass hits the service.' },
      { id: 'c', text: 'WAF compiles Java bytecode.', rationale: 'Edge L7 traffic filter only.' },
      { id: 'd', text: 'WAF eliminates HTTPS certificates.', rationale: 'Terminate/re-encrypt TLS cleanly at edge & origin.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Defense-in-Depth: Edge WAF shielding + strict in-app AuthZ/parameterized queries.',
    explanation: 'WAFs filter noisy internet exploits and L7 floods cheaply before hitting cloud compute, while application code enforces all business invariants and AuthZ.',
    referenceDoc: 'AWS Security Architecture — Edge WAF + App Defense-in-Depth'
  },

  // ja-d4: Observability, Production Debugging & Testing Pyramid (10 Qs)
  {
    id: 'qja2-42',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When tuning **OpenTelemetry Trace Sampling** (`Head Sampling` vs `Tail Sampling`) on a 20,000 RPS platform, why is **Tail-Based Sampling** inside the OTel Collector so valuable?',
    options: [
      { id: 'a', text: 'Head sampling flips a coin (`5%`) at request start—losing 95% of rare `500` errors and slow 4s latency outliers! Tail sampling inspects the finished trace in the Collector to retain **100% of errors and P99 slow traces** while sampling only ~1–5% of routine fast 200 OKs.', rationale: 'Captures every single production anomaly trace cleanly while keeping tracing vendor bills bounded.' },
      { id: 'b', text: 'Tail sampling logs 0% of errors.', rationale: 'Specifically retains 100% of errors and slow outliers.' },
      { id: 'c', text: 'Head sampling catches every rare latency spike with 1% random sampling.', rationale: '1% head sampling misses 99% of rare edge errors!' },
      { id: 'd', text: 'Tail sampling removes `traceparent` headers.', rationale: 'Still uses full W3C `traceparent` propagation (note: requires routing all spans of the same `traceId` to the same OTel Collector replica via loadbalancing exporter!).' }
    ],
    correctOptionIds: ['a'],
    nudge: '100% Error/Slow Trace retention vs cheap 1–5% normal traffic sampling.',
    explanation: 'Mention the Collector nuance too: Tail Sampling needs `traceId`-aware routing across Collector instances (`groupbytrace` / load-balancing exporter) so all spans of a trace meet before sampling decides.',
    referenceDoc: 'OpenTelemetry Collector — Head vs Tail-Based Sampling'
  },
  {
    id: 'qja2-43',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In live production debugging, a Spring Boot Kubernetes pod exhibits **gradually climbing Off-Heap / RSS memory (`1.2GB -> 1.98GB -> OOMKill 137`)** every 12 hours while Java Heap (`-Xmx1g`) remains flat at `450MB`. Which tool pinpoints native/off-heap leaks?',
    options: [
      { id: 'a', text: 'Enable **JVM Native Memory Tracking (`-XX:NativeMemoryTracking=summary` or `detail` + `jcmd <pid> VM.native_memory baseline/diff`)** and audit DirectByteBuffers (Netty/gRPC), JNI PDF libs, or leaking non-pooled thread stacks.', rationale: 'Heap dumps (`MAT`) miss native leaks; JVM NMT (`VM.native_memory`) pinpoints exact native categories (Internal/Direct, Thread stacks, Metaspace, CodeCache, GC) cleanly.' },
      { id: 'b', text: 'Take an Eclipse MAT Java Heap dump alone—it always shows C++ JNI malloc buffers.', rationale: 'Heap dumps inspect ONLY JVM Java Heap objects (unless tracing `Cleaner` DirectByteBuffer wrappers), missing raw JNI/C native leaks.' },
      { id: 'c', text: 'Lower `-Xms` to `16m`.', rationale: 'Does not inspect or stop native leaks.' },
      { id: 'd', text: 'Disable Prometheus metrics.', rationale: 'Keep telemetry active.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Off-heap native leaks (`-XX:NativeMemoryTracking` + `jcmd VM.native_memory diff`).',
    explanation: 'Pairing Heap monitoring (MAT) with Native Memory Tracking (`NMT`), Thread counts, and Direct Buffer pools gives complete visibility into Exit Code 137 OOMKills.',
    referenceDoc: 'Oracle JDK — Native Memory Tracking (NMT)'
  },
  {
    id: 'qja2-44',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What operational telemetry tells you **before** a full database outage hits that HikariCP is beginning to saturate?',
    options: [
      { id: 'a', text: 'Monitor Micrometer Hikari metrics: `hikaricp_connections_pending` > 0 sustained, `hikaricp_connections_active / hikaricp_connections_max` > 85%, and rising `hikaricp_connections_acquire` P99 latency.', rationale: 'Pending connection threads + rising acquire time warn of pool exhaustion minutes before 30s timeouts cascade into 5xxs.' },
      { id: 'b', text: 'Watch strictly browser CSS bundle size.', rationale: 'Unrelated to backend connection pools.' },
      { id: 'c', text: 'Check `git log` counts daily.', rationale: 'Not live pool telemetry.' },
      { id: 'd', text: 'Wait until customers call Support saying checkout throws 500.', rationale: 'Reactive only—zero proactive alerting.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Actuator/Micrometer `hikaricp.connections.pending` + `.acquire` latency.',
    explanation: 'Spring Boot auto-publishes rich `hikaricp.*` metrics to Prometheus/CloudWatch—put `hikaricp_connections_pending` right on your core microservice SRE Grafana dashboard!',
    referenceDoc: 'Spring Boot Observability — HikariCP Micrometer Metrics'
  },
  {
    id: 'qja2-45',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why should an enterprise React frontend ship **Real User Monitoring (RUM) + Error Tracking** (e.g., Sentry / OpenTelemetry Browser + scrubbed PII) alongside backend telemetry?',
    options: [
      { id: 'a', text: 'Backend server metrics never see client JS crashes, React ErrorBoundary catches, failed CDN chunk loads, third-party script stalls, or poor mobile Core Web Vitals (`INP`/`LCP`)—and matching `traceparent` links browser clicks straight to backend Spring traces!', rationale: 'End-to-end observability includes source-mapped browser error capture and W3C trace propagation from React clicks into Spring controllers.' },
      { id: 'b', text: 'Upload unmasked browser `localStorage` and credit card inputs to third-party trackers.', rationale: 'Always mask sensitive form inputs/PII before sending RUM/Sentry events and keep private source maps uploaded securely in CI (not served publicly!).' },
      { id: 'c', text: 'RUM replaces backend Spring Boot unit tests.', rationale: 'Telemetry observes live production behavior cleanly alongside automated CI tests.' },
      { id: 'd', text: 'Source maps must always be deleted completely so Sentry shows obfuscated minified stack traces.', rationale: 'Upload private `.map` files directly to Sentry/Datadog during CI without hosting `.map` publicly on CDN.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Frontend RUM + private CI source maps + PII scrubbing + end-to-end `traceparent` linking.',
    explanation: 'Upload `.js.map` source maps directly to your error tracker in CI (stripping public `sourceMappingURL` files from S3 if proprietary) so production React crashes show exact TypeScript lines safely.',
    referenceDoc: 'Frontend Observability — RUM, Source Maps & OTel Propagation'
  },
  {
    id: 'qja2-46',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-2',
    difficulty: 'Core',
    type: 'single',
    prompt: 'When reviewing **Load / Performance Testing** (`k6` / `Gatling` / `JMeter`) before a Deloitte client launch, what is the critical difference between **Load Testing**, **Stress/Spike Testing**, and **Soak (Endurance) Testing**?',
    options: [
      { id: 'a', text: '**Load** verifies expected & peak SLA compliance (`p95 < 250ms`); **Stress/Spike** pushes past breaking point (`3x–10x` flash surge) to verify graceful degradation/HPA scaling; **Soak** runs moderate load for hours/overnight to uncover slow memory, connection, or `ThreadLocal` leaks!', rationale: 'A 5-minute load test misses slow memory leaks or Hikari leaks that only crash pods after 4 hours in a Soak test.' },
      { id: 'b', text: 'All three mean clicking "Refresh" 10 times in Chrome DevTools.', rationale: 'Requires scripted distributed load profiles simulating realistic think times and skewed data.' },
      { id: 'c', text: 'Soak tests run for 10 seconds with 1 user.', rationale: 'Endurance/soak tests run sustained load over extended hours.' },
      { id: 'd', text: 'Load tests should hit identical hardcoded `id=1` cached in Redis instead of realistic Zipfian data distributions.', rationale: 'Testing strictly `id=1` fakes 100% cache hit rates and misses real DB N+1/index/lock contention!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Realistic non-uniform test data + Load (SLA) vs Spike (burst/HPA) vs Soak (leaks).',
    explanation: 'Watch out for unrealistic perf tests hitting one cached user ID (`id=1`): seed realistic skewed production data sizes into staging before running `k6`/`Gatling`!',
    referenceDoc: 'Performance Engineering — Load, Spike & Soak Testing'
  },
  {
    id: 'qja2-47',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Java / Spring tests, when is **Classicist / State-Based Testing** (real domain objects, real `@DataJpaTest` Postgres) preferable to heavily mocked **Mockito `@Mock` tests**?',
    options: [
      { id: 'a', text: 'Over-mocking every collaborator couples tests tightly to internal private call sequences (`verify(repo, times(1))`) so harmless refactoring breaks green tests even when behavior stayed identical—test observable state & outputs cleanly, mocking ONLY true external I/O boundaries.', rationale: 'Minimal mocking outside I/O boundaries yields resilient tests that actually catch real integration bugs.' },
      { id: 'b', text: 'Never mock slow external third-party payment vendors even in unit tests.', rationale: 'Mock/stub external payment/SMTP/clock boundaries cleanly in fast unit/slice suites (`WireMock` for HTTP boundaries, fake `Clock` for time!).' },
      { id: 'c', text: 'Mockito verifies PostgreSQL SQL syntax validity automatically.', rationale: 'Mocking `JdbcTemplate` / `JpaRepository` skips real SQL execution completely!' },
      { id: 'd', text: 'Injecting `java.time.Clock` instead of calling `Instant.now()` makes time tests slower.', rationale: 'Injecting `java.time.Clock` (`Clock.fixed(...)`) eliminates brittle `Thread.sleep` tests cleanly!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Don’t over-mock internal logic; inject `Clock` for deterministic time tests & mock only external boundaries.',
    explanation: 'Two pro tips interviewers love: (1) inject `java.time.Clock` so expiration/grace-period tests run deterministically with `Clock.fixed()`; (2) test real SQL queries with `@DataJpaTest` + Testcontainers instead of mocking `JpaRepository` everywhere.',
    referenceDoc: 'Unit Testing Principles — State Verification vs Over-Mocking'
  },
  {
    id: 'qja2-48',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'How does **PostgreSQL `pg_stat_statements`** help full-stack teams catch N+1 and creeping slow-query regressions in staging/production?',
    options: [
      { id: 'a', text: 'Tracks normalized SQL query fingerprints with exact total execution time, call count (`calls` — instantly exposing N+1 queries executed 50,000x/hour!), mean/P95 time, and shared buffer hits/reads.', rationale: 'High `calls × mean_exec_time` pinpoints top DB bottlenecks even when each individual N+1 query runs in 2ms!' },
      { id: 'b', text: 'Automatically adds indexes without DBA review.', rationale: 'It is a diagnostic statistics extension (`CREATE EXTENSION pg_stat_statements`).' },
      { id: 'c', text: 'Logs React frontend bundle sizes.', rationale: 'PostgreSQL server extension only.' },
      { id: 'd', text: 'Replaces Flyway schema migrations.', rationale: 'Pure query telemetry.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Finding death-by-a-thousand-cuts N+1 queries via `calls` + `total_exec_time` in `pg_stat_statements`.',
    explanation: 'Often the deadliest DB bottleneck isn’t one 10-second report—it’s a 3ms `SELECT` firing 40,000 times/minute from an N+1 bug, exposed instantly at the top of `pg_stat_statements` sorted by `total_exec_time`!',
    referenceDoc: 'PostgreSQL Docs — pg_stat_statements Top Offenders'
  },
  {
    id: 'qja2-49',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why should microservice **Smoke Tests / Synthetic Canaries** run continuously against critical flows (`/health`, login token exchange, checkout dry-run/test account) right after every production deployment?',
    options: [
      { id: 'a', text: 'Detects environment-specific config regressions (expired OAuth client secret, broken IAM policy, Ingress routing typo, CORS header mismatch) within 60 seconds—before real customers report failures—and triggers automated Canary rollback.', rationale: 'Unit tests pass even with a broken production Helm ingress config; synthetic probes validate real deployed wiring end-to-end.' },
      { id: 'b', text: 'Generates millions of real fake paid customer invoices.', rationale: 'Synthetic checks use safe read-only probes or isolated test-tenant flags filtered from billing analytics.' },
      { id: 'c', text: 'Eliminates the need for PR unit tests.', rationale: 'Last line of deployment verification alongside PR suites.' },
      { id: 'd', text: 'Replaces Prometheus metrics.', rationale: 'Feeds directly into synthetic availability alerts.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Post-deploy wiring verification (IAM, DNS, CORS, Secrets, Ingress) triggering instant rollback.',
    explanation: 'Automated post-deploy synthetic probes + 5xx Canary checks complete the safe deployment safety net cleanly.',
    referenceDoc: 'Continuous Delivery — Synthetic Probes & Automated Rollback'
  },
  {
    id: 'qja2-50',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What is **Chaos Engineering** (e.g., fault-injection tests killing a Redis primary, delaying Partner API by 5s, or dropping 1 AZ) best used for at an enterprise consulting client?',
    options: [
      { id: 'a', text: 'Validating in controlled staging/GameDay experiments that CircuitBreakers open, K8s readiness probes shift traffic, Kafka rebalances cleanly, and SLO alerts fire as designed BEFORE an unscheduled real outage happens.', rationale: 'Start in staging with clear hypotheses and automatic blast-radius abort conditions rather than blindly killing live prod DBs.' },
      { id: 'b', text: 'Randomly shutting down production customer databases with no rollback plan during Black Friday.', rationale: 'Irresponsible without verified GameDay readiness and tight blast-radius controls.' },
      { id: 'c', text: 'Replacing automated integration tests.', rationale: 'Verifies architectural resilience hypotheses cleanly beyond unit tests.' },
      { id: 'd', text: 'Speeding up Maven builds.', rationale: 'Targets runtime fault tolerance.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Controlled GameDay resilience verification with crisp hypotheses & abort switches.',
    explanation: 'Even lightweight Resilience4j + WireMock timeout/503 failure injection in CI tests verifies 80% of single-dependency fault handling effortlessly.',
    referenceDoc: 'Principles of Chaos Engineering — GameDays & Fault Injection'
  },
  {
    id: 'qja2-51',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-2',
    difficulty: 'Core',
    type: 'single',
    prompt: 'When using **Structured JSON Logging** in Spring Boot across multiple microservices, why is agreeing on a **Standardized Telemetry Log Schema** (`timestamp`, `level`, `service`, `env`, `traceId`, `spanId`, `tenantId`, `httpStatus`, `durationMs`, `errorCode`) essential?',
    options: [
      { id: 'a', text: 'Enables cross-service Splunk/Datadog/Kibana dashboards and automated log-based alerts without brittle regex parsing per team, while keeping sensitive PII/tokens explicitly scrubbed.', rationale: 'Consistent field names across Java and BFF/Node layers turn 30-minute grep hunts into 5-second trace queries.' },
      { id: 'b', text: 'Forces every developer to print ASCII art banners.', rationale: 'Clean machine-parseable JSON removes noise.' },
      { id: 'c', text: 'Allows logging user passwords safely.', rationale: 'Never log passwords, session cookies, or raw JWTs!' },
      { id: 'd', text: 'Eliminates network timeouts.', rationale: 'Accelerates root-cause diagnosis during incidents.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Unified Splunk/ELK JSON fields + strict credential/PII redaction.',
    explanation: 'Spring Boot 3.4+ native ECS/Logstash structured logging support makes uniform JSON schemas effortless across enterprise fleets.',
    referenceDoc: 'Spring Boot Structured Logging & Enterprise Observability Standards'
  },

  // ja-d5: Deloitte Managerial, Agile & Consulting Rounds (9 Qs)
  {
    id: 'qja2-52',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    scenarioContext: 'Deloitte Managerial interviewer asks: *"Tell me about a time a critical production release failed or a tough bug slipped into production under your watch. How did you respond?"*',
    prompt: 'What narrative earns highest senior trust?',
    options: [
      { id: 'a', text: 'Own your part candidly without finger-pointing, walk through fast customer mitigation first (rollback/flag toggle), explain exact root-cause investigation, quantify recovery time, and highlight the permanent automated safeguard you shipped afterward.', rationale: 'Accountability + composure under pressure + systemic engineering prevention is exact 5-YOE leadership signal.' },
      { id: 'b', text: 'Claim you have never shipped a bug in 5 years.', rationale: 'Inauthentic and suggests shallow exposure to real production ownership.' },
      { id: 'c', text: 'Blame QA testers and DevOps completely for not catching your mistake.', rationale: 'Defensive blame-shifting is an immediate managerial rejection flag.' },
      { id: 'd', text: 'Describe fixing a typo in CSS color hex offline.', rationale: 'Too trivial for 5-YOE accountability.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Ownership + Calm Rollback + Root Cause + Systemic Prevention.',
    explanation: 'Deloitte managers look for emotional maturity, transparent communication to stakeholders during incidents, and turning mistakes into permanent CI/monitoring guards.',
    referenceDoc: 'Deloitte Managerial Interview — Ownership & Failure Recovery STAR'
  },
  {
    id: 'qja2-53',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'You join a consulting squad where **two junior Java/React developers repeatedly submit PRs with duplicated business logic, missing tests, and huge 1,500-line commits**, slowing sprint velocity. How do you elevate the team constructively?',
    options: [
      { id: 'a', text: 'Run a lightweight 30-minute **PR & Testing Charter** session (target <300-line vertical PRs, pair-program on the first slice, share a concise PR checklist + clean template tests they can follow), and reinforce positively in supportive reviews.', rationale: 'Mentoring via pairing, clear small examples, and lightweight checklists scales engineering craft far better than harsh critical PR comments.' },
      { id: 'b', text: 'Send sharp public Slack messages calling out their code quality in front of the client manager.', rationale: 'Destroys psychological safety and team trust.' },
      { id: 'c', text: 'Silently take over all complex tickets yourself and assign them only button CSS tweaks.', rationale: 'Creates a hero bottleneck and stalls junior growth.' },
      { id: 'd', text: 'Disable PR reviews altogether so tickets close faster.', rationale: 'Multiplies production defect rates.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Coaching & Pairing + Small PR norms + Supportive Checklist > Hero coding or public criticism.',
    explanation: 'Share real mentoring impact in interviews: pairing on tests/architecture patterns early turns 2–3x slower code reviews into autonomous confident teammates.',
    referenceDoc: 'Senior Engineering Leadership — Mentoring & High-Trust Code Reviews'
  },
  {
    id: 'qja2-54',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-2',
    difficulty: 'Architectural',
    type: 'single',
    prompt: 'A client’s existing React + Spring Boot portal suffers **4.5-second page loads** and executives demand a quick UX turnaround within 3 weeks before an annual investor demo. How do you prioritize fixes pragmatically?',
    options: [
      { id: 'a', text: '**Measure first (1–2 days)**: profile Chrome Network/Lighthouse (`bundle size`, request waterfalls) + Spring Actuator/`pg_stat_statements` to attack top 80/20 wins immediately—usually lazy route splitting, removing 1–2 N+1 JPA endpoints, adding missing composite SQL indexes, and BFF/Redis caching.', rationale: 'Data-driven 80/20 profiling delivers dramatic latency wins in days rather than burning 3 months rewriting frameworks.' },
      { id: 'b', text: 'Propose rewriting the entire React app into Angular and Java into Rust in 3 weeks.', rationale: 'Guaranteed disaster before the demo.' },
      { id: 'c', text: 'Guess blindly and wrap every `<div>` in `React.memo` without measuring whether backend SQL took 4.2 of the 4.5 seconds!', rationale: 'Premature micro-optimizing React renders when PostgreSQL takes 4.2s wastes the entire sprint.' },
      { id: 'd', text: 'Ask the investor demo presenters to refresh the page ahead of time silently.', rationale: 'Does not solve underlying bottlenecks.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Profile end-to-end (Chrome Waterfall + Backend SQL `pg_stat_statements`) -> target the biggest millisecond bottleneck first!',
    explanation: 'Consulting clients love 80/20 pragmatism: isolate whether 4.5s is network bundle bloat (`vite build`), chatty sequential UI waterfalls, N+1 JPA queries, or unindexed SQL—then fix the biggest multiplier first.',
    referenceDoc: 'Full-Stack Performance Triage — End-to-End 80/20 Optimization'
  },
  {
    id: 'qja2-55',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In distributed agile consulting teams (e.g., Deloitte India USI collaborating across timezones with US/EU client product owners), what communication habit prevents end-of-sprint rework?',
    options: [
      { id: 'a', text: 'Document crisp **Acceptance Criteria + API Contract examples** in Jira/Git ahead of coding, surface ambiguous edge cases **early via async written summaries + brief overlap syncs**, and share short 2-minute Loom/screen demos mid-sprint for fast alignment.', rationale: 'Proactive async clarity and mid-sprint visual demos catch misunderstandings days earlier across timezones.' },
      { id: 'b', text: 'Wait until the final day of the 2-week sprint demo to show an unexpected interpretation.', rationale: 'Late surprises derail client trust.' },
      { id: 'c', text: 'Stay silent on missing requirements hoping someone else clarifies eventually.', rationale: 'Passive waiting burns entire sprint days.' },
      { id: 'd', text: 'Schedule 4 hours of ad-hoc status meetings daily.', rationale: 'Over-meeting destroys deep engineering flow.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Async written clarity + OpenAPI contracts + early demo checkpoints across timezones.',
    explanation: 'Deloitte USI teams collaborate heavily across US/EMEA client timezones—highlighting clear async communication, OpenAPI mock previews, and proactive blocker flagging resonates strongly.',
    referenceDoc: 'Global Consulting Delivery — Cross-Timezone Collaboration'
  },
  {
    id: 'qja2-56',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'During a Deloitte behavioral question: *"Why Deloitte / Why are you looking for a change at 5 YOE?"*, what framing lands best?',
    options: [
      { id: 'a', text: 'Connect your hands-on 5-YOE Java + React + cloud delivery depth directly to Deloitte’s strength: solving complex enterprise modernization & high-scale full-stack architecture challenges across major global clients while growing toward technical leadership / solution architect scope.', rationale: 'Positive forward-looking alignment around scale, enterprise consulting variety, and architectural growth.' },
      { id: 'b', text: '"My current manager is terrible and the codebase is garbage."', rationale: 'Negative complaining about current employers raises immediate red flags.' },
      { id: 'c', text: '"I just want an easier job with fewer responsibilities."', rationale: 'Contradicts 5-YOE consulting expectations.' },
      { id: 'd', text: '"I only want to do pure React CSS forever and avoid Java or client calls."', rationale: 'Deloitte Full Stack roles value versatility across backend, frontend, and stakeholder communication.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Positive growth trajectory matching enterprise full-stack modernization & consulting impact.',
    explanation: 'Keep answers positive, concise (~60–90 seconds), and tailored to solving complex multi-domain client architecture problems.',
    referenceDoc: 'Deloitte Behavioral Prep — Motivation & Career Trajectory'
  },
  {
    id: 'qja2-57',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-2',
    difficulty: 'Core',
    type: 'single',
    prompt: 'When evaluating **Build vs Buy** for an enterprise platform capability (e.g., Authentication/SSO, Feature Flags, Search, or Transactional Email vs Core Proprietary Pricing Engine):',
    options: [
      { id: 'a', text: '**Buy / Adopt managed standard services** (Okta/Entra ID, SendGrid/SES, Managed Kafka/OpenSearch) for undifferentiated commodity & security-critical infra, and **Build custom Java/React IP** strictly where proprietary business workflows create unique competitive differentiation.', rationale: 'Consulting leaders focus engineering capacity on high-ROI business differentiators rather than reinventing identity providers or SMTP servers.' },
      { id: 'b', text: 'Build custom cryptographic OAuth2 Identity Servers and custom PDF engines from scratch for every project.', rationale: 'High maintenance & security vulnerability risk on undifferentiated plumbing.' },
      { id: 'c', text: 'Outsource core proprietary pricing logic to unverified third-party SaaS scripts.', rationale: 'Core domain IP should remain well-tested and owned cleanly.' },
      { id: 'd', text: 'Choose strictly whichever option has more GitHub stars regardless of licensing/SOC2.', rationale: 'Always vet TCO, vendor lock-in, SOC2/GDPR compliance, and team skills.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Invest engineering craft on Core Domain Differentiators; adopt managed/standard solutions for commodity plumbing.',
    explanation: 'In system design rounds, saying *"In production I would use AWS SES / Entra ID behind a clean Java port interface rather than hand-rolling our own email/OAuth provider"* demonstrates immediate senior consulting pragmatism.',
    referenceDoc: 'Enterprise Architecture — Build vs Buy Trade-Offs'
  },
  {
    id: 'qja2-58',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'How do you handle **Technical Debt** cleanly on a fast-moving enterprise team without letting code degrade into an unmaintainable ball of mud?',
    options: [
      { id: 'a', text: 'Apply the **Boy Scout Rule** on every feature PR, maintain a visible **Tech Debt Register** linked to measurable operational pain (incident rates, deploy time, N+1 latency), negotiate ~15–20% sprint capacity for targeted platform improvements, and add lint/Testcontainers guards so fixed debt never creeps back.', rationale: 'Measurable continuous payoff beats unrealistic 3-month "stop all features" rewrite requests.' },
      { id: 'b', text: 'Never clean anything unless granted a full 2-month feature freeze.', rationale: 'Feature freezes rarely get approved cleanly.' },
      { id: 'c', text: 'Reformat unrelated 50 files inside urgent hotfix bug PRs.', rationale: 'Mixing giant cleanups into hotfixes hides real bug changes and complicates emergency rollbacks!' },
      { id: 'd', text: 'Hide tech debt tickets outside sprint visibility completely.', rationale: 'Keep tech debt transparent with concrete business/SLA ROI.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Continuous incremental Boy-Scout payoff + measurable ROI register (never bloat emergency hotfixes).',
    explanation: 'Keep cleanup refactor commits cleanly separated from urgent production bugfix PRs while dedicating continuous 15–20% hygiene capacity.',
    referenceDoc: 'Agile Craftsmanship — Managing Technical Debt Pragmatically'
  },
  {
    id: 'qja2-59',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-2',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'A client architect insists on using **10 separate microservices** for an MVP product built by **4 total engineers** launching in 8 weeks. How do you advise pragmatically?',
    options: [
      { id: 'a', text: 'Acknowledge scaling goals positively, quantify the 10-service operational overhead (10 CI pipelines, distributed Saga debugging, network latency, schema versioning on a 4-dev team), and recommend a well-structured **Modular Monolith** with crisp package/module boundaries + clean interfaces so high-growth modules can extract effortlessly later when team/load scales.', rationale: 'Modular Monoliths deliver fast MVP velocity cleanly while keeping clean bounded-context seams ready for future microservice extraction.' },
      { id: 'b', text: 'Build all 10 microservices anyway with 10 separate Kafka clusters in 8 weeks.', rationale: 'Guaranteed missed deadline and operational fragility.' },
      { id: 'c', text: 'Build one tangled Big-Ball-of-Mud monolith where every module accesses every table randomly.', rationale: 'A *Modular* Monolith enforces strict internal module APIs (verified via **Spring Modulith / ArchUnit**!).' },
      { id: 'd', text: 'Refuse to build the MVP.', rationale: 'Propose the pragmatic Modular Monolith alternative cleanly.' }
    ],
    correctOptionIds: ['a'],
    nudge: '**Modular Monolith (Spring Modulith + ArchUnit)** > premature 10-microservice sprawl for a 4-person team!',
    explanation: 'Mentioning **Spring Modulith** / **ArchUnit** to enforce clean module boundaries inside a Modular Monolith shows deep awareness of modern Java enterprise architecture trends.',
    referenceDoc: 'Martin Fowler & Spring Modulith — MonolithFirst / Modular Monolith'
  },
  {
    id: 'qja2-60',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-2',
    difficulty: 'Core',
    type: 'single',
    prompt: 'When presenting an **Architecture Design** in a 45-minute live whiteboarding interview, what habit separates top 5% candidates during the first 5 minutes?',
    options: [
      { id: 'a', text: 'Resist jumping straight into Kafka/Redis boxes—pause to clarify **functional MVP scope, read/write scale & latency SLAs, consistency/compliance requirements, and explicit assumptions** before sketching high-level architecture.', rationale: 'Clarifying constraints upfront prevents solving the wrong problem (e.g., over-engineering strong financial consistency for a simple analytics counter, or vice versa).' },
      { id: 'b', text: 'Immediately start writing Java getters/setters on the whiteboard without asking any questions.', rationale: 'Misses scale, consistency, and security constraints completely.' },
      { id: 'c', text: 'Draw 25 AWS service icons without explaining data flows or bottlenecks.', rationale: 'Panels evaluate concrete bottlenecks, data schemas, failure modes, and trade-offs—not icon soup.' },
      { id: 'd', text: 'Ask the interviewer to design the system for you.', rationale: 'Lead proactively with crisp structured clarifying questions.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Clarify Functional + Non-Functional Requirements -> Back-of-Envelope -> High-Level -> Deep Dive Bottlenecks.',
    explanation: 'A disciplined 4-phase structure (`Requirements -> High-Level Design -> Deep-Dive Bottlenecks & Data Model -> Scaling, Security & Observability`) keeps every HLD interview calm and authoritative.',
    referenceDoc: 'System Design Interview — 4-Step Structured Framework'
  }
];
