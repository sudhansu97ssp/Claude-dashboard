import type { ExamQuestion } from '../types/certification';

export const QUESTIONS_JA5: ExamQuestion[] = [
  // ja-d1: High-Scale Distributed System Design (17 Qs)
  {
    id: 'qja5-01',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-5',
    difficulty: 'Architectural',
    type: 'single',
    scenarioContext: 'You are architecting an **Enterprise Audit & Activity Log Platform** serving 30 microservices emitting 15,000 compliance audit events/sec, with compliance officers searching across 1 year of logs via a React portal.',
    prompt: 'Which decoupled write/query/retention pipeline handles 15k events/sec cleanly while keeping cloud storage affordable?',
    options: [
      { id: 'a', text: 'Publish immutable audit events asynchronously to **Kafka** -> consumer workers index recent 30–90 days in **OpenSearch / ClickHouse** for sub-second React search while streaming raw compressed JSON/Parquet into **S3 Object Lock** (Glacier lifecycle after 90 days).', rationale: 'Hot search tier (30–90d) + immutable cold object-store tier (1–7y compliance) optimizes query speed, immutability, and S3 storage cost simultaneously.' },
      { id: 'b', text: 'Make all 30 microservices run synchronous cross-DB inserts into one shared `audit_db` PostgreSQL primary.', rationale: 'Turns audit logging into a central single-point-of-failure write bottleneck taking down checkout if audit DB stalls!' },
      { id: 'c', text: 'Keep 7 years of logs inside hot Redis RAM clusters.', rationale: 'Terabytes of hot Redis RAM costs orders of magnitude more than S3 + ClickHouse/OpenSearch.' },
      { id: 'd', text: 'Drop audit logs whenever CPU > 50%.', rationale: 'Violates statutory audit completeness.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Async Kafka ingestion + Hot Search (ClickHouse/OpenSearch) + Cold Immutable S3 Object Lock.',
    explanation: 'Tiered Hot/Warm/Cold storage keeps operational dashboards snappy while meeting 7-year SEC/HIPAA/SOX retention cheaply.',
    referenceDoc: 'Enterprise Observability & Compliance — Tiered Audit Storage'
  },
  {
    id: 'qja5-02',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When designing a **Distributed Caching Strategy** for user authorization permissions & profile menus across 20 Spring Boot pods + React BFF, why is **Write-Invalidate (`afterCommit` + Redis Pub/Sub L1 clear) + Short TTL** cleaner than synchronous dual-writes to Redis + Postgres?',
    options: [
      { id: 'a', text: 'Synchronous dual-writes between Postgres and Redis lack cross-store atomicity and leave subtle stale-overwrite races under concurrent updates; invalidating after DB commit (or via Debezium CDC) with a bounded TTL self-heals cleanly.', rationale: 'Invalidate-on-commit + bounded TTL limits stale windows while avoiding dual-write split anomalies.' },
      { id: 'b', text: 'Redis automatically participates in PostgreSQL 2PC transactions cleanly.', rationale: 'Redis has no native XA/2PC coordination with PostgreSQL.' },
      { id: 'c', text: 'Bounded TTL causes 100% cache misses always.', rationale: 'Well-tuned TTLs (e.g., 5–30 min with jitter) deliver 95%+ hit rates while bounding worst-case staleness.' },
      { id: 'd', text: 'React browsers cannot cache UI menu state.', rationale: 'TanStack Query caches client state safely alongside server Redis.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Cache invalidation `afterCommit` (or CDC) > fragile non-atomic dual-writes.',
    explanation: 'Remember that for immediate post-write consistency on the actor’s own React session, return the updated state directly in the `PUT`/`PATCH` response body to update TanStack Query immediately!',
    referenceDoc: 'Distributed Caching — Cache-DB Consistency & CDC Invalidation'
  },
  {
    id: 'qja5-03',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-5',
    difficulty: 'Architectural',
    type: 'single',
    prompt: 'When architecting a **High-Concurrency Bidding / Auction Engine** (last-second sniper bids competing concurrently across global browsers with live React price updates):',
    options: [
      { id: 'a', text: 'Enforce strict **optimistic/atomic single-writer validation per `auctionId`** (`WHERE current_high_bid < :bid AND ends_at > NOW()` or partitioned Kafka actor queue keyed by `auctionId`), enforce anti-sniping soft-close window extensions, and push winning bid ticks over WebSocket/SSE.', rationale: 'Conditional atomic high-water-mark check (`newBid > currentBid AND status = ACTIVE`) guarantees monotonicity cleanly even under 10,000 last-second bids.' },
      { id: 'b', text: 'Accept bids blindly in React and compute the winner 10 minutes later using browser clocks.', rationale: 'Subject to race conditions and clock forgery.' },
      { id: 'c', text: 'Sort bids randomly via null Kafka keys.', rationale: 'Breaks causal per-auction ordering.' },
      { id: 'd', text: 'Refresh the entire browser page via `meta refresh` every 1 second.', rationale: 'Terrible UX and wastes full bundle/API load.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Atomic conditional monotonicity (`newBid > currentBid AND active`) + `auctionId` partitioning + live SSE/WS.',
    explanation: 'Keying event streams by `auctionId` (or using conditional atomic SQL/Redis Lua updates) keeps high-contention single-item state strictly ordered and race-free.',
    referenceDoc: 'System Design — High-Contention Real-Time Auction Architecture'
  },
  {
    id: 'qja5-04',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why is **Idempotent State Machine Modeling** (explicit `Enum` transitions checked cleanly via `switch (order.status())`) crucial in payment, fulfillment, and claim systems?',
    options: [
      { id: 'a', text: 'Prevents illegal concurrent backward transitions (e.g., an asynchronous late `PaymentAuthorized` webhook flipping an already `REFUNDED` or `CANCELLED` order back to `PAID`!) using deterministic allowed-transition tables + conditional SQL (`WHERE status = :expectedPrev`).', rationale: 'Explicit state machines + conditional `WHERE status = :expected` updates stop out-of-order async race corruptions cold.' },
      { id: 'b', text: 'Enums skip database persistence.', rationale: 'Persist state names cleanly with `EnumType.STRING`.' },
      { id: 'c', text: 'State machines force all microservices into 1 monolith.', rationale: 'Each bounded context owns its clean entity state machine.' },
      { id: 'd', text: 'Webhooks always arrive strictly in chronological order over the Internet.', rationale: 'Network delays and retries routinely deliver webhooks out of order!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Preventing late out-of-order webhooks from regressing `CANCELLED`/`REFUNDED` back to `PAID`.',
    explanation: 'Combining explicit allowed transitions with `UPDATE orders SET status = :next WHERE id = :id AND status = :expectedPrev` makes out-of-order message races harmless.',
    referenceDoc: 'FinTech Reliability — State Machines & Guarded Transitions'
  },
  {
    id: 'qja5-05',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When designing a **Global Leaderboard / Enterprise Gamification** platform serving 5M users with regional & global rankings:',
    options: [
      { id: 'a', text: 'Partition score updates asynchronously via Kafka into **Redis Sorted Sets (`ZSET`: `ZINCRBY`, `ZREVRANK`, `ZREVRANGE`)** backed by PostgreSQL durable point-ledger journals for recovery/audit if Redis ever restarts.', rationale: 'Never rely purely on ephemeral Redis memory for earned loyalty points without a durable DB journal behind it!' },
      { id: 'b', text: 'Store leaderboard points strictly inside volatile Redis RAM (`noeviction` disabled, zero AOF/DB backup).', rationale: 'A Redis instance crash erases all customer loyalty points permanently.' },
      { id: 'c', text: 'Run `SELECT *, RANK() OVER (ORDER BY score DESC)` across 5M rows synchronously on every screen open.', rationale: 'Sorting 5M rows live per request kills latency.' },
      { id: 'd', text: 'Store everyone’s scores in React `Context`.', rationale: 'Client-only.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Fast Redis `ZSET` rank reads (`O(log N)`) backed by durable PostgreSQL point ledger.',
    explanation: 'Keep authoritative point balances durably in PostgreSQL ledger + use Redis `ZSET` as a blazing-fast rebuildable leaderboard projection.',
    referenceDoc: 'System Design — Durable Leaderboard Architecture'
  },
  {
    id: 'qja5-06',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-5',
    difficulty: 'Architectural',
    type: 'single',
    prompt: 'In an **Enterprise API Platform** exposing both internal UI APIs and external B2B Partner APIs, why should **External Public APIs** live behind a dedicated API Gateway layer/BFF cleanly decoupled from internal Spring microservice endpoint structures?',
    options: [
      { id: 'a', text: 'Lets internal teams split/rename internal microservices freely without breaking external partner integrations, while centralizing partner API-key auth, usage metering, per-tier rate limits, and strict schema versioning.', rationale: 'Edge API Gateways shield internal topology evolution behind clean stable public contracts.' },
      { id: 'b', text: 'External partners should connect directly to internal pod IP addresses inside Kubernetes.', rationale: 'Pod IPs are ephemeral and break security isolation.' },
      { id: 'c', text: 'Public APIs never need rate limiting or versioning.', rationale: 'Public partner endpoints require strict tier quotas and explicit lifecycle deprecation.' },
      { id: 'd', text: 'Separating gateway routing requires duplicating business databases.', rationale: 'Gateway routes cleanly to existing domain APIs.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Decoupling external stable public APIs from evolving internal microservice boundaries.',
    explanation: 'Separate public B2B contracts (versioned, metered, strict OpenAPI SLA) from internal BFF/UI routes cleanly.',
    referenceDoc: 'Enterprise API Management — Public Gateway vs Internal BFF'
  },
  {
    id: 'qja5-07',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When designing a **Collaborative Document / Wiki Editor** or **Conflict-Free Counter Sync** supporting offline React edits reconnecting later:',
    options: [
      { id: 'a', text: 'Choose **Operational Transformation (OT) or CRDTs** (like Yjs) when real-time multi-cursor simultaneous character merging is required—whereas for typical enterprise forms/tickets, simpler **Optimistic Versioning (`@Version` / `ETag` `409 Conflict` prompt)** avoids CRDT complexity cleanly.', rationale: 'Matching concurrency resolution complexity strictly to UX requirements prevents massive over-engineering.' },
      { id: 'b', text: 'Always implement full distributed CRDT engines even for a simple admin "Edit Profile" settings form.', rationale: 'Massive unnecessary complexity compared to standard `ETag` + `@Version`!' },
      { id: 'c', text: 'Never validate concurrent edits anywhere.', rationale: 'Risk silent overwrites.' },
      { id: 'd', text: 'Use PostgreSQL `SERIALIZABLE` locks held open across offline airplane flights.', rationale: 'Impossible and deadlocks the DB.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Pragmatic choice: `ETag`/`@Version` for forms vs CRDTs/OT strictly for live multi-cursor collaborative canvases.',
    explanation: 'Knowing *when NOT to reach for complex CRDTs* (and choosing simple `ETag`/`@Version` 409 flows for CRUD portals) proves seasoned 5-YOE architecture taste.',
    referenceDoc: 'Collaborative Systems — Optimistic Locking vs CRDTs/OT'
  },
  {
    id: 'qja5-08',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What problem does **Consistent Edge Request Hedging / Timeout Budgets** solve when 1 backend search replica occasionally hits a 900ms GC pause out of 3 stateless replicas?',
    options: [
      { id: 'a', text: 'Sending a **hedged backup read** strictly on safe idempotent `GET` lookups only after `p95` delay (`e.g. 80ms`) elapses without response—paired with strict caps (`<=5%` hedge budget) so tail latency drops without doubling cluster load!', rationale: 'Tail-at-scale hedged reads slash P99 latency cleanly for idempotent reads while strict budget caps prevent retry-storm amplification.' },
      { id: 'b', text: 'Fire every `POST /api/charge-card` payment 3 times simultaneously to 3 pods for speed.', rationale: 'NEVER hedge non-idempotent mutations (`POST`)—strictly safe idempotent reads only!' },
      { id: 'c', text: 'Hedge unconditionally at 0ms (`3x` traffic always).', rationale: 'Always wait past nominal `p95` before issuing a hedged retry.' },
      { id: 'd', text: 'Remove all timeouts cleanly.', rationale: 'Timeout budgets remain essential.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Jeff Dean’s "Tail at Scale": delayed idempotent read hedging with strict concurrency caps.',
    explanation: 'Hedged requests apply strictly to **idempotent read-only queries** triggered only when the primary attempt passes P95 threshold.',
    referenceDoc: 'Communications of the ACM — The Tail at Scale (Hedged Requests)'
  },
  {
    id: 'qja5-09',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-5',
    difficulty: 'Architectural',
    type: 'single',
    prompt: 'When architecting a **High-Scale Image / Document Thumbnail & Malware Scanning** pipeline triggered right after React finishes a direct S3 upload:',
    options: [
      { id: 'a', text: 'Upload untrusted blobs first into a **Quarantine S3 Bucket (`quarantine/`)** -> S3 Event -> SQS -> isolated worker scans with ClamAV/antivirus & strips EXIF GPS PII metadata -> promotes clean files into **Verified Assets Bucket (`verified/`)** before DB marks `READY`.', rationale: 'Quarantine-then-promote prevents un-scanned infected files or EXIF GPS leaks from ever becoming downloadable via CloudFront!' },
      { id: 'b', text: 'Serve every user-uploaded file publicly immediately on upload before scanning completes.', rationale: 'Serves malware & unstripped PII temporarily.' },
      { id: 'c', text: 'Keep raw user smartphone EXIF GPS coordinates attached on public profile photos.', rationale: 'EXIF data leaks exact home street coordinates—strip metadata during image processing!' },
      { id: 'd', text: 'Scan 50MB attachments synchronously inside React JS before upload.', rationale: 'Client JS cannot be trusted for security malware scanning.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Quarantine Bucket -> Async Scan + EXIF Strip -> Verified Bucket Promotion.',
    explanation: 'Quarantine buckets + async antivirus + EXIF stripping + separated `downloads` origin domain (`sandbox` / `Content-Disposition: attachment`) harden file pipelines thoroughly.',
    referenceDoc: 'Cloud Security — Quarantine-Scan-Promote Media Pipeline'
  },
  {
    id: 'qja5-10',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In an **Enterprise Multi-Service Platform**, why do teams separate **Control Plane APIs** (creating tenants, configuring billing plans, rotating API keys) from **Data Plane Execution** (high-RPS payment processing, API gateway auth checks, search queries)?',
    options: [
      { id: 'a', text: 'Ensures massive Data Plane traffic spikes never lock out admin/SRE Control Plane recovery actions, and Control Plane schema bugs/deploys don’t interrupt high-availability Data Plane request serving.', rationale: 'AWS/Stripe-style Control Plane vs Data Plane isolation bounds blast radius and lets Data Plane keep serving locally cached configs even during Control Plane maintenance!' },
      { id: 'b', text: 'Control Planes must never use authentication.', rationale: 'Control Planes enforce even stricter admin MFA/RBAC!' },
      { id: 'c', text: 'Data Planes forbid horizontal scaling.', rationale: 'Data Planes typically scale 100x higher horizontally than low-RPS Control Planes.' },
      { id: 'd', text: 'Control Planes run inside browser CSS.', rationale: 'Architectural tier separation across backend services.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Static Stability: Data Plane continues serving seamlessly even if Control Plane restarts!',
    explanation: 'Remember AWS’s **Static Stability** principle: push configuration snapshots safely to Data Plane caches/endpoints so a Control Plane blip doesn’t halt live customer traffic.',
    referenceDoc: 'AWS Builders’ Library — Static Stability & Control vs Data Planes'
  },
  {
    id: 'qja5-11',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When designing a **Clean Architecture / Hexagonal (Ports & Adapters)** Spring Boot service (`domain` vs `application` vs `infrastructure`), what tangible testability benefit does keeping pure domain business logic free of `@Entity`/`KafkaTemplate`/`HttpServletRequest` deliver?',
    options: [
      { id: 'a', text: 'Core pricing, eligibility, and state-machine rules execute in pure plain Java JUnit tests in **milliseconds** (`0ms` Spring boot, `0` DB), while JPA repositories and Kafka publishers become swappable infrastructure adapters tested cleanly in slice/Testcontainers suites.', rationale: 'Fast pure-domain unit tests + clean decoupling from Spring/Hibernate library upgrades.' },
      { id: 'b', text: 'Hexagonal architecture forbids using Spring Boot anywhere in the project.', rationale: 'Spring sits cleanly in the outer application/config/adapter layers wiring domain use cases.' },
      { id: 'c', text: 'Disables PostgreSQL transactions.', rationale: 'Application service adapters apply `@Transactional` cleanly at use-case boundaries.' },
      { id: 'd', text: 'Forces creating 5 interfaces for every single Java `record` DTO.', rationale: 'Avoid over-abstraction boilerplate: keep interfaces STRICTLY at genuine outbound I/O ports (DB repo, Payment Gateway, Event Publisher), NOT around domain entities!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Pure fast domain unit tests + swappable I/O adapters (without over-abstracting trivial DTOs).',
    explanation: 'Balanced pragmatic Hexagonal design: isolate external DB/HTTP/Kafka behind ports and keep domain entities/rules clean Java, without bloated 1:1 `UserServiceImpl` boilerplate where only one implementation will ever exist.',
    referenceDoc: 'Alistair Cockburn & Clean Java — Pragmatic Hexagonal Architecture'
  },
  {
    id: 'qja5-12',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-5',
    difficulty: 'Core',
    type: 'single',
    prompt: 'In distributed caching & storage, how does **Read Repair + Merkle Tree Anti-Entropy** (used internally by Cassandra/DynamoDB) differ from PostgreSQL WAL **Streaming Replication**?',
    options: [
      { id: 'a', text: 'Leaderless Dynamo/Cassandra clusters sync missed replica writes asynchronously using hints, read-repair checks, and Merkle tree comparisons, whereas single-leader PostgreSQL ships ordered WAL log records sequentially from Primary to Replicas.', rationale: 'Understanding leader-based WAL replication vs leaderless quorum/anti-entropy explains consistency & failover behavior instantly.' },
      { id: 'b', text: 'PostgreSQL runs leaderless Merkle trees on every query.', rationale: 'PostgreSQL uses ordered WAL replication from a single writer Primary.' },
      { id: 'c', text: 'Cassandra uses strict single-leader WAL locking across all writes.', rationale: 'Cassandra routes writes to any coordinator cleanly across consistent-hashing ring nodes.' },
      { id: 'd', text: 'Both eliminate replication lag over slow WANs permanently.', rationale: 'Asynchronous cross-node transfers always carry bounded lag unless synchronous quorum/consensus waits are paid.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Single-Leader WAL replication (`Postgres`) vs Leaderless Quorum + Anti-Entropy (`Cassandra`).',
    explanation: 'Knowing replication internals helps justify database selections cleanly in Deloitte HLD panels.',
    referenceDoc: 'Designing Data-Intensive Applications — Replication Architectures'
  },
  {
    id: 'qja5-13',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When designing a **Zero-Downtime Search Reindex** pipeline (updating OpenSearch mapping schema or embedding model across 20M documents without taking search offline):',
    options: [
      { id: 'a', text: 'Point queries strictly through an **Index Alias (`products_read`)** -> create new index `products_v2` with updated mapping -> dual-write/CDC backfill 20M docs into `products_v2` -> atomically swap the **`products_read` alias** from `v1` to `v2`, then drop `v1`.', rationale: 'Index aliases enable atomic zero-downtime schema/embedding migrations with instant rollback back to `v1`!' },
      { id: 'b', text: 'Delete the live `products` index in OpenSearch and rebuild 20M documents over 6 hours while searches fail.', rationale: 'Causes a 6-hour search outage.' },
      { id: 'c', text: 'Hardcode index `products_v1` directly inside React JSX.', rationale: 'Keep index versioning hidden behind backend search service + aliases.' },
      { id: 'd', text: 'Pause all PostgreSQL writes for 6 hours.', rationale: 'Unacceptable production downtime.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'OpenSearch Index Alias (`products_read` -> swap `v1` to `v2` atomically).',
    explanation: 'Alias-based zero-downtime blue-green search reindexing mirrors Expand-Contract database migrations cleanly.',
    referenceDoc: 'Elasticsearch / OpenSearch — Zero-Downtime Reindexing with Aliases'
  },
  {
    id: 'qja5-14',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why should an **Enterprise Reporting / BI Export** workload querying heavy cross-table joins over 12 months of history NEVER point straight at the live customer checkout **Primary OLTP PostgreSQL**?',
    options: [
      { id: 'a', text: 'Long analytical scans flush hot OLTP indexes out of PostgreSQL `shared_buffers`, saturate disk IOPS, and hold MVCC snapshots blocking `autovacuum`; route BI exports to dedicated **Read Replicas** or **CDC-fed Warehouse (`Snowflake`/`BigQuery`/`Redshift`)**.', rationale: 'Separating OLTP from OLAP protects live checkout latency SLAs cleanly.' },
      { id: 'b', text: 'PostgreSQL forbids `JOIN` across more than 2 tables.', rationale: 'Buffer-pool eviction, IOPS starvation, and MVCC vacuum stalls are the hazards.' },
      { id: 'c', text: 'Read Replicas delete rows after `SELECT`.', rationale: 'Replicas safely offload analytical reads.' },
      { id: 'd', text: 'BI teams prefer out-of-memory errors on prod.', rationale: 'Dedicated analytics warehouses make BI teams faster too.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'OLTP vs OLAP buffer-pool pollution, IOPS contention, and MVCC snapshot blocking.',
    explanation: 'Even dedicated RDS Read Replicas have `max_standby_streaming_delay` tradeoffs (long analytical queries on a standby can pause WAL replay or get cancelled!), which is why CDC -> Snowflake/BigQuery/dedicated analytics replica fits best for heavy BI.',
    referenceDoc: 'PostgreSQL Operations — OLTP Isolation & Read Replica Conflict Delays'
  },
  {
    id: 'qja5-15',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In an **API Micro-Frontend / Modular React Enterprise Portal** combining 4 independent product squads (Claims, Billing, Policies, Admin) into one unified UI:',
    options: [
      { id: 'a', text: 'Prefer simpler **Monorepo + Shared Design System Package + Independent Backend Microservices** unless team size (>40+ frontend devs) truly justifies Module Federation runtime decoupling—because runtime Micro-Frontends add shared React singleton version conflicts, CSS leakage, and bundle duplication overhead.', rationale: 'Honest 5-YOE tradeoff awareness: avoid blindly adding Webpack Module Federation complexity unless independent UI runtime deployment across large disconnected orgs truly demands it!' },
      { id: 'b', text: 'Load 4 separate independent copies of React 17, React 18, and React 19 simultaneously inside one single browser page with zero singleton config.', rationale: 'Breaks Hooks rules ("Invalid Hook Call") and bloats bundles 4x!' },
      { id: 'c', text: 'Embed every squad’s UI inside nested legacy `<frameset>` elements.', rationale: 'Breaks accessibility, routing, responsiveness, and UX.' },
      { id: 'd', text: 'Force every squad to use completely different CSS frameworks and conflicting auth tokens.', rationale: 'Users expect one cohesive design system and unified SSO BFF session.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Pragmatic Frontend Scaling: Monorepo + Shared UI Library first; Module Federation only when large org decoupling truly demands it.',
    explanation: 'Deloitte consulting panels often ask *"How would you structure a large multi-team React portal?"*—evaluating Monorepo + lazy domain packages vs Module Federation micro-frontends cleanly scores huge architecture points.',
    referenceDoc: 'Frontend Architecture — Monorepo Libraries vs Micro-Frontends'
  },
  {
    id: 'qja5-16',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-5',
    difficulty: 'Architectural',
    type: 'single',
    prompt: 'When implementing a **Rate-Limited Bulk Email / SMS Campaign Dispatcher** inside a Spring + Kafka architecture where downstream SendGrid allows max `500 emails/sec`:',
    options: [
      { id: 'a', text: 'Throttle consumer workers cleanly using a shared Redis token-bucket / `RateLimiter` matching SendGrid’s 500/sec ceiling, pause/back-off cleanly on `429 Retry-After` (without triggering Kafka `max.poll.interval` rebalance eviction!), and track per-recipient delivery state idempotently.', rationale: 'Keeping Kafka `max.poll.records` small or using Spring Kafka container `pause()`/`resume()` prevents poll-timeout rebalances while respecting external vendor throughput caps!' },
      { id: 'b', text: 'Fire all 500,000 emails synchronously in parallel Virtual Threads hitting SendGrid immediately.', rationale: 'Triggers instant vendor IP throttling and massive 429 drops.' },
      { id: 'c', text: 'Block inside `Thread.sleep(600000)` inside `@KafkaListener` on 429.', rationale: 'Triggers `max.poll.interval.ms` rebalance storm and duplicate emails!' },
      { id: 'd', text: 'Skip tracking which recipients already received Campaign #42.', rationale: 'Rebalances would spam the same customers 5 times!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Pacing Kafka consumers to external vendor quotas safely (container pause/delay queue + recipient deduplication).',
    explanation: 'Highlight Spring Kafka’s container `pause()`/`resume()` or delayed retry topics so throttling never trips `max.poll.interval.ms` rebalance loops!',
    referenceDoc: 'Spring Kafka — Rate-Limiting Consumers & Container Pause/Resume'
  },
  {
    id: 'qja5-17',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-5',
    difficulty: 'Core',
    type: 'single',
    prompt: 'Why is keeping **Business Logic strictly inside Domain Services** (and keeping Controllers, Kafka Listeners, and Scheduled Jobs as **thin translation adapters**) a durable architectural multiplier?',
    options: [
      { id: 'a', text: 'Enables triggering the identical validated order-cancellation workflow cleanly from REST APIs, Kafka events, Admin CLI tools, or Batch Retries with zero duplicated rules or missing audit steps.', rationale: 'Thin transport adapters delegating into cohesive `@Service` / domain use cases prevent diverging rule bugs between API and async event paths.' },
      { id: 'b', text: 'Forces Kafka listeners to parse HTTP cookies.', rationale: 'Clean transport decoupling avoids transport-specific leaks inside domain logic!' },
      { id: 'c', text: 'Makes controllers 1,000 lines long.', rationale: 'Keeps controllers ~10–15 lines per endpoint.' },
      { id: 'd', text: 'Prevents using DTOs.', rationale: 'Transport adapters map HTTP/Kafka DTOs cleanly into domain commands.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Thin REST/Kafka Adapters -> Single Cohesive Domain Use-Case Service.',
    explanation: 'Whenever a Kafka listener duplicates validation or state transition code from a REST controller, bugs diverge within months—centralize domain transitions cleanly in one tested service!',
    referenceDoc: 'Clean Architecture — Thin Adapters & Reusable Use Cases'
  },

  // ja-d2: Cloud, Docker, Kubernetes & CI/CD (13 Qs)
  {
    id: 'qja5-18',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When configuring **Kubernetes HPA (Horizontal Pod Autoscaler)** for Spring Boot microservices, why should you set **`behavior.scaleDown.stabilizationWindowSeconds: 300`** while keeping **`scaleUp`** fast?',
    options: [
      { id: 'a', text: 'Prevents aggressive scale-up/scale-down **flapping** during bumpy traffic waves—scaling out fast to protect latency SLAs, then scaling in cautiously so pods don’t shut down right before the next burst (or keep JVM JIT warm!).', rationale: 'Asymmetric scale-up fast / scale-down slow avoids cold-start JVM churn and Kafka consumer rebalance storms.' },
      { id: 'b', text: 'Prevents pods from ever scaling down on weekends.', rationale: 'Merely waits 5 minutes of sustained low load before scaling down cleanly.' },
      { id: 'c', text: 'Increases `-Xmx` heap size dynamically inside running JVMs.', rationale: 'HPA adjusts replica pod counts, never live JVM heap flags.' },
      { id: 'd', text: 'Disables `readinessProbe` during scale-up.', rationale: 'New pods always wait for `readinessProbe` before serving traffic.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Scale Up Fast, Scale Down Cautiously (`stabilizationWindowSeconds`) to avoid JVM cold-start & rebalance thrash.',
    explanation: 'Especially on Kafka-backed Spring pods, rapid scale-in/scale-out triggers repeated consumer group rebalances—conservative `scaleDown` stabilization preserves smoothness.',
    referenceDoc: 'Kubernetes HPA v2 — Scaling Policies & Stabilization Windows'
  },
  {
    id: 'qja5-19',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In **AWS EKS / AKS / GKE**, what happens if all microservices share one default **`nginx-ingress` / ALB Ingress** without separating **Internal Admin/Actuator** endpoints cleanly from **Public Customer Traffic**?',
    options: [
      { id: 'a', text: 'A developer’s wildcard Ingress path typo (`/*` -> `order-svc`) can accidentally expose internal admin dashboards, Swagger UI, or `/actuator/env` to the public Internet! Use separate **Internal Private Ingress** (`internal-alb`) for Ops/Swagger/Actuator and **Public WAF-protected Ingress** strictly for public/customer routes.', rationale: 'Physical internal-vs-public Ingress separation guarantees internal admin & telemetry surfaces stay inside VPN/corporate network boundaries.' },
      { id: 'b', text: 'Internal ALBs forbid HTTPS.', rationale: 'Internal ALBs support private ACM TLS seamlessly.' },
      { id: 'c', text: 'Swagger UI protects endpoints automatically in production.', rationale: 'Disable Swagger/OpenAPI UI (`springdoc.swagger-ui.enabled=false`) in public production environments or isolate behind internal VPN/Auth!' },
      { id: 'd', text: 'Kubernetes blocks `/actuator` URLs globally by default.', rationale: 'Path routing obeys Ingress configuration explicitly.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Separate Public WAF Ingress vs Internal Private VPN Ingress (`Swagger`, `Actuator`, `Internal Admin`).',
    explanation: 'Disable public Swagger UI in prod (`springdoc.swagger-ui.enabled=false`) and route internal Actuator/Grafana strictly over private corporate VPN Ingresses.',
    referenceDoc: 'Kubernetes Security — Public vs Internal Ingress Isolation'
  },
  {
    id: 'qja5-20',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What CI/CD risk happens when a pipeline pulls **`curl https://some-script.sh | bash`** or **unpinned third-party GitHub Actions (`uses: some-user/action@v2` instead of commit SHA)** during production builds?',
    options: [
      { id: 'a', text: 'A compromised upstream maintainer tag (`v2` force-pushed!) can inject malicious credential-stealing code directly into your prod build! Pin critical third-party GitHub Actions strictly to immutable full **40-char Commit SHAs** (`uses: actions/checkout@<sha>`) updated cleanly via Dependabot.', rationale: 'Immutable Action SHA pinning + Dependabot prevents GitHub Action tag-hijack supply-chain attacks.' },
      { id: 'b', text: 'GitHub Actions forbids commit SHA references.', rationale: 'Pinning exact full commit SHAs is GitHub’s top security hardening recommendation.' },
      { id: 'c', text: 'Mutable `@main` tags run faster than SHA pins.', rationale: 'Identical execution speed with vastly higher supply-chain safety.' },
      { id: 'd', text: 'Java Maven ignores untrusted actions.', rationale: 'Malicious CI steps run inside the same runner reading env vars and build artifacts.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Pin third-party CI actions by immutable Commit SHA rather than mutable `@v2` / `@main` tags.',
    explanation: 'Following recent real-world CI Action compromises, pinning full commit SHAs + restricting `GITHUB_TOKEN` to `contents: read` minimal permissions is standard enterprise DevSecOps.',
    referenceDoc: 'GitHub Actions Security Hardening — Pinning Actions to Commit SHAs'
  },
  {
    id: 'qja5-21',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why should an enterprise **Spring Boot Container** set **`management.server.port=8081`** (separating Actuator ports from public HTTP port `8080`) or lock `/actuator/**` rigorously?',
    options: [
      { id: 'a', text: 'Allows Ingress/ALB to forward ONLY port `8080` public REST traffic while Kubernetes kubelet probes (`8081`) and internal Prometheus scrapers (`8081`) stay completely unreachable from external internet callers.', rationale: 'Network-level port isolation prevents external attackers from ever touching Actuator endpoints even if a Spring Security `permitAll()` mistake happens!' },
      { id: 'b', text: 'Kubernetes forbids probing port `8080`.', rationale: 'Probes work on any port—port `8081` specifically isolates management endpoints away from public Ingress routing.' },
      { id: 'c', text: 'Port `8081` doubles Tomcat throughput.', rationale: 'Security boundary isolation is the primary benefit.' },
      { id: 'd', text: 'Spring Boot disables `/actuator/health` unless port 8081 is used.', rationale: 'It works on `8080` too—separating `8081` isolates attack surface cleanly.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Defense-in-depth: split management port `8081` away from public Ingress `8080`.',
    explanation: 'Note the `server.shutdown=graceful` detail if separating ports: Actuator `/actuator/health/readiness` still answers on `8081` during graceful draining cleanly!',
    referenceDoc: 'Spring Boot Operations — Separate Management Server Port'
  },
  {
    id: 'qja5-22',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-5',
    difficulty: 'Core',
    type: 'single',
    prompt: 'When hosting **React Static Files** in AWS S3 + CloudFront vs **Next.js SSR** on Node ECS/Lambda, when should a Deloitte project stick with **Client-Side React + Vite** cleanly instead of adding SSR complexity?',
    options: [
      { id: 'a', text: 'Authenticated internal/B2B SaaS dashboards, admin portals, and consulting workspaces that sit behind SSO login (zero public Google SEO indexing needed) gain ultra-cheap, rock-solid CDN S3 hosting with zero Node runtime servers to patch or scale!', rationale: 'Pick CSR React + Vite + S3/CloudFront for authenticated B2B/enterprise dashboards; adopt Next.js/SSR when public organic SEO, social OpenGraph previews, or edge HTML streaming truly matter.' },
      { id: 'b', text: 'Authenticated enterprise admin portals require Googlebot SEO crawling behind Okta SSO.', rationale: 'Authenticated apps sit behind login anyway—Googlebot cannot crawl them!' },
      { id: 'c', text: 'React + Vite cannot call Spring Boot APIs over HTTPS.', rationale: 'Standard `fetch` / TanStack Query communicates over HTTPS cleanly.' },
      { id: 'd', text: 'Next.js eliminates backend Spring Boot databases.', rationale: 'Backend domain/ledger APIs remain in Spring Boot regardless.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'CSR Vite + S3/CDN (Authenticated Enterprise SaaS) vs Next.js SSR (Public SEO / Dynamic Marketing).',
    explanation: 'Avoiding needless Node SSR ops infrastructure for authenticated internal enterprise apps keeps architecture leaner, cheaper, and simpler to secure!',
    referenceDoc: 'Frontend Architecture — CSR (Vite + CDN) vs SSR (Next.js) Selection'
  },
  {
    id: 'qja5-23',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In **Azure / AWS Cloud Databases (RDS / Aurora / Azure Postgres Flexible Server)**, why do teams configure **Connection Draining / Exponential Connect Retry + Pool Validation** alongside managed failover?',
    options: [
      { id: 'a', text: 'During Multi-AZ failover (~30–60s DNS flip), HikariCP holds stale dead TCP sockets pointing at the old IP unless validated (`connection-test-query` / TCP keepalives + short `max-lifetime`) and JVM DNS TTL stays low (`30s`) so pools reconnect cleanly to the newly promoted Primary!', rationale: 'Remember **JVM DNS caching** + stale pooled connections during RDS Multi-AZ failover!' },
      { id: 'b', text: 'HikariCP caches SQL query results for 24 hours across database crashes.', rationale: 'Hikari manages TCP JDBC connections, not query caches.' },
      { id: 'c', text: 'JVM automatically caches RDS DNS forever safely (`networkaddress.cache.ttl = -1`) during Multi-AZ failover!', rationale: 'CRITICAL TRAP: If a SecurityManager or legacy config sets infinite JVM DNS caching (`-1`), Java pods NEVER notice the new RDS primary IP after failover until manually restarted!' },
      { id: 'd', text: 'Multi-AZ failover deletes all Kubernetes Secrets.', rationale: 'Only primary endpoint IP changes behind the stable RDS DNS hostname.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'JVM DNS TTL + Hikari `max-lifetime` + JDBC `connectTimeout`/`socketTimeout` during Multi-AZ failover.',
    explanation: 'Checking `networkaddress.cache.ttl` (Java defaults to 30s without SecurityManager, `-1` if legacy SecurityManager existed) and PostgreSQL JDBC `socketTimeout` ensures Hikari recovers smoothly within seconds of RDS failover!',
    referenceDoc: 'AWS RDS Failover — JVM DNS Caching & Hikari Recovery'
  },
  {
    id: 'qja5-24',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What happens in **Kubernetes** if an application pod runs without **`ephemeral-storage` resource limits** and writes temporary files or unrotated debug dumps to `/tmp`?',
    options: [
      { id: 'a', text: 'Fills up the shared worker node root disk, causing kubelet **`DiskPressure` Pod Evictions** that unexpectedly kill healthy neighbor pods on the exact same Kubernetes node!', rationale: 'Always bound `ephemeral-storage` requests/limits on pods writing temp files to `/tmp` so a rogue pod can’t trigger node-wide disk pressure evictions.' },
      { id: 'b', text: 'Kubernetes moves `/tmp` files automatically into S3.', rationale: 'Node ephemeral storage is finite local disk.' },
      { id: 'c', text: 'Increases available RAM.', rationale: 'Consumes local disk/tmpfs.' },
      { id: 'd', text: 'Makes Docker builds faster.', rationale: 'Applies to runtime pod storage health.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Preventing node-wide `DiskPressure` noisy-neighbor evictions via bounded `emptyDir.sizeLimit` / `ephemeral-storage`.',
    explanation: 'Combine `readOnlyRootFilesystem: true` with an explicit `emptyDir: { sizeLimit: 500Mi }` on `/tmp` so a runaway temp export fails cleanly within its own cap rather than starving the node.',
    referenceDoc: 'Kubernetes Storage — Ephemeral Storage Limits & emptyDir sizeLimit'
  },
  {
    id: 'qja5-25',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When adopting **Spring Boot 3 + GraalVM Native Image** vs **Standard OpenJDK 21 HotSpot JIT + AppCDS**, when does standard JIT STILL beat GraalVM Native Image in enterprise backends?',
    options: [
      { id: 'a', text: 'Always-on high-throughput Kubernetes microservices benefit from **HotSpot JIT**’s runtime profile-guided optimizations (often **higher peak RPS and lower P99 tail latency** than Native Image), faster CI compile times (~20s vs 5m native build), and zero dynamic reflection/JNI reachability headaches—making **JVM + AppCDS** the default winner unless sub-100ms serverless cold starts are strictly required.', rationale: 'Nuanced 5-YOE trade-off: Native Image isn’t automatically faster—it trades peak JIT throughput and build speed for instant cold start and tiny idle RAM.' },
      { id: 'b', text: 'GraalVM Native Image always doubles sustained peak RPS across all workloads with zero reflection config.', rationale: 'False—AOT static compilation misses dynamic JIT profile optimizations and imposes strict reflection/proxy metadata constraints.' },
      { id: 'c', text: 'OpenJDK 21 forbids AppCDS.', rationale: 'AppCDS is built straight into OpenJDK 21 and Spring Boot 3.3+.' },
      { id: 'd', text: 'GraalVM Native Image cannot run inside Docker.', rationale: 'Produces tiny containers cleanly—just slower CI builds and slightly lower peak throughput.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Cold-start CLI/Lambda (`Native Image`) vs peak sustained microservice throughput (`HotSpot JIT + AppCDS`).',
    explanation: 'Citing JIT peak-throughput superiority + AppCDS startup boost shows deep JVM engineering judgment rather than blindly hyping Native Image.',
    referenceDoc: 'Spring Boot 3 — JVM + AppCDS vs GraalVM Native Image Benchmarks'
  },
  {
    id: 'qja5-26',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-5',
    difficulty: 'Core',
    type: 'single',
    prompt: 'In **Enterprise CI/CD**, why is keeping **Environment-Specific Config (`DB_HOST`, `RATE_LIMIT`, `LOG_LEVEL`)** externalized completely from code (never `if (env.equals("prod"))` inside Java/React source)?',
    options: [
      { id: 'a', text: '12-Factor **Config Separation**: prevents code-branch divergence, lets the exact verified container digest promote cleanly across Dev -> Staging -> Prod, and avoids accidentally shipping test bypasses into production!', rationale: 'Environment behavior switches belong strictly in externalized environment config/feature flags (`@ConfigurationProperties`), never hardcoded `if ("prod".equals(profile))` branches in business logic.' },
      { id: 'b', text: 'Java forbids `if` statements comparing Strings.', rationale: 'Coupling environment names inside business code breaks staging/prod parity.' },
      { id: 'c', text: 'Hardcoding `if (isDev) skipAuth()` in code improves security.', rationale: 'Famous root cause of real-world authentication bypass outages!' },
      { id: 'd', text: 'External config removes the need for Kubernetes ConfigMaps.', rationale: 'ConfigMaps/Secrets Manager ARE the external config store.' }
    ],
    correctOptionIds: ['a'],
    nudge: '12-Factor Factor III (Config in Environment) + NEVER put `if (dev) skipSecurity()` in prod builds!',
    explanation: 'Use clean dependency injection interfaces (`EmailSender`: `SesEmailSender` vs `LoggingEmailSender` toggled via `@ConditionalOnProperty`) rather than `if (profile.equals("dev"))` inside domain methods.',
    referenceDoc: '12-Factor App — Factor III (Store Config in the Environment)'
  },
  {
    id: 'qja5-27',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What happens in **AWS ECS / EKS** during an emergency rollback when Deployment `v42` introduces a nasty memory leak, YET `v42` also shipped a destructive Flyway `DROP COLUMN` migration?',
    options: [
      { id: 'a', text: 'Rolling back container code to `v41` immediately **CRASHES `v41`** with SQL `column does not exist`! Preventing this is exactly why Expand-and-Contract keeps schemas backward-compatible with `N-1` so emergency code rollbacks work in 30 seconds with zero DB restore!', rationale: 'Instant safe code rollback (`kubectl rollout undo` / ArgoCD sync) relies 100% on database backward compatibility.' },
      { id: 'b', text: 'Kubernetes automatically restores dropped PostgreSQL columns when rolling back a Deployment.', rationale: 'Kubernetes tracks container manifests ONLY—never relational database columns!' },
      { id: 'c', text: 'Flyway runs `V42__undo` automatically on SIGTERM.', rationale: 'Destructive drops lose dropped column data immediately unless backed up.' },
      { id: 'd', text: 'Hibernate recreates missing dropped data from Java bytecode.', rationale: 'Dropped column data is gone once dropped.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Instant safe `v42 -> v41` code rollback depends strictly on Expand-Contract DB backward compatibility.',
    explanation: 'Design every deployment assuming *"At 2 AM we might need to revert this container digest back to N-1 in 60 seconds"*—Expand-Contract guarantees that rollback stays painless.',
    referenceDoc: 'Zero-Downtime Delivery — Rollback-Safe Database Migrations'
  },
  {
    id: 'qja5-28',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When setting up **Cloudflare / AWS CloudFront WAF + React SPA**, why should your origin **ALB Security Group** accept traffic **ONLY from CloudFront Managed Prefix Lists** (plus optional origin verification secret header `X-Origin-Verify`)?',
    options: [
      { id: 'a', text: 'Blocks attackers from bypassing your WAF / DDoS shield by hitting the raw `my-alb-123.elb.amazonaws.com` hostname directly!', rationale: 'If origin ALBs stay open to `0.0.0.0/0`, attackers simply resolve the origin ALB directly and bypass CloudFront/Cloudflare WAF completely!' },
      { id: 'b', text: 'Makes S3 buckets publicly writable.', rationale: 'Tightens origin network lockdown cleanly.' },
      { id: 'c', text: 'Allows plain HTTP on port 80.', rationale: 'Enforces HTTPS strictly.' },
      { id: 'd', text: 'Disables React routing.', rationale: 'Protects edge WAF bypasses cleanly.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Preventing **Direct-to-Origin WAF Bypass** (`CloudFront Prefix List` + rotating `X-Origin-Verify` header).',
    explanation: 'Locking the ALB Security Group strictly to CloudFront’s AWS managed prefix list + checking a secret `X-Origin-Verify` listener rule closes origin-bypass attacks completely.',
    referenceDoc: 'AWS Security — Restricting ALB Ingress to CloudFront Only'
  },
  {
    id: 'qja5-29',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In an enterprise **Private npm / Maven Artifact Registry** (`AWS CodeArtifact` / `JFrog Artifactory` / `Nexus`), why should teams proxy external public Maven Central & npm packages rather than fetching directly from the public Internet in prod CI?',
    options: [
      { id: 'a', text: 'Protects against **Dependency Confusion** (internal private `@corp/ui-kit` package hijacking on public npm!), enforces license/CVE quarantine policies, and insulates CI builds cleanly if public npm/Maven mirrors hiccup.', rationale: 'Private scoped proxy registries prevent dependency confusion attacks and enforce vetted enterprise supply-chain governance.' },
      { id: 'b', text: 'Artifactory automatically fixes Java concurrency deadlocks.', rationale: 'Governs dependency provenance, caching, and security scanning.' },
      { id: 'c', text: 'Public npm deletes MIT-licensed packages daily.', rationale: 'Scoping (`@corp/*` pinned strictly to private registry) + quarantine/caching protect enterprise CI.' },
      { id: 'd', text: 'Bypasses needing `package-lock.json`.', rationale: 'Keep lockfiles committed alongside internal proxy registries.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Stopping Dependency Confusion + CVE quarantine + reliable CI artifact caching.',
    explanation: 'Always configure `.npmrc` scoped registry routing (`@company:registry=...`) and Maven `settings.xml` mirrors cleanly to prevent Dependency Confusion spoofing.',
    referenceDoc: 'Supply Chain Security — Dependency Confusion & Private Registries'
  },
  {
    id: 'qja5-30',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-5',
    difficulty: 'Core',
    type: 'single',
    prompt: 'What operational mistake causes **Ephemeral vs Persistent** bugs when deploying **Apache Kafka / Elasticsearch / PostgreSQL** containers locally or in Kubernetes?',
    options: [
      { id: 'a', text: 'Forgetting to attach persistent `PersistentVolumeClaim` (`PVC`) / EBS storage to data directories (`/var/lib/postgresql/data`), causing total data wipe on pod restart/reschedule!', rationale: 'Containers restart ephemerally by design; stateful data tiers MUST bind durable replicated PVCs or run as managed cloud RDS/MSK!' },
      { id: 'b', text: 'Attaching EBS snapshots to Postgres.', rationale: 'Snapshots preserve durability properly.' },
      { id: 'c', text: 'Using `StatefulSet` `volumeClaimTemplates`.', rationale: '`volumeClaimTemplates` correctly bind durable per-pod PVCs.' },
      { id: 'd', text: 'Storing React static files inside S3.', rationale: 'S3 provides 11-9s durability.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Stateful containers require persistent volumes (`PVC`) or managed RDS/MSK—container filesystems wipe on restart!',
    explanation: 'Verify PVC bindings (`ReadWriteOnce` EBS in single AZ -> match node AZ cleanly!) or adopt managed RDS/MSK for zero-hassle durability.',
    referenceDoc: 'Kubernetes Stateful Workloads — PersistentVolumeClaims'
  },

  // ja-d3: Enterprise Security, OAuth2/OIDC & Compliance (11 Qs)
  {
    id: 'qja5-31',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What vulnerability happens when a Spring Boot file-download or document-preview API handles `?template=invoice_v2` by passing user input into `Paths.get("/templates/" + template)` or `ResourceLoader`?',
    options: [
      { id: 'a', text: '**Path Traversal (`../../application-prod.yml`)**: always reject non-alphanumeric template names (`enum` / exact allowlist) AND verify `resolvedPath.normalize().startsWith(baseDir.normalize())`!', rationale: 'Allowlisting valid template keys (or `UUID` ID lookup) eliminates directory traversal completely.' },
      { id: 'b', text: 'Java `Paths.get` rejects `..` automatically on Linux.', rationale: '`Paths.get("/templates/../../etc/passwd")` resolves outside `/templates` unless checked after `.normalize()`!' },
      { id: 'c', text: 'HTTP `GET` strips `../` automatically in Tomcat.', rationale: 'Attackers URL-encode `%2e%2e%2f` or supply JSON fields cleanly bypassing naive literal checks.' },
      { id: 'd', text: 'Turns XML into JSON.', rationale: 'Exposes arbitrary server config/files.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Enum/Allowlist template keys + `resolve().normalize().startsWith(root)`.',
    explanation: 'Using an explicit Java `enum` or DB-backed UUID lookup for templates/reports prevents file-system traversal at the root.',
    referenceDoc: 'OWASP Path Traversal Prevention'
  },
  {
    id: 'qja5-32',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-5',
    difficulty: 'Architectural',
    type: 'single',
    prompt: 'In an enterprise **OAuth 2.1 Token Exchange (`RFC 8693`)** vs **Simple Token Relay**, when Service A calls Service B on behalf of User Alice, why is **Downstream Scope Down-Scoping / Audience Narrowing** preferred over forwarding Service A’s broad god-token everywhere?',
    options: [
      { id: 'a', text: 'Limits **Confused Deputy / Lateral Blast Radius**: if Service C gets compromised, it only holds a tightly scoped short-lived token (`aud=service-c`, `scope=inventory:read`) rather than Alice’s broad admin token valid across Billing and IAM!', rationale: 'Least-privilege down-scoped tokens contain blast radius across microservice call graphs.' },
      { id: 'b', text: 'Broad global tokens valid across all 30 services improve Zero-Trust.', rationale: 'Over-privileged shared tokens widen lateral compromise across every service.' },
      { id: 'c', text: 'Token exchange removes HTTPS.', rationale: 'Runs over TLS/mTLS.' },
      { id: 'd', text: 'Down-scoped tokens last 30 days longer.', rationale: 'Short TTL + narrow `aud`/`scope` shrinks exposure window.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Least-privilege `aud` + `scope` narrowing (`RFC 8693`) limits lateral microservice blast radius.',
    explanation: 'Checking explicit `aud` claims on every microservice ensures a token minted for Notification Service can never be replayed against Payment Ledger!',
    referenceDoc: 'RFC 8693 — OAuth 2.0 Token Exchange & Least-Privilege Audiences'
  },
  {
    id: 'qja5-33',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When securing **Spring Boot WebSockets (`STOMP` / `WebSocketHandler`)** or **SSE (`SseEmitter`)** connected from a React dashboard, what authentication mistake exposes live user event feeds?',
    options: [
      { id: 'a', text: 'Authenticating ONLY at initial setup or trusting `?userId=123` / STOMP `SUBSCRIBE /topic/orders.123` channel strings blindly without verifying **channel subscription ownership** on the backend (`ChannelInterceptor`)!', rationale: 'In STOMP WebSockets, you MUST enforce auth both on HTTP upgrade handshake AND per-frame `SUBSCRIBE` / `SEND` destinations against the verified Principal!' },
      { id: 'b', text: 'WebSockets encrypt subscriptions per user automatically without server checks.', rationale: 'Any authenticated client can guess `SUBSCRIBE /topic/orders.999` unless intercepted server-side!' },
      { id: 'c', text: 'Passing JWT inside `GET /ws?token=eyJ...` URL query parameters is safe because URLs never get logged.', rationale: 'CRITICAL: Never put JWTs in WebSocket URL query strings—they dump straight into Nginx/ALB/CloudFront access logs! Authenticate via same-origin `HttpOnly` BFF cookie on handshake or short-lived single-use WebSocket ticket (`POST /api/ws-ticket` -> 15s opaque ticket)!' },
      { id: 'd', text: 'SSE cannot authenticate with cookies.', rationale: 'Same-origin `EventSource` sends `HttpOnly` cookies cleanly!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Both: avoid `?token=JWT` in WS URLs (use `HttpOnly` BFF cookie or 15s one-time ticket) AND authorize `SUBSCRIBE` topics!',
    explanation: 'Two huge real-world WebSocket security catches: (1) authenticate via `HttpOnly` BFF cookie or short-lived one-time opaque ticket (never raw JWT in `?token=`); (2) authorize every STOMP `SUBSCRIBE` topic against caller `tenant_id`/`user_id`!',
    referenceDoc: 'OWASP & Spring WebSocket Security — Handshake + Topic Authorization'
  },
  {
    id: 'qja5-34',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What risk does **Spring Expression Language (SpEL) Injection** / **Server-Side Template Injection (SSTI)** pose if user-entered invoice template text evaluates dynamically inside `SpelExpressionParser` or unescaped Thymeleaf fragments?',
    options: [
      { id: 'a', text: 'Allows attackers to execute arbitrary JVM methods (`T(java.lang.Runtime).getRuntime().exec(...)`) achieving full **Remote Code Execution (RCE)**! Never pass untrusted user input into SpEL parsers (`StandardEvaluationContext`), or strictly use plain placeholder substitution (`Mustache` / `SimpleEvaluationContext` data-only) with zero dynamic method evaluation.', rationale: '`StandardEvaluationContext` grants full JVM reflection & RCE—use `SimpleEvaluationContext` or logic-less Mustache templates for user-customizable emails/invoices!' },
      { id: 'b', text: 'SpEL can only evaluate arithmetic `1 + 1` safely.', rationale: '`StandardEvaluationContext` accesses `T(...)` static Java classes and `new ProcessBuilder` trivially!' },
      { id: 'c', text: 'SSTI only affects Python Flask apps, never Java Spring/Thymeleaf.', rationale: 'Dynamic Spring/Thymeleaf/Freemarker template expressions suffer full Java RCE SSTI if user input builds template strings!' },
      { id: 'd', text: 'Adding `@Valid` stops arbitrary code execution inside `SpelExpressionParser` even with `*` allowed.', rationale: 'Never evaluate untrusted text as template/SpEL expressions.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Logic-less templates (`Mustache`/strict placeholders) instead of feeding user strings into SpEL / Thymeleaf expressions.',
    explanation: 'Allowing B2B clients to "customize email templates" with raw Thymeleaf/Freemarker/SpEL invites RCE; use logic-less Mustache/Handlebars with strict variable maps and CSP/HTML sanitization!',
    referenceDoc: 'PortSwigger / OWASP — Java SSTI & SpEL Injection Defense'
  },
  {
    id: 'qja5-35',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In an enterprise React + Spring Boot app handling **CORS Preflight & Security**, what is **Prototype Pollution** in JavaScript/Node, and why do modern TypeScript + Map/Object practices prevent it?',
    options: [
      { id: 'a', text: 'Deep-merging untrusted JSON containing `"__proto__"` or `"constructor.prototype"` keys into plain JS objects can inject malicious properties onto `Object.prototype` globally; validate JSON with strict schemas (`Zod`), use `Map` for arbitrary user keys, or merge only allowlisted keys safely (`Object.hasOwn`).', rationale: 'Avoid unsafe recursive `deepMerge(target, untrustedInput)` helpers; parse untrusted JSON strictly through Zod allowlisted objects.' },
      { id: 'b', text: 'Occurs when Java classes extend `Object`.', rationale: 'JavaScript prototype chain mutation vulnerability on `JSON.parse` + unsafe deep merge.' },
      { id: 'c', text: 'Vite disables `Object` in browsers.', rationale: 'Standard JS objects remain vulnerable unless keys are allowlisted/validated.' },
      { id: 'd', text: 'Java `HashMap` suffers JS `__proto__` pollution.', rationale: 'JavaScript/Node JS runtime risk (especially dangerous inside Node BFF/SSR servers!).' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Zod allowlisted schema parsing & `Map` / `Object.hasOwn` instead of naive deep-merging untrusted JSON.',
    explanation: 'Validating request/response objects cleanly with Zod (which strips unknown keys by default) and keeping npm dependencies patched prevents Prototype Pollution across frontend and Node tools.',
    referenceDoc: 'PortSwigger / OWASP — Prototype Pollution Defense'
  },
  {
    id: 'qja5-36',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-5',
    difficulty: 'Core',
    type: 'single',
    prompt: 'Why should an enterprise application avoid exposing **Detailed Internal Stack Traces, SQL Table Names, or Framework Versions** inside production `500 Internal Server Error` API responses (`server.error.include-stacktrace: never`)?',
    options: [
      { id: 'a', text: 'Internal stack traces reveal database engine types, table/column names, library versions, and file paths useful for crafting targeted exploits; log full stack traces internally keyed by `traceId` and return clean sanitized `ProblemDetail` (`correlationId` only) to callers.', rationale: 'Spring Boot defaults `include-stacktrace` to `never` safely—keep it disabled outside local dev!' },
      { id: 'b', text: 'Users expect reading raw 200-line Java NullPointerException traces in banking modals.', rationale: 'Confuses customers and assists attackers.' },
      { id: 'c', text: 'Hiding stack traces in HTTP 500 removes them from Splunk/Datadog.', rationale: 'Server logs still capture full exception stacks cleanly alongside `traceId`!' },
      { id: 'd', text: 'Disabling stack traces makes unit tests pass automatically.', rationale: 'Security hygiene in production HTTP error bodies.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Detailed internal logs (`traceId` + full stack) vs minimal sanitized client `ProblemDetail` (`traceId` reference).',
    explanation: 'Giving support engineers a crisp `traceId` on friendly error pages lets them pull the exact full server stack trace from Kibana/Datadog in seconds with zero attacker leakage.',
    referenceDoc: 'OWASP Error Handling & Spring Boot server.error Settings'
  },
  {
    id: 'qja5-37',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When an enterprise client requires **Customer-Managed Keys (CMK / BYOK)** across AWS S3, RDS, and Kafka/MSK for regulatory compliance, what operational responsibility must architects highlight clearly?',
    options: [
      { id: 'a', text: 'If the client revokes or schedules deletion of their KMS CMK key, **ALL backups, snapshots, and live encrypted S3/RDS data become permanently unreadable**—protect CMKs strictly with multi-admin approval, deletion protection, and clear key-policy break-glass runbooks.', rationale: 'BYOK/CMK grants sovereign kill-switch control—requiring equally disciplined key-lifecycle governance!' },
      { id: 'b', text: 'AWS ignores client KMS CMK revocation on RDS backups.', rationale: 'Revoking/disabling CMK access locks decryption immediately.' },
      { id: 'c', text: 'CMK disables AES-256 encryption.', rationale: 'Still encrypts cleanly with AES-256 using client-controlled KMS root keys.' },
      { id: 'd', text: 'React browsers manage AWS KMS hardware HSMs directly.', rationale: 'Managed strictly server-side via IAM service roles.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'BYOK/CMK gives cryptographic kill-switch sovereignty—enforce strict KMS deletion protection & key policies.',
    explanation: 'Highlighting CMK operational blast radius and cross-account DR replica CMK setup sets senior cloud security architects apart.',
    referenceDoc: 'AWS KMS — Customer Managed Keys Governance'
  },
  {
    id: 'qja5-38',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In an **Enterprise React SPA** communicating with a Spring Cloud Gateway BFF via cookies, how do you protect against **Cross-Site Leaks / Tabnabbing** when opening external client partner links in a new tab?',
    options: [
      { id: 'a', text: 'Always attach `rel="noopener noreferrer"` on external `target="_blank"` anchors (modern browsers imply `noopener`, keeping explicit attributes + `Referrer-Policy` protects legacy clients and prevents leaking secret URL paths via `Referer` headers!).', rationale: 'Prevents `window.opener` tampering and strips sensitive internal route paths from outbound `Referer` headers.' },
      { id: 'b', text: 'Use `window.open(url)` leaving `window.opener` mutable.', rationale: 'Allows legacy tabnabbing hijacks.' },
      { id: 'c', text: 'Put user session IDs directly in URL paths (`/dashboard/session-9f8a/...`) so `Referer` shares them.', rationale: 'Never put session IDs or tokens inside URLs!' },
      { id: 'd', text: 'Disable HTTPS redirects.', rationale: 'Keep HTTPS strict.' }
    ],
    correctOptionIds: ['a'],
    nudge: '`rel="noopener noreferrer"` + `Referrer-Policy` + zero secrets in URLs.',
    explanation: 'Pair `rel="noopener noreferrer"` on external links with `Referrer-Policy: strict-origin-when-cross-origin` across Nginx/CloudFront/Spring Security.',
    referenceDoc: 'OWASP HTML5 Security — Reverse Tabnabbing & Referrer Leakage'
  },
  {
    id: 'qja5-39',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When implementing **Business Logic Rate Limits & Abuse Prevention** beyond raw requests/sec (e.g., preventing promo-code guessing, SMS OTP pumping fraud, or expensive PDF export abuse):',
    options: [
      { id: 'a', text: 'Apply **Domain-Specific Quotas** keyed by authenticated `userId`/`tenantId`/`phoneNumber` (not IP alone, since corporate NATs share IPs and attackers rotate IPs!), cap SMS OTP sends per number + progressive cooldowns, and add CAPTCHA/risk triggers only when anomaly thresholds fire.', rationale: 'Financial/OTP abuse requires domain-entity quotas (`per phone`, `per card`, `per tenant`) in addition to edge IP limits.' },
      { id: 'b', text: 'Block an entire corporate client office NAT IP (`10k` employees) forever after 5 failed promo codes from 1 laptop.', rationale: 'IP-only bans lock out entire corporate offices behind shared NAT gateways!' },
      { id: 'c', text: 'Allow sending 500 international SMS OTPs per minute to one number for free.', rationale: 'Classic SMS Toll Fraud ("SMS pumping") costs thousands of dollars overnight!' },
      { id: 'd', text: 'Enforce promo limits purely inside client React state.', rationale: 'Easily bypassed by resetting browser state or `curl`.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Preventing SMS pumping & promo brute-forcing with per-entity/phone/tenant limits (not IP-only bans!).',
    explanation: 'Calling out **SMS Pumping fraud** and **Corporate NAT IP false-positives** shows authentic production payment/auth engineering experience.',
    referenceDoc: 'OWASP Automated Threats — SMS Pumping & Entity Quotas'
  },
  {
    id: 'qja5-40',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-5',
    difficulty: 'Core',
    type: 'single',
    prompt: 'What is the security purpose of **Defense in Depth** when designing an enterprise Java Full Stack + React application?',
    options: [
      { id: 'a', text: 'Layering independent security controls (Edge WAF/Rate Limit -> TLS/mTLS -> Gateway JWT & Auth -> Controller `@PreAuthorize` -> Service Tenant Ownership Check -> Parameterized SQL & PostgreSQL RLS) so a single slip in one layer does NOT cause a total breach.', rationale: 'No single control is infallible; overlapping independent layers catch mistakes cleanly.' },
      { id: 'b', text: 'Relying 100% on one perimeter firewall so internal services run zero authentication or SQL safety.', rationale: 'Flat soft-inside networks fail catastrophically on the first perimeter bypass.' },
      { id: 'c', text: 'Making every security check run solely in React CSS.', rationale: 'Client controls are UX only; backend/DB/infra enforce security.' },
      { id: 'd', text: 'Writing custom un-vetted AES ciphers from scratch.', rationale: 'Use vetted standard libraries (Spring Security, Tink, Nimbus, KMS).' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Multiple independent overlapping safeguards from Browser & WAF down to PostgreSQL RLS.',
    explanation: 'Defense-in-Depth unifies React XSS escaping + Strict CSP + BFF HttpOnly cookies + JWT AuthZ + Parameterized SQL + PostgreSQL RLS + Secrets Manager.',
    referenceDoc: 'NIST & OWASP — Defense in Depth Architecture'
  },
  {
    id: 'qja5-41',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When building an **OAuth2 Authorization Server / BFF** integrating external corporate Identity Providers (Okta / Azure Entra ID), why must every multi-tenant B2B integration **validate the IdP `tenant_id` (`tid`) / verified email domain** before mapping SSO users automatically into Tenant A?',
    options: [
      { id: 'a', text: 'In multi-tenant Azure Entra ID (`/common` endpoint), any outside Microsoft tenant user can authenticate cleanly unless you explicitly restrict `iss`/`tid` against onboarded enterprise tenant IDs—preventing **Cross-Tenant Account Takeover**!', rationale: 'Never auto-provision an unverified external SSO user into an organization solely by unverified email/common login without explicit verified `tid` / domain ownership checks!' },
      { id: 'b', text: 'Azure Entra `/common` blocks all external Microsoft tenants automatically.', rationale: '`/common` specifically accepts *any* Microsoft/Entra tenant globally unless `tid` is validated!' },
      { id: 'c', text: 'Checking CSS dark mode proves tenant membership.', rationale: 'Validate verified `tid` + `email_verified: true` + domain-verification bindings.' },
      { id: 'd', text: 'SAML assertions ignore XML signatures safely.', rationale: 'Always verify SAML XML signatures strictly against registered tenant IdP certificates (preventing XML Signature Wrapping!).' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Validating Entra `tid` / verified domain ownership + `email_verified=true` on B2B SSO login.',
    explanation: 'Also verify `email_verified: true` when linking federated OAuth logins so attackers cannot register an unverified email on a sloppy third-party provider to hijack an existing account!',
    referenceDoc: 'Enterprise SSO Security — Cross-Tenant Confusion & Pre-Account Takeover'
  },

  // ja-d4: Observability, Production Debugging & Testing Pyramid (10 Qs)
  {
    id: 'qja5-42',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When investigating a production incident where **Spring Boot HTTP requests suddenly spike from 40ms to 5s ONLY when traffic hits 300 RPS**, while DB CPU sits at only 20% and app CPU sits at 15%, what two pool bottlenecks should you inspect immediately?',
    options: [
      { id: 'a', text: 'Inspect **HikariCP `active/pending` connection pool** (`maximum-pool-size` too small or missing `open-in-view=false`) AND **outbound `RestClient`/`WebClient` HTTP connection pool limits** (e.g., Apache/Netty default max-connections-per-route caps like `2` or `5` per host!).', rationale: 'Wait—classic hidden Java trap! Apache `HttpClient` defaults to ONLY **5 connections per route (`maxConnPerRoute`)** (`20` total), silently serializing high-concurrency calls even while CPU and DB sit mostly idle!' },
      { id: 'b', text: 'CPU is at 15%, so no bottleneck can exist anywhere.', rationale: 'Thread/connection pool queueing keeps CPU low while requests wait 5 seconds!' },
      { id: 'c', text: 'Reboot React Vite dev server.', rationale: 'Backend pool limits throttle throughput cleanly while CPU stays idle.' },
      { id: 'd', text: 'Increase browser `max-age` CSS caching.', rationale: 'Backend connection pool saturation.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Low CPU + High Latency = **Pool Queueing** (HikariCP OR Apache/Netty `maxConnPerRoute` default caps!).',
    explanation: 'Remember that classic production discovery: Apache HttpClient defaults to tiny per-route pools (`5–25`), so high-QPS Spring services calling a fast downstream microservice wait seconds in pool queues while both CPUs look idle!',
    referenceDoc: 'Java Production Tuning — Low CPU / High Latency Connection Pool Bottlenecks'
  },
  {
    id: 'qja5-43',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What operational telemetry tells you **Tomcat Web Thread Pool Saturation** is occurring in Spring Boot 3 before requests drop cleanly?',
    options: [
      { id: 'a', text: 'Monitor Micrometer `tomcat_threads_busy_threads` approaching `tomcat_threads_config_max_threads` (default `200`) and increasing `tomcat_connections_active` / queue wait durations (paired with Virtual Threads metrics if `spring.threads.virtual.enabled=true`).', rationale: 'Exporting `server.tomcat.mbeanregistry.enabled=true` exposes rich `tomcat.threads.*` metrics straight to Prometheus.' },
      { id: 'b', text: 'Monitor strictly disk free space on `/` rootfs.', rationale: 'Disk space misses thread exhaustion.' },
      { id: 'c', text: 'Check only React bundle size.', rationale: 'Server runtime thread pool metrics.' },
      { id: 'd', text: 'Tomcat threads never block on slow downstream HTTP calls.', rationale: 'Classic platform threads block 1:1 per slow synchronous downstream call!' }
    ],
    correctOptionIds: ['a'],
    nudge: '`server.tomcat.mbeanregistry.enabled=true` -> `tomcat_threads_busy_threads`.',
    explanation: 'Remember Spring Boot disables Tomcat JMX MBean metrics unless `server.tomcat.mbeanregistry.enabled=true` is enabled cleanly in `application.yml`!',
    referenceDoc: 'Spring Boot Observability — Enabling Tomcat Thread Metrics'
  },
  {
    id: 'qja5-44',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In an enterprise **Log Aggregation Pipeline (Splunk / ELK / Loki)**, why should application logs NEVER log giant un-truncated 5MB HTTP request/response bodies inside `INFO` logs?',
    options: [
      { id: 'a', text: 'Explodes Splunk/CloudWatch ingestion bills, spikes JVM GC serialization overhead, risks PII leaks, and causes Logstash/FluentBit buffers to drop critical error alerts.', rationale: 'Log concise metadata (route, status, durationMs, summary counts, `traceId`), never giant multi-MB raw payloads at `INFO`.' },
      { id: 'b', text: 'Loki refuses strings containing curly braces `{`.', rationale: 'JSON logs work cleanly when compact.' },
      { id: 'c', text: 'Logging 5MB per request speeds up network throughput.', rationale: 'Slows CPU serialization and disk I/O severely.' },
      { id: 'd', text: 'Truncating large log payloads violates HTTP RFCs.', rationale: 'Logs are internal telemetry cleanly bounded for signal-to-noise.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Concise high-signal structured telemetry vs 5MB log bloat & Splunk budget blowups.',
    explanation: 'Keep `INFO` logs terse (one structured lifecycle summary line per boundary event with `traceId`) and reserve verbose diagnostics cleanly behind narrow toggleable `DEBUG` flags.',
    referenceDoc: 'Logging Engineering — Canonical Log Lines & Cost Hygiene'
  },
  {
    id: 'qja5-45',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When implementing **Property-Based Testing (`jqwik` in Java / `fast-check` in TypeScript)** on tricky financial currency, date-range overlap, or discount-stacking algorithms:',
    options: [
      { id: 'a', text: 'Automatically generates hundreds of randomized edge-case inputs (empty collections, leap years, boundary `BigDecimal` scales, negative zero, duplicate keys) verifying universal **Invariants** (e.g. `sum(debits) == sum(credits)` and `finalPrice >= 0`), finding edge bugs missed by 4 handwritten examples!', rationale: 'Property-based testing shrinks failing random inputs down to minimal reproducible counterexamples cleanly in JUnit/Vitest.' },
      { id: 'b', text: 'Replaces integration tests completely with random unseeded sleep loops.', rationale: 'Deterministic shrinking seeds complement concrete unit & integration tests.' },
      { id: 'c', text: 'Tests CSS animations only.', rationale: 'Excels specifically at invariants in parsers, pricing engines, and state machines.' },
      { id: 'd', text: 'Never reproduces failing seeds consistently in CI.', rationale: 'Every failure prints its exact deterministic seed for one-click CI replay.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Testing invariants across randomized + automatically shrunk edge inputs (`jqwik` / `fast-check`).',
    explanation: 'Even mentioning `jqwik` / `fast-check` for tricky pricing, tax, or double-entry invariant verification signals deep craftsmanship.',
    referenceDoc: 'Property-Based Testing — jqwik & fast-check'
  },
  {
    id: 'qja5-46',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-5',
    difficulty: 'Core',
    type: 'single',
    prompt: 'What distinguishes a **Good Production Runbook** inside a consulting SRE handover from generic onboarding slides?',
    options: [
      { id: 'a', text: 'Links directly from each alert (`High DLT Depth`, `Hikari Saturation`, `5xx Spike`) to exact **Customer Impact, Safe Triage Commands (`kubectl`/`promql`), Immediate Mitigation / Feature-Flag Rollback steps, and Escalation Contacts** verified in GameDays.', rationale: 'At 3 AM under stress, on-call engineers need exact copy-paste triage & safe rollback steps—not high-level marketing diagrams.' },
      { id: 'b', text: 'Contains only a 1-line instruction: "Ask Bob on Slack."', rationale: 'Single-person tribal dependency guarantees outage delays.' },
      { id: 'c', text: 'Describes only how to install IntelliJ locally.', rationale: 'Runbooks guide live production incident response.' },
      { id: 'd', text: 'Gets written once in Year 1 and never updated when services split.', rationale: 'Maintain runbooks right in Git alongside alert rules (`PrometheusRule` linking `runbook_url`) and test quarterly!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Alert `runbook_url` -> Impact + Copy-Paste Triage + Safe Mitigation/Rollback + Escalation.',
    explanation: 'Storing Markdown runbooks alongside IaC/app repos and linking `runbook_url` straight into Prometheus/PagerDuty alerts cuts MTTR drastically.',
    referenceDoc: 'SRE Operations — Actionable Incident Runbooks'
  },
  {
    id: 'qja5-47',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In **React Performance Debugging**, what causes a mysterious **"Memory Leak Warning / Detached DOM Tree"** inside long-lived enterprise single-page sessions (users staying logged in for 8-hour shifts)?',
    options: [
      { id: 'a', text: 'Un-cleaned `window` / `document` listeners, unclosed WebSocket/`EventSource` handles, uncanceled `setInterval` timers, or stale closures captured in third-party chart instances (`chart.destroy()` omitted on unmount)—verified cleanly via Chrome DevTools **Heap Snapshot -> Filter `Detached`**!', rationale: '8-hour call-center / trading tabs expose tiny unmount leaks cleanly flagged by Chrome DevTools Heap Snapshot diffs.' },
      { id: 'b', text: 'Every `useState` hook leaks forever even after unmounting cleanly.', rationale: 'React garbage-collects unmounted Fiber state cleanly unless external listeners/timers/global caches retain closure refs.' },
      { id: 'c', text: 'Using CSS Flexbox triggers DOM memory leaks.', rationale: 'Standard CSS layouts don’t retain JS closures.' },
      { id: 'd', text: 'Vite source maps leak browser heap in production.', rationale: 'Source maps aren’t loaded unless DevTools opens.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Missing cleanup (`removeEventListener`, `chart.destroy()`, `clearInterval`) -> Chrome Heap Snapshot `Detached` check.',
    explanation: 'In 8-hour shift enterprise React dashboards (support centers, trading desks, hospitals), verify 3-snapshot Chrome Heap comparisons after opening/closing modals and routes 10 times!',
    referenceDoc: 'Chrome DevTools — Finding Detached DOM Memory Leaks in React'
  },
  {
    id: 'qja5-48',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why should an enterprise team write **Golden-Dataset / Canary Parity Tests** before flipping traffic during a legacy Java Strangler-Fig migration (`Legacy ERP -> New Spring Boot Service`)?',
    options: [
      { id: 'a', text: 'Run **Shadow / Dark Traffic Replay** comparing New Spring Service outputs asynchronously against Legacy ERP on real production inputs (`diffing amounts, rounding rules, tax exemptions, edge flags`) at 0% customer risk until parity reaches 99.99%+!', rationale: 'Shadow parity catches subtle undocumented legacy rounding quirks ("why did legacy add $0.01 on NY tax?") weeks before live customers see a bug!' },
      { id: 'b', text: 'Switch 100% of live customer money straight to the untested rewrite on Day 1.', rationale: 'High-risk consulting outage.' },
      { id: 'c', text: 'Ask developers to manually guess undocumented 15-year-old legacy rounding edge cases from memory.', rationale: 'Shadow parity discovers hidden real-world legacy behaviors empirically.' },
      { id: 'd', text: 'Test strictly with 3 fake rows.', rationale: 'Misses decades of real customer data quirks.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Shadow Dark-Read Comparison logging exact discrepancies against Legacy before live cutover!',
    explanation: 'Note the safety invariant for Shadow Writes/Reads: ensure shadow invocations NEVER trigger duplicate real side effects (emails, Stripe charges, inventory mutations)!',
    referenceDoc: 'Strangler Fig Modernization — Safe Shadow Parity Testing'
  },
  {
    id: 'qja5-49',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When monitoring **Frontend Errors & API Failures** in production React SPAs, why is correlating a client **`X-Request-ID`** UUID header generated on UI mutations into Spring Boot logs helpful?',
    options: [
      { id: 'a', text: 'Lets client error boundaries/toasts display a clean support code (`Ref: req-8a2f`) that matches directly in both Sentry RUM events AND backend Spring Kibana/OpenTelemetry logs—even if the request failed before hitting Spring Security!', rationale: 'Bridges browser-side failures (CORS, 502 ALB drops, JS crashes) seamlessly with backend telemetry.' },
      { id: 'b', text: 'Replaces TLS certificates.', rationale: 'Correlation ID only—remember Spring Security should sanitize/bound incoming `X-Request-ID` length/chars against log injection and prefer server-generated W3C `traceparent` as primary trace authority!' },
      { id: 'c', text: 'Caches PostgreSQL plans inside browser DevTools.', rationale: 'Telemetry tracing correlation only.' },
      { id: 'd', text: 'Bypasses CORS preflight automatically.', rationale: 'Note custom `X-Request-ID` headers trigger CORS preflight unless listed in `Access-Control-Allow-Headers`!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Browser support-code correlation + remember to allow `X-Request-ID` in CORS `allowedHeaders` & sanitize against log injection!',
    explanation: 'Showing friendly support reference IDs in React ErrorBoundaries / 500 toast messages cuts enterprise Tier-2 support investigation time dramatically.',
    referenceDoc: 'Full-Stack Observability — Frontend-to-Backend Support Correlation'
  },
  {
    id: 'qja5-50',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-5',
    difficulty: 'Core',
    type: 'single',
    prompt: 'In **JUnit 5 + Mockito**, when verifying an outbound call or event publication in a unit test, why is `ArgumentCaptor<OrderEvent>` often cleaner than rigid `eq(new OrderEvent(...))` matching?',
    options: [
      { id: 'a', text: '`ArgumentCaptor` captures the exact emitted event/DTO so assertions check meaningful invariants cleanly (`assertThat(evt.amount()).isEqualByComparingTo("100.00")`) without failing spuriously on generated UUIDs or `Instant.now()` fields.', rationale: 'Improves diagnostic diff readability and keeps unit tests resilient.' },
      { id: 'b', text: '`ArgumentCaptor` skips running the test completely.', rationale: 'Verifies exact arguments passed to mocked boundary dependencies.' },
      { id: 'c', text: 'Mockito forbids verifying method calls without `ArgumentCaptor`.', rationale: 'Simple `verify` works without it; `ArgumentCaptor` specifically shines for complex multi-field DTO/event assertions.' },
      { id: 'd', text: '`ArgumentCaptor` launches Docker PostgreSQL.', rationale: 'Lightweight pure Mockito helper.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Clean AssertJ domain assertions over captured boundary payloads.',
    explanation: 'Pairing `ArgumentCaptor` + AssertJ (`assertThat(captured)...`) + injected `Clock.fixed` keeps unit test error output crystal clear.',
    referenceDoc: 'JUnit 5 & Mockito — ArgumentCaptor Best Practices'
  },
  {
    id: 'qja5-51',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What happens in **PostgreSQL Autovacuum** if high-update tables (`sessions`, `outbox`, `job_queues`) never have per-table autovacuum thresholds tuned (`autovacuum_vacuum_scale_factor`)?',
    options: [
      { id: 'a', text: 'Default `scale_factor = 0.2` (20% of table!) waits until **20 million rows churn** on a 100M-row table before vacuuming—causing severe dead-tuple table/index bloat and transaction-ID wraparound alerts; lower `scale_factor` (e.g., `0.01–0.02`) on huge hot-update tables!', rationale: 'Default 20% threshold works for small tables yet delays cleanup catastrophically on 50M–100M row tables!' },
      { id: 'b', text: 'PostgreSQL runs `VACUUM FULL` blocking all reads every 5 seconds automatically.', rationale: '`autovacuum` runs non-blockingly concurrently; `VACUUM FULL` is manual exclusive rewrite and avoided in normal ops.' },
      { id: 'c', text: 'Lower `scale_factor` deletes live committed customer rows.', rationale: '`VACUUM` only reclaims dead superseded MVCC tuples cleanly.' },
      { id: 'd', text: 'Autovacuum disables B-Tree indexes permanently.', rationale: 'Maintains healthy index/visibility maps!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Default `20%` autovacuum lag on 100M-row hot tables -> tune per-table `autovacuum_vacuum_scale_factor = 0.01`.',
    explanation: 'Mentioning per-table `autovacuum_vacuum_scale_factor` tuning for huge high-churn tables demonstrates authentic production PostgreSQL depth.',
    referenceDoc: 'PostgreSQL Operations — Tuning Autovacuum for Large Churn Tables'
  },

  // ja-d5: Deloitte Managerial, Agile & Consulting Rounds (9 Qs)
  {
    id: 'qja5-52',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In a Deloitte Managerial round, you are asked: *"Tell me about a time you had to deliver an important feature or decision with **incomplete / ambiguous requirements** under a tight client deadline."*',
    options: [
      { id: 'a', text: 'Explain how you identified the core non-negotiable assumptions fast, validated a clickable prototype / OpenAPI contract draft early with stakeholders to nail down edge cases within 48 hours, built the cleanly extensible MVP slice behind feature flags, and launched on schedule with zero surprises.', rationale: 'Proactive assumption validation + early visual/contract alignment turns ambiguity into controlled delivery.' },
      { id: 'b', text: 'Explain that you refused to write a single line of code until a 100-page signed SRS document arrived 3 weeks later.', rationale: 'Passive blocking fails agile consulting environments.' },
      { id: 'c', text: 'Guessed completely silently for 2 weeks and got rejected at UAT.', rationale: 'Always validate key assumptions early with short feedback loops.' },
      { id: 'd', text: 'Skipped error handling and security to finish quickly.', rationale: 'Never drop quality/security baselines.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Hypothesis -> 48h Stakeholder Check-in / Prototype -> Extensible MVP Delivery.',
    explanation: 'Show bias for smart structured action: narrow unknowns via rapid mock/contract check-ins rather than waiting passively or guessing silently.',
    referenceDoc: 'Deloitte Leadership — Bias for Structured Action Under Ambiguity'
  },
  {
    id: 'qja5-53',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'During a high-visibility **Client Demo / Sprint Review** live in front of 20 client stakeholders, a staging backend endpoint suddenly returns a `500` error due to an unexpected staging seed-data refresh. How should you handle the live moment?',
    options: [
      { id: 'a', text: 'Stay completely composed, acknowledge the staging data glitch transparently without panicking or blaming DevOps publicly, pivot seamlessly to recorded verification / local seeded Testcontainers walk-through or verified sibling flow, and follow up right after the call with root cause & clean re-demo.', rationale: 'Executive poise under live glitches + prepared backup walkthrough proves client-facing consulting readiness.' },
      { id: 'b', text: 'Shout at the backend engineer on the live client Zoom call.', rationale: 'Unprofessional and damages client confidence in Deloitte team cohesion.' },
      { id: 'c', text: 'Spend 15 painful minutes debugging Chrome Network tab silently in front of VPs.', rationale: 'Pivot gracefully after 15–30 seconds rather than wasting 20 executives’ time live.' },
      { id: 'd', text: 'Pretend the error modal means success.', rationale: 'Always stay candid.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Composure -> Candid Pivot -> Backup Demo / Follow-Up (never blame teammates on client calls!).',
    explanation: 'Consulting tip: always keep a 2-minute fallback recording or clean local environment ready before major client demos!',
    referenceDoc: 'Consulting Delivery — Client Demo Poise & Preparation'
  },
  {
    id: 'qja5-54',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'As a 5-YOE **Senior Full Stack Developer** on a mixed 8-person consulting pod, how do you prevent **Knowledge Silos ("Bus Factor = 1")** across Spring microservices, React state, and Kubernetes Terraform pipelines?',
    options: [
      { id: 'a', text: 'Rotate PR reviews across sub-domains, run concise **30-min biweekly Brown-Bag / Tech Walkthroughs**, pair-program complex releases/migrations, keep concise ADRs + runnable READMEs in Git, and ensure 2+ engineers shadow every release.', rationale: 'Cross-pollination raises team resilience while avoiding brittle single-hero bottlenecks.' },
      { id: 'b', text: 'Guard Kubernetes deployment scripts exclusively on your laptop so you remain irreplaceable.', rationale: 'Hoarding tribal knowledge hurts scalability, client continuity, and your own growth toward architect scope!' },
      { id: 'c', text: 'Write zero docs and forbid pairing.', rationale: 'Maximizes Bus Factor = 1 risk.' },
      { id: 'd', text: 'Hold 10 hours of mandatory slide presentations per week.', rationale: 'Prefer lightweight pairing, cross-PR reviews, and in-repo ADRs.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Cross-domain PR reviews + pairing + ADRs + release rotation (`Bus Factor > 1`).',
    explanation: 'Leaders scale teams by multiplying others’ capability—highlight stories where you documented, paired, or shared ownership cleanly before transitioning modules.',
    referenceDoc: 'Engineering Leadership — Eliminating Bus Factor = 1 Silos'
  },
  {
    id: 'qja5-55',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-5',
    difficulty: 'Architectural',
    type: 'single',
    prompt: 'A client’s existing legacy system runs **zero automated tests** and breaks in production on 30% of deploys. Where do you invest testing effort FIRST over Sprints 1–3 for maximum immediate stability?',
    options: [
      { id: 'a', text: 'Don’t halt features to chase 100% legacy unit coverage—add **Testcontainers / REST happy-path + critical negative characterization smoke tests** around the highest-revenue broken endpoints first, then require clean unit/slice/RTL tests on **every newly touched PR** ("ratchet rule").', rationale: 'Characterization/smoke tests around critical revenue paths stop production bleeding fast while the PR ratchet prevents regression growth.' },
      { id: 'b', text: 'Stop all client delivery for 9 months to backfill 100% line coverage across unused legacy getters.', rationale: 'Zero business ROI for 9 months.' },
      { id: 'c', text: 'Give up on testing completely because the legacy code is hard to mock.', rationale: 'Outer HTTP + Testcontainers black-box characterization tests don’t even require refactoring messy internal legacy classes first!' },
      { id: 'd', text: 'Hire 15 manual click-testers to test 8 hours every night.', rationale: 'Slow manual bottlenecks miss regressions compared to fast automated CI gates.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Characterization Smoke Tests on top revenue paths + PR Ratchet Rule (test all newly touched code).',
    explanation: 'Black-box API/Testcontainers characterization tests (`MockMvc`/`RestAssured` + Playwright critical checkout smoke) lock down messy legacy behavior safely before refactoring internals!',
    referenceDoc: 'Working Effectively with Legacy Code — Characterization Tests & Ratchet Rule'
  },
  {
    id: 'qja5-56',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When interviewing candidates yourself or mentoring peers at 5 YOE, what behavioral signal distinguishes **True Production Experience** from memorized blog theory?',
    options: [
      { id: 'a', text: 'Discussing **concrete trade-offs, failure modes, and diagnostics** candidly—including when NOT to use Kafka/microservices/memoization, plus real debugging details (`EXPLAIN ANALYZE`, thread dumps, Chrome profiler, incident postmortems).', rationale: 'Honest trade-off nuance + real debugging artifacts prove genuine hands-on production ownership.' },
      { id: 'b', text: 'Reciting memorized dictionary definitions blindly ("Always use microservices, Kafka, Redis, GraphQL, and Kubernetes for every blog site").', rationale: 'Buzzword-driven blanket answers immediately expose shallow practical depth.' },
      { id: 'c', text: 'Never admitting a trade-off or downside to your favorite framework.', rationale: 'Every architectural choice trades simplicity/cost/latency/consistency.' },
      { id: 'd', text: 'Refusing to discuss debugging or testing.', rationale: 'Testing and ops diagnostics consume massive real-world 5-YOE time.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Concrete trade-offs + knowing when NOT to over-engineer + real debugging artifacts.',
    explanation: 'Apply this exact test to your own Deloitte interview answers: mention one concrete trade-off, one failure mode, and how you verify/observe it in production!',
    referenceDoc: 'Senior Engineering Interviews — Signaling Authentic Production Depth'
  },
  {
    id: 'qja5-57',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'How do you handle **Parallel Frontend & Backend Delivery** smoothly when you lead a 4-developer full-stack feature squad shipping a complex multi-step React + Spring workflow in one 2-week sprint?',
    options: [
      { id: 'a', text: 'Align on **OpenAPI JSON contracts + status/error schemas on Day 1**, merge thin vertical slices cleanly (`Route + DTO stub` first -> real DB/Kafka logic + React Form/TanStack Query against MSW mocks concurrently), and integrate cleanly by Mid-Sprint instead of Big-Bang Day 9 merging.', rationale: 'Contract-first + MSW parallelization + mid-sprint integration avoids frantic Day-10 schema surprises.' },
      { id: 'b', text: 'Have Frontend sit idle for 8 days waiting for Backend to finish everything before starting JSX.', rationale: 'Wastes half the sprint.' },
      { id: 'c', text: 'Never write an API contract; let Backend change field names hourly without telling Frontend.', rationale: 'Guaranteed integration breakage.' },
      { id: 'd', text: 'Merge all frontend and backend PRs un-tested at 4 PM on Demo Day.', rationale: 'Breaks Demo Day.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Day-1 OpenAPI contract -> parallel BE + FE (with MSW mocks) -> mid-sprint vertical integration.',
    explanation: 'Contract-first + MSW mocking + thin vertical slices delivers predictable sprint demos reliably.',
    referenceDoc: 'Full-Stack Agile — Parallel FE/BE Integration via Contracts & MSW'
  },
  {
    id: 'qja5-58',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-5',
    difficulty: 'Core',
    type: 'single',
    prompt: 'What is the healthiest way to handle **Salary / Leveling / Career Aspiration** questions cleanly in HR/Managerial Deloitte rounds?',
    options: [
      { id: 'a', text: 'Research market benchmarks beforehand, emphasize total impact and eagerness for 5-YOE Consultant / Senior Engineer architectural ownership, share realistic target expectations politely when asked, and let technical performance anchor your value.', rationale: 'Calm, well-researched professionalism aligns compensation smoothly with senior engineering impact.' },
      { id: 'b', text: 'Demand arbitrary numbers aggressively before hearing team scope or role responsibilities.', rationale: 'Wait to align on role scope and mutual fit first.' },
      { id: 'c', text: 'Say you have zero career goals beyond tomorrow.', rationale: 'Deloitte values ambitious builders growing into Senior Consultants / Technical Architects.' },
      { id: 'd', text: 'Badmouth current colleagues.', rationale: 'Stay consistently positive and forward-looking.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Professional alignment around impact, growth, and researched market expectations.',
    explanation: 'Highlight concrete 5-YOE leadership goals: owning end-to-end cloud-native Java + React systems, mentoring teammates, and stepping into Solution Architect / Tech Lead client responsibilities.',
    referenceDoc: 'Senior Tech Interviewing — Leveling & Career Trajectory Framing'
  },
  {
    id: 'qja5-59',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-5',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In an **AI-Assisted Software Engineering** consulting workflow (using Claude Code / GitHub Copilot in Java & React delivery), what governance rule protects client IP and code quality?',
    options: [
      { id: 'a', text: 'Use **enterprise zero-data-retention (ZDR)** approved tooling ONLY (never paste proprietary client PII/secrets/code into unapproved public consumer accounts), treat AI diffs critically with full **security/concurrency/N+1 peer reviews**, and run deterministic CI tests + SAST gates on every commit.', rationale: 'Combines AI velocity gains cleanly with strict Big-4 client confidentiality, licensing, and deterministic quality checks.' },
      { id: 'b', text: 'Paste production customer SSNs and private `.pem` keys straight into free unapproved public chatbots.', rationale: 'Severe client NDA/GDPR violation!' },
      { id: 'c', text: 'Auto-merge AI-generated pull requests straight to prod without human review or running unit tests.', rationale: 'AI misses subtle `@Transactional` proxy, SQL index, or BOLA AuthZ nuances—human ownership & automated tests stay non-negotiable.' },
      { id: 'd', text: 'Delete code reviews entirely.', rationale: 'Human architectural accountability remains essential.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Enterprise ZDR privacy + critical human review for concurrency/AuthZ + deterministic CI gates.',
    explanation: 'Demonstrating disciplined, security-conscious AI-assisted engineering maturity aligns seamlessly with modern Big-4 delivery standards.',
    referenceDoc: 'Enterprise AI Governance in Consulting Engineering'
  },
  {
    id: 'qja5-60',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-5',
    difficulty: 'Core',
    type: 'single',
    prompt: 'On the final **Pre-Interview 48-Hour Checklist** for a 5-YOE Deloitte Java Full Stack + React loop, which highest-ROI preparation routine beats cramming 200 obscure trivia facts?',
    options: [
      { id: 'a', text: 'Rehearse **2-minute clean project pitch + 5 modular STAR stories** out loud, drill **top Java 21 / Spring `@Transactional` & JPA N+1 / Kafka Outbox / React Hook race-fix live-coding patterns**, practice **1 HLD 4-step whiteboard flow**, and prepare **3 thoughtful team/architecture questions**.', rationale: 'Calm, structured storytelling + fluent hands-on fundamentals + clear system trade-offs win Big-4 loops consistently.' },
      { id: 'b', text: 'Stay up all night memorizing unused Java 6 Swing pixel constants.', rationale: 'Irrelevant to modern Java 17/21 + Spring Boot 3 + React 18/19 interviews.' },
      { id: 'c', text: 'Skip practicing talking aloud through live coding & HLD constraints.', rationale: 'Thinking aloud smoothly is half the evaluation in live technical interviews.' },
      { id: 'd', text: 'Ignore behavioral preparation completely assuming code alone decides Senior Consultant hiring.', rationale: 'Managerial & client-fit rounds carry equal veto power at 5 YOE in Deloitte!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Project Pitch + 5 STAR Stories + Core Spring/React Live-Coding Patterns + 4-Step HLD Flow.',
    explanation: 'Balanced preparation across coding clarity, Spring/React production traps, distributed architecture trade-offs, and Deloitte behavioral poise sets you up to excel in every round.',
    referenceDoc: 'Deloitte 5-YOE Full Stack Final Pre-Interview Playbook'
  }
];
