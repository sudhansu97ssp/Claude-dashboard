import type { ExamQuestion } from '../types/certification';

export const QUESTIONS_JA3: ExamQuestion[] = [
  // ja-d1: High-Scale Distributed System Design (17 Qs)
  {
    id: 'qja3-01',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-3',
    difficulty: 'Architectural',
    type: 'single',
    scenarioContext: 'An enterprise logistics platform ingests GPS pings every 5 seconds from 200,000 delivery trucks (`40,000 events/sec`), powers a live React dispatch map, and stores 1 year of historical routes.',
    prompt: 'Which end-to-end ingestion, caching, and storage pipeline handles 40k pings/sec cleanly without melting OLTP databases?',
    options: [
      { id: 'a', text: 'Ingest pings at lightweight stateless edge collectors -> **Kafka (`truckId` key)** -> hot state pushed into **Redis GEO / Time-window cache** for instant React SSE dispatch maps, while cold batch consumers write compressed **TimescaleDB / ClickHouse / S3 Parquet** history.', rationale: 'Separating hot live coordinates (Redis) from historical trajectory storage (Timescale/Parquet) keeps live maps sub-50ms and queries scalable.' },
      { id: 'b', text: 'Execute synchronous Hibernate `JpaRepository.save()` + `@OneToMany` truck updates into 1 PostgreSQL primary at 40k/sec.', rationale: '40k JPA ORM inserts/updates per second on a single OLTP DB fails immediately.' },
      { id: 'c', text: 'Stream all 200,000 truck pings directly to every open React browser tab unfiltered.', rationale: 'Filter by viewport bounding box / active region per dispatcher!' },
      { id: 'd', text: 'Poll SQL `SELECT * FROM truck_pings` every 500ms from each React client.', rationale: 'Full historical table polling kills reads instantly.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Hot live state (Kafka -> Redis GEO) vs Cold time-series trajectory archive + viewport filtering.',
    explanation: 'For high-frequency telemetry + live maps, use Kafka as the durable shock absorber splitting hot Redis coordinates (viewport-filtered SSE/WebSocket push) from cold time-series storage.',
    referenceDoc: 'System Design — Live Fleet Tracking & Geospatial Telemetry'
  },
  {
    id: 'qja3-02',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When designing a **Distributed Configuration / Dynamic Pricing Rules Service** queried on 100% of checkout requests, how do you achieve sub-millisecond reads (`< 1ms`) AND survive database or Redis outages without halting checkout?',
    options: [
      { id: 'a', text: 'Maintain a small **in-process Caffeine/atomic snapshot cache** inside every Spring pod refreshed asynchronously via Kafka/Redis Pub-Sub + periodic background poll, backed by safe stale-while-revalidate fallback on transient control-plane failure.', rationale: 'Local in-JVM memory reads execute in nanoseconds and insulate critical checkout paths from config store blips.' },
      { id: 'b', text: 'Run an uncached `JOIN` across 6 PostgreSQL config tables on every checkout API call.', rationale: 'Turns config lookup into a latency/availability bottleneck.' },
      { id: 'c', text: 'Return `500 Internal Server Error` globally whenever the config dashboard reboots.', rationale: 'Stale cached rule snapshots keep checkout running cleanly.' },
      { id: 'd', text: 'Hardcode pricing tiers strictly inside React TypeScript code.', rationale: 'Backend must always enforce authoritative pricing.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Local in-JVM atomic snapshot + async invalidation push + stale fallback.',
    explanation: 'Small slow-changing reference configs (`tax rates`, `feature flags`, `pricing rules`) belong in local pod snapshots kept warm via async pub/sub invalidation + periodic safety polling.',
    referenceDoc: 'High-Availability Patterns — Local Reference Snapshots & Fallback'
  },
  {
    id: 'qja3-03',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-3',
    difficulty: 'Architectural',
    type: 'single',
    prompt: 'In **API Pagination** across real-time social/activity feeds or rapid-insert audit logs, why does **Cursor (Keyset) Pagination (`?cursor=eyJ0cyI6...&limit=25`)** prevent the **Duplicate / Skipped Item Bug** inherent in `page=2&size=25` `OFFSET` pagination?',
    options: [
      { id: 'a', text: 'If 3 new rows insert at the top while a user reads Page 1, `OFFSET 25` shifts indices by 3 and repeats the bottom 3 items from Page 1 on Page 2; cursor pagination anchors strictly at the last seen `(timestamp, id)` tuple cleanly!', rationale: 'Opaque base64-encoded `(createdAt, id)` cursors ensure smooth continuous infinite feeds without duplicate/skipped rows AND run `O(log N)`.' },
      { id: 'b', text: '`OFFSET` locks the database table so inserts pause while users read.', rationale: 'Reads in `READ COMMITTED` do not block new inserts, causing row index drift across pages.' },
      { id: 'c', text: 'Cursor pagination requires loading all pages into React upfront.', rationale: 'Fetches only `limit + 1` rows per page.' },
      { id: 'd', text: 'Base64 cursors disable SQL indexes.', rationale: 'Row-value tuple comparisons `(created_at, id) < (:ts, :id)` use composite B-Tree indexes directly!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Both O(log N) speed AND zero duplicate/skipped rows during live inserts.',
    explanation: 'Remember to request `limit + 1` rows in SQL so computing `hasMore = rows.size() > limit` avoids running an expensive `COUNT(*)` query!',
    referenceDoc: 'REST API Design — Cursor Pagination & Opaque Tokens'
  },
  {
    id: 'qja3-04',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When designing a **Webhook Delivery Engine** (sending events reliably from your Spring SaaS platform to 5,000 external customer URLs where 1 customer’s endpoint is down for 4 hours), how do you prevent that single broken customer from delaying webhooks for the other 4,999 healthy customers?',
    options: [
      { id: 'a', text: 'Use **Circuit Breaking / Per-Tenant Exponential Retry Queues** (partitioning slow/failing endpoint retries onto delayed retry tiers / per-endpoint rate caps) instead of blocking a shared FIFO queue head.', rationale: 'Isolating slow/dead webhook destinations ("noisy tenant isolation") protects SLA delivery times for healthy tenants.' },
      { id: 'b', text: 'Retry the broken customer’s webhook synchronously 50 times in a row inside the main worker loop.', rationale: 'Head-of-line blocking stalls all 4,999 healthy tenants.' },
      { id: 'c', text: 'Delete the failing customer’s entire database account immediately on the first 502 error.', rationale: 'Transient blips happen; auto-disable webhooks only after sustained multi-day failures with admin email notice.' },
      { id: 'd', text: 'Send all 5,000 tenants’ events inside one single shared HTTP payload.', rationale: 'Leaks confidential data across customers!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Preventing Head-of-Line (HoL) noisy-neighbor blocking in outbound webhook dispatchers.',
    explanation: 'Sign every outbound webhook with HMAC-SHA256 + timestamp (`t=...,v1=...`), enforce tight connect/read timeouts, and demote persistently failing endpoints cleanly to delayed backoff queues / auto-pause alerts.',
    referenceDoc: 'Webhook Delivery Systems — Multi-Tenant Noisy Neighbor Isolation'
  },
  {
    id: 'qja3-05',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-3',
    difficulty: 'Architectural',
    type: 'single',
    prompt: 'What is **Vector / Hybrid Search Architecture** when an enterprise client asks to add "Semantic AI Document Search over 2M internal PDFs" inside an existing Java + React portal without violating tenant document permissions?',
    options: [
      { id: 'a', text: 'Chunk & embed PDFs asynchronously -> store dense vectors + metadata (`tenant_id`, `acl_groups`, `bm25_tokens`) inside a hybrid search store (`pgvector` / `OpenSearch`) -> apply **hard pre-filter tenant/ACL predicates BEFORE top-K scoring** (`WHERE tenant_id = :jwtTenant AND acl && :userGroups`).', rationale: 'Never filter document permissions *after* top-K retrieval (post-filtering risks empty results or leakage); enforce ACL predicates strictly inside the vector/hybrid query!' },
      { id: 'b', text: 'Return top 10 global documents across all tenants and ask browser React JS to hide unauthorized docs.', rationale: 'Leaks confidential documents across tenants in network responses.' },
      { id: 'c', text: 'Re-embed all 2M PDFs synchronously inside React on every search keystroke.', rationale: 'Embeddings execute offline at ingestion; queries embed only the user’s short search prompt.' },
      { id: 'd', text: 'Store raw PDFs without chunking in Redis.', rationale: 'Exceeds memory and hurts retrieval granularity.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Hybrid (BM25 + dense vector) + mandatory pre-filter tenant/group ACL predicates.',
    explanation: 'Combining Postgres **`pgvector`** + **`tsvector`** (or OpenSearch kNN + BM25) inside existing Spring Boot stacks avoids unnecessary standalone vector-DB sprawl when scale fits cleanly.',
    referenceDoc: 'Enterprise Search — Hybrid Vector + Pre-Filtered ACLs'
  },
  {
    id: 'qja3-06',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Compare **Consistent Read Quorum (`R + W > N`)** in distributed Dynamo-style stores (Cassandra/DynamoDB): for a cluster with replication factor **`N = 3`**, what setting guarantees strong quorum consistency (`W` write replicas + `R` read replicas overlap)?',
    options: [
      { id: 'a', text: '`W = 2, R = 2` (`2 + 2 = 4 > 3`), tolerating 1 node failure cleanly for both reads and writes with overlapping quorum.', rationale: 'Since `R + W > N`, at least 1 replica in any read quorum holds the latest acknowledged write.' },
      { id: 'b', text: '`W = 1, R = 1` (`1 + 1 = 2 <= 3`).', rationale: 'Read quorum may query a stale replica never updated by the write.' },
      { id: 'c', text: '`W = 3, R = 1` when 1 replica goes offline.', rationale: '`W = 3` loses write availability immediately if even 1 of 3 nodes reboots!' },
      { id: 'd', text: '`W = 0, R = 3`.', rationale: '`W = 0` provides zero write durability.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Quorum overlap rule: `W + R > N` while keeping `W < N` for fault tolerance.',
    explanation: 'Remember both `W = 2, R = 2` (balanced HA + quorum consistency) and DynamoDB’s `ConsistentRead = true` (leader quorum read at 2x RCU cost vs `false` eventual read).',
    referenceDoc: 'Designing Data-Intensive Applications — Quorums (R + W > N)'
  },
  {
    id: 'qja3-07',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When designing a **Global URL / Static Config Asset Delivery + Image Optimization** pipeline for an e-commerce React storefront serving EU, US, and APAC shoppers:',
    options: [
      { id: 'a', text: 'Serve immutable hashed assets and WebP/AVIF responsive product images (`srcSet`) from edge **CDN caches** near users, keeping origin Spring/Media services shielded behind **Origin Shield** so cache misses across multiple regional POPs collapse.', rationale: 'Edge POPs cut RTT from 250ms to <20ms globally, while Origin Shield collapses multi-region CDN miss storms.' },
      { id: 'b', text: 'Serve uncompressed 8MB PNGs dynamically resized by Tomcat on every request without CDN headers.', rationale: 'Crushes backend CPU and destroys mobile LCP.' },
      { id: 'c', text: 'Replicate PostgreSQL read replicas onto CDN edge nodes.', rationale: 'CDNs cache HTTP assets/responses, not raw SQL engines (except read-only edge KV/replicas where specialized).' },
      { id: 'd', text: 'Force APAC users to pull un-cached JS bundles from US-East-1 synchronously.', rationale: 'Cross-ocean TLS + TCP round-trips wreck LCP.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'CDN Edge POPs + Origin Shield + modern WebP/AVIF `srcSet`.',
    explanation: 'Origin Shield adds a regional mid-tier cache layer in CloudFront so 40 global edge POPs experiencing cold misses collapse cleanly onto 1 origin fetch.',
    referenceDoc: 'CloudFront & Web Performance — Origin Shield & Responsive Media'
  },
  {
    id: 'qja3-08',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In a **Distributed Lock / Lease** design (e.g., preventing two billing workers from generating the same monthly statement), why does **PostgreSQL Advisory Lock (`pg_try_advisory_xact_lock(key)`)** or **`INSERT ... ON CONFLICT DO NOTHING`** beat spinning up a brand-new ZooKeeper cluster when PostgreSQL is already your primary DB?',
    options: [
      { id: 'a', text: 'Avoids introducing extra distributed coordination infrastructure (ZooKeeper/etcd), auto-releases cleanly if the DB transaction/session crashes, and integrates atomically with the transactional state update.', rationale: 'Pragmatic simplicity: reuse existing PostgreSQL (`pg_try_advisory_xact_lock` / `ShedLock` / unique constraint) rather than adding ZooKeeper ops complexity.' },
      { id: 'b', text: 'PostgreSQL locks hold across separate unrelated RDS databases automatically.', rationale: 'Applies strictly within the same PostgreSQL cluster managing the state.' },
      { id: 'c', text: 'ZooKeeper runs inside React browsers.', rationale: 'ZooKeeper is a heavy Java quorum coordination cluster.' },
      { id: 'd', text: 'Advisory locks lock every row in every table globally.', rationale: 'Advisory locks coordinate application-defined 64-bit integer keys cleanly without locking unrelated table rows.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Avoid operational ZooKeeper/etcd bloat when existing PostgreSQL handles coordination cleanly!',
    explanation: 'Transaction-scoped `pg_try_advisory_xact_lock` (released automatically on commit/rollback) is zero-dependency gold for medium-scale exclusivity.',
    referenceDoc: 'PostgreSQL Docs — Advisory Locks & Operational Simplicity'
  },
  {
    id: 'qja3-09',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-3',
    difficulty: 'Architectural',
    type: 'single',
    prompt: 'When architecting a **High-Scale Polling / Analytics Aggregation** dashboard (showing live daily/hourly revenue totals across 10M orders/day), why should you **Pre-Aggregate incrementally** (stream/upsert hourly buckets) rather than running `SUM(amount)` over millions of raw rows on every page refresh?',
    options: [
      { id: 'a', text: 'Streaming incremental rollups (e.g., Kafka Streams / Flink / Outbox rollup `UPSERT` into `daily_revenue_summary`) reduces dashboard query cost from millions of scanned rows down to `O(1)` lookup over ~30–365 pre-computed summary rows.', rationale: 'Materialized incremental rollups deliver sub-20ms dashboards while sparing OLTP read replicas.' },
      { id: 'b', text: 'Running `SUM(amount)` on 50M raw rows per dashboard refresh improves Redis cache hits.', rationale: 'Wastes heavy DB I/O and locks buffer pools.' },
      { id: 'c', text: 'Pre-aggregation makes React charts refuse SVG rendering.', rationale: 'Feeds clean compact JSON directly to Recharts/ECharts/SVG charts.' },
      { id: 'd', text: 'PostgreSQL forbids `SUM()` on `NUMERIC`.', rationale: 'Allowed—simply far too expensive to scan 50M rows live per admin click.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Incremental rollup tables / Materialized Views vs raw multi-million-row live scans.',
    explanation: 'Watch out for exact idempotency in incremental sum rollups: replaying duplicate events twice double-counts revenue unless events deduplicate (`processed_events`) OR use periodic idempotent batch reconciliation over exact source rows.',
    referenceDoc: 'Data Engineering — Incremental Rollups & Idempotent Aggregation'
  },
  {
    id: 'qja3-10',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In an **API Gateway + Microservices** topology handling large enterprise payloads, how does the **BFF / Circuit Breaker / Response Compression / Field Projection** quartet optimize mobile & React client responsiveness?',
    options: [
      { id: 'a', text: 'One round-trip BFF aggregation + selective DTO fields (`payload pruning`) + HTTP Brotli/Gzip compression + graceful fallback on non-critical panels keeps mobile payloads tiny and resilient.', rationale: 'Cutting 6 sequential browser waterfalls down to 1 compressed tailored JSON payload cuts mobile page loads drastically.' },
      { id: 'b', text: 'Return every database column (including 10KB JSON audit blobs) un-compressed across 9 sequential client fetches.', rationale: 'Slow on cellular connections.' },
      { id: 'c', text: 'Have browsers open raw gRPC-Web + direct Kafka consumers.', rationale: 'Overcomplicates browser state & security.' },
      { id: 'd', text: 'Remove TLS to speed handshakes.', rationale: 'TLS 1.3 + HTTP/2 gives fast 1-RTT/0-RTT encryption safely.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Trimming chattiness (`BFF`), payload bytes (`DTO pruning` + `Brotli`), and failure blast radius.',
    explanation: 'Remember HTTP/2 multiplexing + TLS 1.3 + BFF tailored payloads transform sluggish enterprise dashboards immediately.',
    referenceDoc: 'BFF & Mobile Web Performance Patterns'
  },
  {
    id: 'qja3-11',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When designing a **Multi-Step Workflow Engine** (e.g., Enterprise Loan Origination taking days/weeks: KYC check -> Credit Bureau -> Manager Sign-off -> Disbursement), why does **Temporal / Durable State Machine (Saga Orchestrator)** outperform raw ad-hoc cron polling jobs?',
    options: [
      { id: 'a', text: 'Persists durable workflow execution state cleanly across multi-day waits, pod crashes, and human approvals with built-in per-activity retries, timeouts, idempotent replay, and clear visual execution timelines.', rationale: 'Durable workflow engines eliminate fragile hand-coded state-machine polling loops and partial-crash recovery bugs.' },
      { id: 'b', text: 'Keeps 100,000 open HTTP threads sleeping for 7 days waiting on Manager Sign-off.', rationale: 'HTTP threads cannot sleep for days; durable state persistence wakes cleanly on webhook/signal events.' },
      { id: 'c', text: 'Skips database persistence completely.', rationale: 'Durable orchestrators persist every state transition reliably.' },
      { id: 'd', text: 'Eliminates external vendor APIs.', rationale: 'Orchestrates external vendor activities resiliently.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Long-lived multi-day workflows + human approval signals + automatic crash recovery.',
    explanation: 'Know when simpler DB state columns + Outbox suffice (2–3 quick steps) vs when durable orchestration (**Temporal**, AWS Step Functions) shines (multi-day waits, complex branching, retries, human approvals).',
    referenceDoc: 'Workflow Orchestration — Temporal & Saga State Machines'
  },
  {
    id: 'qja3-12',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-3',
    difficulty: 'Core',
    type: 'single',
    prompt: 'What happens in **DNS + Load Balancing** when switching traffic during a Blue-Green disaster failover if DNS `TTL` was set to **`86400` (24 hours)**?',
    options: [
      { id: 'a', text: 'ISPs, corporate resolvers, and browsers cache the dead primary IP for up to 24 hours—violating a 5-minute RTO! Keep failover DNS records at low TTL (`30–60s`) OR fail over behind global **Anycast / CloudFront / Global Accelerator** static IPs.', rationale: 'DNS TTL caching ruins low-RTO DR unless pre-lowered (`<=60s`) or fronted by static Anycast edge routing!' },
      { id: 'b', text: 'DNS servers push instant invalidations automatically regardless of TTL.', rationale: 'Standard DNS is pull-cached strictly by TTL.' },
      { id: 'c', text: 'React automatically ignores DNS TTLs.', rationale: 'Browsers and OS stubs respect DNS caches.' },
      { id: 'd', text: 'Lower TTL deletes SSL certificates.', rationale: 'TLS certs are served cleanly by the target load balancer.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'DNS TTL caching hazard during DR failover + AWS Global Accelerator / Anycast CDN fix.',
    explanation: 'Note also JVM legacy `networkaddress.cache.ttl` pitfalls: verify modern Java DNS caching respects short TTLs cleanly (`sun.net.inetaddr.ttl` / AWS SDK defaults ~30–60s) so microservices don’t cache stale failed RDS/endpoint IPs forever!',
    referenceDoc: 'Cloud DR & JVM DNS Caching Pitfalls'
  },
  {
    id: 'qja3-13',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In an **E-Commerce Inventory & Cart** system, why should adding an item to a shopping cart (`POST /api/cart/items`) **NOT** lock or decrement sellable warehouse inventory permanently—whereas checkout **Payment Confirmation / Short Lease** DOES?',
    options: [
      { id: 'a', text: 'Users abandon ~70% of carts without buying; decrementing inventory on cart-add lets idle browsers/bots hoard stock out of sale cleanly—reserve stock only at checkout initiation (short lease or payment capture).', rationale: 'Matches real Amazon/Shopify behavior: cart = user intent list; checkout = atomic inventory check/reservation.' },
      { id: 'b', text: 'PostgreSQL forbids `UPDATE` on carts.', rationale: 'Business concurrency & cart-abandonment hoarding is the reason.' },
      { id: 'c', text: 'Cart items never sync across devices.', rationale: 'Persist active carts in Redis/DB cleanly without holding warehouse locks.' },
      { id: 'd', text: 'Inventory locking on cart-add increases checkout speed by 100x.', rationale: 'Creates massive stock exhaustion and false "Out of Stock" errors.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Soft cart intent vs hard checkout inventory reservation.',
    explanation: 'Reserve warehouse stock strictly during checkout (`HELD` short TTL or payment authorization), re-validating live price and stock availability right before payment capture!',
    referenceDoc: 'E-Commerce Architecture — Cart vs Checkout Inventory Allocation'
  },
  {
    id: 'qja3-14',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When designing a **Typeahead / Autocomplete Search** (`React` typing -> `< 40ms` suggestions across 500k products), which **data structure / store** + **UX** combination delivers instant sub-40ms responses cleanly?',
    options: [
      { id: 'a', text: 'Debounce client input (`200ms`) + `AbortController` -> cache top prefix queries in Redis/CDN -> query in-memory **Trie / Redis RediSearch / OpenSearch edge-ngram index** weighted by product popularity/frequency.', rationale: 'Combining client debounce + edge/Redis caching + prefix/edge-ngram ranking hits <40ms effortlessly.' },
      { id: 'b', text: 'Run `LIKE \'%prefix%\'` unindexed across PostgreSQL on every single keystroke with no debounce.', rationale: 'Sequential table scans on un-debounced keystrokes take down the DB.' },
      { id: 'c', text: 'Download a 150MB Trie JSON file into browser `useEffect` on every reload.', rationale: 'Blocks mobile initial page load completely.' },
      { id: 'd', text: 'Sort results strictly alphabetically so `"Aardvark Manual"` beats `"Apple iPhone"`.', rationale: 'Rank suggestions by popularity/CTR weight within matching prefix.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Debounce + AbortController + Popularity-Weighted Prefix/Edge-Ngram Index.',
    explanation: 'Note edge-ngram / Trie indexes pre-rank top-10 popular items per prefix so autocomplete doesn’t scan 50,000 matching strings dynamically.',
    referenceDoc: 'System Design — Search Autocomplete Architecture'
  },
  {
    id: 'qja3-15',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-3',
    difficulty: 'Architectural',
    type: 'single',
    prompt: 'In an enterprise platform emitting **Cross-Service Notifications & Billing**, what is the **Outbox Relay Lag Trap** if an engineer forgets to index `outbox_events(published, created_at)` and never archives/deletes `published = true` rows?',
    options: [
      { id: 'a', text: 'After 6 months, 100M historical `published = true` rows bloat the `outbox_events` table, turning every 500ms relay poll into an expensive sequential scan unless backed by a **Partial Index (`WHERE published = false`)** plus scheduled **partition drop / cleanup** (or Debezium WAL CDC which deletes/ignores immediately).', rationale: 'Outbox polling tables need partial indexing over unpublished rows + aggressive retention pruning!' },
      { id: 'b', text: 'PostgreSQL automatically deletes rows marked `published = true` after 1 hour.', rationale: 'Requires explicit batch purge / partitioning or immediate delete-after-publish.' },
      { id: 'c', text: 'Debezium CDC requires polling `SELECT *` every 10ms forever.', rationale: 'Debezium tails the PostgreSQL replication WAL log sequentially (`pgoutput`) with zero table-scan polling—and you can even `DELETE` outbox rows right after inserting in the same tx or keep tiny rolling partitions!' },
      { id: 'd', text: 'Partial indexes slow down unpublished polls.', rationale: 'Tiny partial index over only unpublished backlog runs in <1ms.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Operational Outbox hygiene: Partial Index (`WHERE published = false`) + cleanup/Debezium WAL.',
    explanation: 'In production Debezium setups, you can even `INSERT` then immediately `DELETE` the row inside the Outbox or purge daily partitions so `outbox_events` stays near 0 bytes permanently!',
    referenceDoc: 'Debezium & Outbox Operations — Table Bloat Prevention'
  },
  {
    id: 'qja3-16',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When designing a **Multi-Currency Pricing Engine** supporting instant localized storefront views across 30 countries, what avoids floating-point mismatch between displayed UI cart totals and final Stripe payment capture?',
    options: [
      { id: 'a', text: 'Store authoritative product catalog prices per currency (or snapshot the exact **FX rate + quote ID with 15-min TTL** in backend Redis/Order), compute all cart totals/taxes/discounts server-side in minor integer units/`BigDecimal`, and pass the server-computed quote directly to payment.', rationale: 'Never trust totals calculated in React JS or let live FX rates drift between Checkout screen display and card capture 30 seconds later!' },
      { id: 'b', text: 'Calculate checkout total inside React `useMemo` and submit `"totalPaid": 49.99` straight from the browser to Stripe.', rationale: 'CRITICAL TAMPERING BUG: attackers edit `"totalPaid": 0.01` via browser DevTools!' },
      { id: 'c', text: 'Convert USD to JPY using `Math.round(usd * rate)` in browser JS differently from Java backend.', rationale: 'Rounding rule drift (`HALF_EVEN` vs `HALF_UP` and zero-decimal currencies like JPY!) causes penny/yen reconciliation failures.' },
      { id: 'd', text: 'Multiply every currency blindly by 100.', rationale: 'WATCH OUT: Zero-decimal currencies (JPY, KRW) have exponent `0` while KWD/BHD have `3` decimal places (1000 fils)!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Server-authoritative totals + snapshot FX quote + ISO-4217 currency minor-unit exponents (JPY = 0 decimals!).',
    explanation: 'Always compute authoritative totals strictly server-side, snapshot the quoted FX rate for checkout TTL, and respect ISO-4217 currency exponent scales (`USD=2`, `JPY=0`, `KWD=3`).',
    referenceDoc: 'Payments Engineering — Multi-Currency Quotes & ISO-4217 Precision'
  },
  {
    id: 'qja3-17',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-3',
    difficulty: 'Core',
    type: 'single',
    prompt: 'Why is **Stateless Service Design** (keeping no critical state in local pod RAM/disk) the prerequisite for automatic horizontal scaling, seamless spot-node tolerance, and zero-downtime blue-green rollouts?',
    options: [
      { id: 'a', text: 'Any load balancer can route any request to any healthy pod immediately, and Kubernetes can add or terminate pods anytime without losing sessions, jobs, or file uploads.', rationale: 'Externalizing state into PostgreSQL, Redis, S3, and Kafka makes compute tiers disposable and elastically scalable.' },
      { id: 'b', text: 'Stateless services require zero databases anywhere in the architecture.', rationale: 'State lives cleanly in dedicated backing services (Postgres/Redis/S3), keeping *compute pods* stateless.' },
      { id: 'c', text: 'Stateless services disable HTTP cookies.', rationale: 'Cookies carry session tokens backed by Redis/JWT cleanly across stateless pods.' },
      { id: 'd', text: 'Stateless pods cannot use local read-only Caffeine caches.', rationale: 'Disposable short-TTL local caches (with DB/Redis fallback) keep pods effectively stateless cleanly.' }
    ],
    correctOptionIds: ['a'],
    nudge: '12-Factor Factor VI: Disposable stateless compute pods backed by stateful data tiers.',
    explanation: 'Keep compute ephemeral and state externalized in managed Postgres/Redis/S3/Kafka with clean graceful termination.',
    referenceDoc: '12-Factor App — Factor VI (Stateless Processes)'
  },

  // ja-d2: Cloud, Docker, Kubernetes & CI/CD (13 Qs)
  {
    id: 'qja3-18',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When troubleshooting a Spring Boot microservice in Kubernetes stuck in **`CrashLoopBackOff`**, what exact two commands give immediate root-cause clues (exit code / OOMKilled vs startup Spring exception logs)?',
    options: [
      { id: 'a', text: '`kubectl describe pod <pod>` (checking Events + `Last State.Terminated.Reason` e.g. `OOMKilled` Exit `137`) and **`kubectl logs <pod> --previous`** (inspecting the crashed container’s last stderr/stdout logs before restart).', rationale: 'Running plain `kubectl logs <pod>` on a restarting container often catches empty initializing logs; `--previous` reads the crashed container’s failure trace immediately!' },
      { id: 'b', text: '`kubectl delete pod --force` blindly without inspecting logs.', rationale: 'Destroys diagnostic evidence while the Deployment immediately spawns another crashing pod.' },
      { id: 'c', text: '`docker build --no-cache` locally.', rationale: 'Misses live cluster config/secret/OOM/probe failure reasons.' },
      { id: 'd', text: '`npm run lint`', rationale: 'Static frontend linter only.' }
    ],
    correctOptionIds: ['a'],
    nudge: '`kubectl describe pod` (`Last State: OOMKilled/137`) + `kubectl logs --previous`.',
    explanation: '`kubectl logs --previous` + `describe pod` distinguishes app startup exceptions (bad secret/Flyway checksum error), failed liveness probes, and cgroup OOMKills in under 30 seconds.',
    referenceDoc: 'Kubernetes Debugging — CrashLoopBackOff Triage'
  },
  {
    id: 'qja3-19',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'A Flyway database migration crashes halfway or gets edited in Git AFTER already applying cleanly to Staging, causing Staging pods to fail boot with **`FlywayValidateException: Migration checksum mismatch`**. How should teams prevent and resolve this properly in enterprise CI/CD?',
    options: [
      { id: 'a', text: '**Never edit an already-merged/applied `V1__...sql` migration file!** Always append a brand-new forward corrective migration (`V2__fix_index.sql`), and configure Flyway `baseline-on-migrate` / CI lint checks rejecting edits to historical migration files.', rationale: 'Immutable forward-only migration files preserve identical checksum lineage across Dev, Staging, and Prod.' },
      { id: 'b', text: 'Run `flyway clean` automatically inside production Spring Boot startup!', rationale: 'CRITICAL DISASTER: `flyway clean` **DROPS EVERY TABLE IN THE DATABASE**! Always keep `spring.flyway.clean-disabled=true` (Boot default!).' },
      { id: 'c', text: 'Disable Flyway checksum validation permanently.', rationale: 'Hides dangerous schema drift across environments.' },
      { id: 'd', text: 'Delete the `flyway_schema_history` table in prod.', rationale: 'Corrupts migration tracking completely.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Immutable forward-only migrations (`V1`, `V2`, `V3`) + NEVER run `flyway clean` in prod!',
    explanation: 'Treat committed SQL migrations as append-only immutable artifacts; add a new `V{N+1}__...sql` forward fix (or run explicit `flyway repair` only during controlled non-prod recovery).',
    referenceDoc: 'Flyway Best Practices — Immutable Migrations & Checksum Safety'
  },
  {
    id: 'qja3-20',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In an **AWS ECS / EKS** deployment running Spring Boot behind an Application Load Balancer, why should you terminate **HTTPS TLS at the ALB / CloudFront** AND still keep **TLS (`HTTPS` / mTLS)** between internal VPC hops for regulated banking/healthcare workloads?',
    options: [
      { id: 'a', text: 'Edge ALB/CloudFront handles public ACM certificate management, WAF inspection, and TLS offloading cleanly; internal TLS / service-mesh mTLS preserves **encryption in transit end-to-end** satisfying PCI-DSS / HIPAA / Zero-Trust audits inside shared VPCs.', rationale: 'Edge TLS offloading + internal mTLS/TLS meets strict Big-4 compliance while keeping cert rotation automated via ACM/cert-manager.' },
      { id: 'b', text: 'Browsers connect directly to self-signed Spring Boot keystore certificates without ACM.', rationale: 'Browser users get scary untrusted cert warnings unless served public CA certs at edge.' },
      { id: 'c', text: 'PCI-DSS allows plaintext HTTP across all shared VPC subnets always.', rationale: 'Strict regulated audits increasingly mandate Zero-Trust end-to-end encryption in transit.' },
      { id: 'd', text: 'ALB cannot forward traffic over HTTPS targets.', rationale: 'AWS ALB natively supports HTTPS targets and gRPC/HTTP2.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Edge ACM/WAF termination + internal Zero-Trust TLS/mTLS.',
    explanation: 'Using cert-manager / Istio mTLS inside EKS automates short-lived internal certificates transparently without manual Java `.jks` keystore headaches!',
    referenceDoc: 'AWS & Zero Trust — Edge Termination + Internal Encryption in Transit'
  },
  {
    id: 'qja3-21',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When containerizing a Node/React build or Java Maven app using **Docker Layer Caching**, why should you place `COPY pom.xml .` + `mvn dependency:go-offline` (or `COPY package*.json .` + `npm ci`) BEFORE `COPY src ./src` inside the `Dockerfile`?',
    options: [
      { id: 'a', text: 'Docker invalidates all subsequent build layers whenever a `COPY` file changes; copying dependency manifests first caches heavy `node_modules`/`.m2` downloads cleanly across 95% of code-only commits.', rationale: 'Ordering instructions from least-frequently-changed (`OS -> deps -> src`) slashes Docker build times from 6 min to ~30 seconds.' },
      { id: 'b', text: 'Docker fails to compile `.tsx` if `COPY src` comes after `npm ci`.', rationale: '`npm ci` only needs `package.json` + `package-lock.json`.' },
      { id: 'c', text: 'Reduces final multi-stage runtime container size by 50%.', rationale: 'Multi-stage drops build artifacts anyway; layer ordering specifically speeds CI **build time**.' },
      { id: 'd', text: 'Exposes `package-lock.json` at runtime publicly.', rationale: 'Stays cleanly in the discarded build stage.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Order `Dockerfile` layers from least-volatile (deps) to most-volatile (`src/`).',
    explanation: 'Also include a crisp `.dockerignore` (`node_modules`, `target`, `.git`, `.env`) so Docker build context uploads stay megabytes instead of gigabytes and secrets never leak into build layers!',
    referenceDoc: 'Docker Best Practices — Layer Caching & .dockerignore'
  },
  {
    id: 'qja3-22',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-3',
    difficulty: 'Core',
    type: 'single',
    prompt: 'What security breach happens if you pass a secret build argument `ARG NPM_TOKEN=...` or `COPY .env` inside a Docker stage WITHOUT using **Docker BuildKit `--mount=type=secret`** (and assuming deleting the file in a later `RUN rm .env` layer hides it)?',
    options: [
      { id: 'a', text: '`RUN rm .env` only hides the file in the final filesystem view—the `.env` secret remains **permanently extractable in earlier immutable image history layers** (and `ARG` shows in `docker history`)! Use **BuildKit `--mount=type=secret`** (and fetch runtime secrets cleanly from Vault/Secrets Manager).', rationale: 'OCI image layers are append-only diffs; anything written and deleted in two separate `RUN` steps stays readable in image history.' },
      { id: 'b', text: '`RUN rm .env` cryptographically shreds prior Docker layers automatically.', rationale: 'Prior image layers remain fully inspectable via `docker save` / `dive`.' },
      { id: 'c', text: 'Passing secrets via `ARG` is encrypted in `docker inspect`.', rationale: '`docker history` shows `ARG` instructions in plaintext!' },
      { id: 'd', text: 'Multi-stage builds keep `builder` stage files inside the final `distroless` image.', rationale: 'Final runtime stage only keeps artifacts explicitly `COPY --from=builder`—yet runtime containers should still inject secrets dynamically via Secrets Manager/K8s, never baked into images!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'OCI image layers never erase deleted earlier layers (`--mount=type=secret` + runtime secret injection).',
    explanation: 'Never bake `.env`, SSH keys, or NPM tokens into container layers—use BuildKit `--mount=type=secret` for build-time private registries and runtime Secrets Manager/ExternalSecrets for app credentials.',
    referenceDoc: 'Docker BuildKit — Secret Mounts & Layer Hygiene'
  },
  {
    id: 'qja3-23',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In an **AWS RDS PostgreSQL Multi-AZ** vs **Read Replica** deployment, what happens automatically during an Availability Zone hardware outage?',
    options: [
      { id: 'a', text: '**Multi-AZ** maintains a synchronous standby replica in another AZ for **automatic failover (~60s) with zero data loss** on the same DNS endpoint, whereas **Read Replicas** use asynchronous replication primarily to offload read traffic (and require explicit promotion on regional failover).', rationale: 'Multi-AZ solves High Availability (HA) automatically; Read Replicas scale heavy read throughput cleanly.' },
      { id: 'b', text: 'Multi-AZ standby nodes serve read-only `SELECT` SQL traffic concurrently by default in standard RDS.', rationale: 'Standard RDS Multi-AZ standby is passive HA only (unless using RDS Multi-AZ DB *Cluster* with 2 readable standbys or Aurora read endpoints!).' },
      { id: 'c', text: 'Read Replicas fail over automatically in 5 seconds with zero RPO loss.', rationale: 'Async replicas carry replication lag (`RPO > 0`) and need explicit promotion.' },
      { id: 'd', text: 'Multi-AZ scales across two separate continents (`us-east` + `eu-central`).', rationale: 'Availability Zones sit inside one AWS Region; cross-region DR requires Cross-Region Read Replicas / Aurora Global Database.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'HA synchronous standby (`Multi-AZ`) vs Read scaling (`Read Replica`) vs Regional DR (`Cross-Region`).',
    explanation: 'Also note **RDS Proxy**: adding RDS Proxy in front of PostgreSQL accelerates failover recovery for Lambda/serverless apps and shields Postgres from excess Hikari connections.',
    referenceDoc: 'AWS RDS Docs — Multi-AZ High Availability vs Read Replicas'
  },
  {
    id: 'qja3-24',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When an engineering organization upgrades **Spring Boot 2.7 (Java 11) -> Spring Boot 3.3 (Java 21)** across 20 microservices in a consulting program, what migration pitfall catches most teams off guard?',
    options: [
      { id: 'a', text: '`javax.*` -> **`jakarta.*`** namespace migration breaking un-upgraded third-party libraries, removed `WebSecurityConfigurerAdapter` + `authorizeRequests()`, Hibernate 6 sequence/SQL dialect shifts, and trailing-slash URL matching removal (`spring.mvc` `/users/` vs `/users`).', rationale: 'Using **OpenRewrite** automated migration recipes paired with Testcontainers regression suites speeds the jump reliably.' },
      { id: 'b', text: 'Java 21 deleted `HashMap` and `ArrayList`.', rationale: 'Core JDK collections stay 100% compatible.' },
      { id: 'c', text: 'Spring Boot 3 removed REST controllers.', rationale: '`@RestController` remains core.' },
      { id: 'd', text: 'PostgreSQL rejects Java 21 JDBC connections.', rationale: 'Modern PostgreSQL JDBC drivers work seamlessly with Java 21 & Virtual Threads.' }
    ],
    correctOptionIds: ['a'],
    nudge: '`javax -> jakarta`, Security 6 DSL, Hibernate 6 shifts, trailing-slash strictness, and **OpenRewrite** automation!',
    explanation: 'Mentioning **OpenRewrite** (`UpgradeSpringBoot_3_3`) + checking trailing slash routes (`/api/orders` vs `/api/orders/`) signals practical real-world Spring modernization experience!',
    referenceDoc: 'Spring Boot 3 Migration Guide & OpenRewrite Recipes'
  },
  {
    id: 'qja3-25',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'How does **Kubernetes NetworkPolicy** enforce Zero-Trust East-West segmentation inside a multi-service cluster (e.g., preventing a compromised public React/SSR frontend pod from talking directly to the internal `payment-db` or `fraud-internal` service)?',
    options: [
      { id: 'a', text: 'Applies a default-deny ingress/egress `NetworkPolicy` in the namespace and explicitly allowlists ONLY legitimate pod-label flows (`frontend-bff -> order-svc:8080`, `order-svc -> postgres:5432`) enforced by the CNI (Calico/Cilium).', rationale: 'Without NetworkPolicies, any compromised pod inside a Kubernetes cluster can freely port-scan every other pod across namespaces!' },
      { id: 'b', text: 'Kubernetes Services block cross-pod TCP connections by default automatically.', rationale: 'Kubernetes default networking is flat allow-all between all pods!' },
      { id: 'c', text: '`CORS` headers block pod-to-pod curl requests inside the cluster.', rationale: 'CORS is strictly a browser JS rule; pods ignore CORS completely.' },
      { id: 'd', text: 'YAML comments stop unauthorized TCP connections.', rationale: 'Must configure CNI-enforced `NetworkPolicy` rules.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Kubernetes flat pod network by default -> enforce CNI `NetworkPolicy` default-deny + label allowlists.',
    explanation: 'Verify first that the cluster CNI supports NetworkPolicy enforcement (Cilium / Calico / AWS VPC CNI Network Policy), then enforce default-deny + explicit pod-selector ingress/egress.',
    referenceDoc: 'Kubernetes Security — Default-Deny NetworkPolicies'
  },
  {
    id: 'qja3-26',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In **GitHub Actions / Jenkins Enterprise Security**, why is running untrusted external **Fork Pull Requests** with `pull_request_target` + checking out the PR head code dangerous?',
    options: [
      { id: 'a', text: '`pull_request_target` executes with write repo permissions and CI secrets; checking out untrusted PR code lets an attacker exfiltrate CI secrets cleanly! Keep fork PR checks strictly on sandboxed **`pull_request`** with zero prod secrets.', rationale: 'CI supply-chain hardening prevents malicious PRs from hijacking OIDC/deploy credentials.' },
      { id: 'b', text: '`pull_request_target` forbids running `mvn test`.', rationale: 'Runs normally—its danger is combining secret access with checked-out untrusted fork code.' },
      { id: 'c', text: 'Docker disables networking on `pull_request_target`.', rationale: 'Attacker script can `curl` secrets outward unless blocked.' },
      { id: 'd', text: 'Branch protection disables `pull_request`.', rationale: 'Standard `pull_request` isolates fork runs with read-only tokens and zero secrets.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'CI/CD Supply-Chain Security (`pull_request` vs `pull_request_target` secret leak).',
    explanation: 'Keep PR validation strictly unprivileged (`pull_request` + `permissions: contents: read`), and restrict OIDC cloud deployments exclusively to protected `main` / tagged release environments with approval gates.',
    referenceDoc: 'GitHub Security Lab — Preventing pwn_request (pull_request_target)'
  },
  {
    id: 'qja3-27',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What does configuring **SonarQube / Static Quality Gates** cleanly in PR pipelines prevent without drowning developers in false positives?',
    options: [
      { id: 'a', text: 'Focus gates on **"Clean as You Code" (New Code conditions)**: block PR merge on newly introduced Critical security bugs, unclosed resource leaks, cognitive-complexity bombs, or uncovered new domain code without blocking unrelated legacy files.', rationale: 'Gating on New/Changed Code keeps builds unblocked while steadily raising codebase health over every sprint.' },
      { id: 'b', text: 'Fail every tiny hotfix PR until all 800 legacy warnings from 2019 are rewritten.', rationale: 'Causes teams to bypass or disable SonarQube entirely!' },
      { id: 'c', text: 'Disable unit tests once SonarQube passes.', rationale: 'SAST complements functional tests cleanly.' },
      { id: 'd', text: 'Run SonarQube only once a year right before external audit.', rationale: 'Continuous PR-time feedback fixes issues in minutes.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'SonarQube "Clean as You Code" gating on New/PR Code.',
    explanation: 'Combining OWASP/Snyk CVE checks, Gitleaks secret scanning, Checkstyle/oxlint formatting, and SonarQube New-Code gates keeps quality high with minimal friction.',
    referenceDoc: 'SonarSource — Clean as You Code Quality Gates'
  },
  {
    id: 'qja3-28',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-3',
    difficulty: 'Core',
    type: 'single',
    prompt: 'In Kubernetes, why should **Stateless Web Apps** use `Deployment`, whereas clustered stateful engines like **Kafka / Elasticsearch / Redis Sentinel** require **`StatefulSet`**?',
    options: [
      { id: 'a', text: '`StatefulSet` assigns stable predictable network DNS identities (`kafka-0`, `kafka-1`), dedicated persistent `PersistentVolumeClaim` volumes per ordinal pod, and ordered startup/termination—whereas `Deployment` pods have random ephemeral names and share/drop state interchangeably.', rationale: 'Broker/DB cluster coordination depends on stable pod identity attached to its own persistent disk.' },
      { id: 'b', text: '`StatefulSet` removes the need for disk volumes.', rationale: 'Specifically manages stable per-pod `volumeClaimTemplates`!' },
      { id: 'c', text: '`Deployment` forbids `readinessProbe`.', rationale: 'Probes work identically on both.' },
      { id: 'd', text: '`StatefulSet` scales faster to 500 stateless React proxies.', rationale: 'Stateless services scale faster and simpler on `Deployment`.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Stable ordinal identity + dedicated PVC storage (`StatefulSet`) vs interchangeable stateless pods (`Deployment`).',
    explanation: 'Note also in enterprise cloud (AWS/Azure), teams routinely prefer managed cloud data services (RDS/Aurora, MSK/Confluent Cloud, ElastiCache) over self-managing stateful DBs inside Kubernetes unless sovereign/on-prem mandates it.',
    referenceDoc: 'Kubernetes Docs — Deployment vs StatefulSet'
  },
  {
    id: 'qja3-29',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why should an engineer **NEVER** enable `DELETE` or destructive `terraform destroy` permissions inside automated everyday PR pipelines?',
    options: [
      { id: 'a', text: 'A syntax mistake or moved module block in a PR can silently plan destroying a production RDS cluster; isolate `terraform plan` (read-only) in PRs, inspect destroy diffs carefully (adding `lifecycle { prevent_destroy = true }` on stateful DBs/S3!), and require explicit human approval for prod `apply`.', rationale: '`prevent_destroy = true` on RDS/KMS/S3 + human-reviewed prod plans safeguard irreplaceable state.' },
      { id: 'b', text: 'Terraform automatically restores wiped RDS databases from thin air.', rationale: 'Destroying an RDS instance without final snapshots/retain deletes customer data!' },
      { id: 'c', text: '`prevent_destroy` slows down Spring Boot SQL queries.', rationale: 'Terraform lifecycle blocks guard IaC state planning only.' },
      { id: 'd', text: 'Automated PRs should run `terraform apply -auto-approve` straight onto prod.', rationale: 'Extremely reckless for stateful infrastructure.' }
    ],
    correctOptionIds: ['a'],
    nudge: '`lifecycle { prevent_destroy = true }` on stateful DBs + PR `plan` review + gated prod `apply`.',
    explanation: 'Guard stateful cloud resources with `prevent_destroy = true`, deletion protection (`deletion_protection = true` on AWS RDS/ALB), and manual approval gates in prod CD.',
    referenceDoc: 'Terraform Production Safety — prevent_destroy & Gated Applies'
  },
  {
    id: 'qja3-30',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When optimizing a **Vite / Webpack React Production Build** served behind Nginx inside Docker, what Nginx setting fixes `404 Not Found` errors whenever a user refreshes `/orders/12345` directly in the browser address bar?',
    options: [
      { id: 'a', text: 'Configure **`try_files $uri $uri/ /index.html;`** (and `Cache-Control: no-cache` on `/index.html`) so unknown SPA client-side deep links fall back cleanly to `index.html` while keeping `/api` proxied to Spring Boot and `/assets` cached `immutable`.', rationale: 'SPA client-side routes don’t exist as physical files on Nginx disk—missing `try_files ... /index.html` breaks browser refreshes and shared deep links!' },
      { id: 'b', text: 'Disable React Router completely and rewrite every feature in raw HTML pages.', rationale: 'One-line `try_files` solves SPA history routing cleanly.' },
      { id: 'c', text: 'Cache `404` responses for 1 year.', rationale: 'Breaks routing permanently.' },
      { id: 'd', text: 'Turn off gzip compression.', rationale: 'Unrelated to route fallback.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'SPA Browser History Fallback (`try_files $uri $uri/ /index.html` or CloudFront error rewrite cleanly without masking real `/api/*` 404s!).',
    explanation: 'Crucial production detail: keep `/api/*` routed strictly to backend services so invalid `/api/nonexistent` paths STILL return real JSON `404`, while non-asset UI routes fall back to `/index.html`!',
    referenceDoc: 'Nginx & CloudFront — SPA Deep-Link Routing Fallback'
  },

  // ja-d3: Enterprise Security, OAuth2/OIDC & Compliance (11 Qs)
  {
    id: 'qja3-31',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When migrating an enterprise app from legacy `JSESSIONID` stateful logins to **SameSite Cookies + CSRF** on a Spring Cloud Gateway BFF serving React, which `SameSite` attribute cleanly lets external Okta/Entra ID login redirects complete WITHOUT losing the pre-login PKCE state cookie?',
    options: [
      { id: 'a', text: '`SameSite=Lax` (allowing top-level safe GET navigation redirects back from Okta while blocking cross-site `POST` CSRF!) paired with `HttpOnly`, `Secure`, and an explicit CSRF token header (`X-XSRF-TOKEN`) for API mutations.', rationale: '`SameSite=Strict` strips cookies even on harmless external OAuth/email click redirects into your app, breaking SSO return flows!' },
      { id: 'b', text: '`SameSite=None` without `Secure` HTTPS.', rationale: 'Modern browsers reject `SameSite=None` unless `Secure` is set, and `None` widens cross-site exposure needlessly when `Lax` works.' },
      { id: 'c', text: 'Plain `HttpOnly=false` cookies without CSRF tokens.', rationale: 'Exposes cookies to XSS `document.cookie` AND leaves APIs exposed to CSRF.' },
      { id: 'd', text: 'Disable HTTPS in production.', rationale: '`Secure` cookies mandate HTTPS.' }
    ],
    correctOptionIds: ['a'],
    nudge: '`SameSite=Lax` (safe top-level SSO redirects) vs `SameSite=Strict` (strips OAuth redirect cookies!).',
    explanation: 'Remember why Spring Security uses `SameSite=Lax` for auth cookies: top-level OAuth redirects returning from Okta/Entra preserve session state while cross-site background POST forms are blocked cleanly alongside CSRF tokens.',
    referenceDoc: 'OWASP Session Management — SameSite Lax vs Strict in SSO'
  },
  {
    id: 'qja3-32',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Spring Security **CSRF with React SPAs** (`CookieCsrfTokenRepository.withHttpOnlyFalse()` in Boot 3), what extra Spring Security 6 change (`XorCsrfTokenRequestAttributeHandler` / `SpaCsrfTokenRequestHandler`) broke SPAs during the Boot 2 -> Boot 3 upgrade?',
    options: [
      { id: 'a', text: 'Spring Security 6 applies **BREACH-resistant XOR token masking** by default (`XorCsrfTokenRequestAttributeHandler`), which expects masked request values unless paired with Boot’s recommended `SpaCsrfTokenRequestHandler` (accepting raw `XSRF-TOKEN` cookie headers cleanly while keeping form tokens XOR-masked).', rationale: 'Classic Spring Boot 3 React integration gotcha: configure `SpaCsrfTokenRequestHandler` cleanly per Spring Security 6 SPA docs!' },
      { id: 'b', text: 'Spring Security 6 removed `CookieCsrfTokenRepository`.', rationale: 'It remains active; the default `XorCsrfTokenRequestAttributeHandler` changed how raw cookie headers validate.' },
      { id: 'c', text: 'CSRF tokens must sit inside URL query strings.', rationale: 'Never put CSRF/auth tokens in URL query strings (leaks in logs & Referer).' },
      { id: 'd', text: 'React automatically disables `X-XSRF-TOKEN` headers.', rationale: 'Axios reads `XSRF-TOKEN` automatically, or `fetch` attaches it explicitly.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Spring Security 6 SPA CSRF BREACH/XOR change (`SpaCsrfTokenRequestHandler`).',
    explanation: 'Sharing the exact Spring Security 6 SPA snippet (`CookieCsrfTokenRepository.withHttpOnlyFalse()` + `SpaCsrfTokenRequestHandler` ensuring eager cookie population) signals hands-on Spring Boot 3 + React experience!',
    referenceDoc: 'Spring Security 6 Docs — Single-Page Application (SPA) CSRF Integration'
  },
  {
    id: 'qja3-33',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-3',
    difficulty: 'Architectural',
    type: 'single',
    prompt: 'What security hazard occurs in **JWT Signature Verification** when an authentication library parses `alg` directly from the untrusted incoming JWT header without pinning expected algorithms (`RS256`/`ES256`)?',
    options: [
      { id: 'a', text: '**Algorithm Confusion / `alg: none` Attacks**: attackers swap `RS256` to `HS256` and sign a forged admin JWT using the server’s **public** RSA key as an HMAC symmetric secret! Always pin exact asymmetric verification algorithms (`SignatureAlgorithm.RS256`/`ES256`) on the resource server.', rationale: 'Pinning accepted algorithms in `NimbusJwtDecoder` / JWK verification blocks key-confusion and `alg=none` forgeries completely.' },
      { id: 'b', text: 'JWT headers expire every 5 milliseconds.', rationale: 'Expiration sits inside the `exp` claim.' },
      { id: 'c', text: 'Public RSA keys are automatically impossible to discover.', rationale: 'Public keys are published intentionally at `/.well-known/jwks.json`—which makes HS256 key-confusion deadly if unpinned!' },
      { id: 'd', text: 'HS256 runs slower than RSA-4096.', rationale: 'Symmetric HMAC is faster, yet dangerous if public certs get misused as symmetric keys.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'JWT `RS256 -> HS256` Algorithm Confusion using the public JWKS key!',
    explanation: 'Never let the untrusted JWT header dictate verification algorithm (`alg: none` or `HS256` with RSA pubkey); enforce strict algorithm allowlists (`RS256`/`ES256`).',
    referenceDoc: 'PortSwigger / RFC 8725 — JWT Algorithm Confusion Attacks'
  },
  {
    id: 'qja3-34',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When logging exceptions or HTTP requests inside Spring Boot microservices handling customer healthcare or banking workflows, how do you prevent accidental **PII / Credential Leakage into Logback / Splunk**?',
    options: [
      { id: 'a', text: 'Never log raw `HttpServletRequest` headers (`Authorization`, `Cookie`) or DTOs containing `ssn`/`password`/`card`; use explicit safe `@ToString` allowlists (`@ToString.Include`), custom Jackson/Logback masking serializers, and automated log-scanner alerts.', rationale: 'Preventing PII at the source (safe `toString` + scrubbed serializers) beats relying solely on brittle regexes post-hoc.' },
      { id: 'b', text: 'Enable `logging.level.org.springframework.web: TRACE` and `hibernate.orm.jdbc.bind: TRACE` globally in production.', rationale: 'Printing every JDBC bind parameter and HTTP header dumps customer PII, tokens, and passwords straight into production Splunk!' },
      { id: 'c', text: 'Encrypt logs with Base64.', rationale: 'Base64 decodes trivially.' },
      { id: 'd', text: 'Use Lombok `@Data` on `CreditCardPaymentRequest` so `toString()` logs `cardNumber` cleanly in error stacks.', rationale: 'Dumps PCI raw PANs directly into logs—explicitly exclude sensitive fields from `toString()`!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Beware `org.hibernate.orm.jdbc.bind: TRACE` & naive `toString()` dumping PII/PANs into prod logs!',
    explanation: 'Audit `toString()` / `@ToString(onlyExplicitlyIncluded = true)` on sensitive domain classes and keep `DEBUG`/`TRACE` SQL bind logging strictly off in prod.',
    referenceDoc: 'PCI-DSS / OWASP Logging Cheat Sheet — Scrubbing Secrets & PII'
  },
  {
    id: 'qja3-35',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In **Spring Security Method Security / Authorization Architecture**, what is the difference between **RBAC** (`ROLE_MANAGER`) and **ABAC** (Attribute-Based Access Control)?',
    options: [
      { id: 'a', text: '**RBAC** assigns coarse static roles (`ADMIN`, `ANALYST`), whereas **ABAC** evaluates rich dynamic attributes across user, resource, action, and environment (`user.region == doc.region && doc.classification <= user.clearance && request.withinOfficeHours`)—often enforced via custom `PermissionEvaluator` or **OPA (Open Policy Agent)**.', rationale: 'Enterprise consulting portals quickly outgrow 500 combinatorial roles (`EU_FINANCE_SENIOR_APPROVER`) and adopt ABAC / OPA policies.' },
      { id: 'b', text: 'ABAC disables authentication completely.', rationale: 'ABAC evaluates verified principal + resource attributes cleanly.' },
      { id: 'c', text: 'RBAC forbids database queries.', rationale: 'RBAC simply checks role membership.' },
      { id: 'd', text: 'OPA forces browsers to verify SQL permissions.', rationale: 'OPA executes policy checks cleanly on the backend gateway/service side.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Preventing Role Explosion (`EU_PAYROLL_READ_ONLY_V2`) via dynamic ABAC / OPA.',
    explanation: 'Hybrid **RBAC + ReBAC/ABAC** handles coarse endpoint access via roles and fine-grained multi-tenant/regional document rules via resource attributes or OPA.',
    referenceDoc: 'Enterprise Authorization — RBAC vs ABAC & Open Policy Agent'
  },
  {
    id: 'qja3-36',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What dangerous flaw occurs when an internal microservice trusts spoofable proxy headers like `X-Forwarded-For` or `X-User-Id` directly from unauthenticated traffic without validating **trusted proxy hops**?',
    options: [
      { id: 'a', text: 'Any caller bypassing the edge gateway (or spoofing extra headers through misconfigured proxies) can bypass IP rate limits (`X-Forwarded-For: 1.2.3.4`) or impersonate `X-User-Id: admin`! Configure `server.forward-headers-strategy` strictly for trusted internal proxy CIDRs and authenticate internal hops via **signed JWTs + mTLS**.', rationale: 'Never trust raw unauthenticated `X-User-Id` headers unless cryptographically verified via gateway mTLS/signed JWT.' },
      { id: 'b', text: 'Load balancers strip `Host` headers automatically.', rationale: 'Standard proxies append `X-Forwarded-*`; trusting untrusted client-supplied values is the security flaw.' },
      { id: 'c', text: '`X-Forwarded-For` speeds up database writes.', rationale: 'Client IP forwarding header only.' },
      { id: 'd', text: 'Browsers disallow sending custom `X-*` headers via `curl`.', rationale: '`curl` and attackers send arbitrary `X-Forwarded-For` and `X-User-Id` headers effortlessly.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Header spoofing (`X-Forwarded-For`, `X-User-Id`) -> sign identity via JWT + trusted proxy strategy.',
    explanation: 'Configure `server.forward-headers-strategy=framework` ONLY behind trusted proxy IP ranges, and pass downstream user identity inside signed BFF/Gateway JWTs rather than plain unsigned `X-User-Id` strings.',
    referenceDoc: 'Spring Boot & OWASP — Proxy Header Spoofing Defense'
  },
  {
    id: 'qja3-37',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When an enterprise client stores uploaded sensitive documents (tax returns, medical scans) in AWS S3, which **two** storage controls block accidental public bucket leaks and unencrypted access?',
    options: [
      { id: 'a', text: 'Enable account/bucket-level **S3 Block Public Access** (`true` across all 4 settings) + **Default SSE-KMS Encryption** with strict bucket policies requiring `aws:SecureTransport = true` (TLS-only) and least-privilege IAM/VPCE conditions.', rationale: 'Block Public Access overrides accidental ACLs/policies cleanly, and `SecureTransport` denies plain HTTP S3 access.' },
      { id: 'b', text: 'Make the bucket public-read and use long unguessable filenames.', rationale: 'Security through obscurity leaks via logs, Referer headers, and bucket listings.' },
      { id: 'c', text: 'Use Base64 filenames with zero KMS encryption.', rationale: 'Plain unencrypted S3 objects without KMS/audit trail fail compliance.' },
      { id: 'd', text: 'Grant `s3:*` on `*` to every microservice EC2 role.', rationale: 'Violates least privilege completely.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'S3 Block Public Access + SSE-KMS + `aws:SecureTransport: true`.',
    explanation: 'Deliver files securely to authorized React users via short-lived (`1–5 min`) S3 Pre-Signed `GET` URLs emitted only after backend ownership AuthZ passes!',
    referenceDoc: 'AWS S3 Security Best Practices — Block Public Access & SSE-KMS'
  },
  {
    id: 'qja3-38',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-3',
    difficulty: 'Core',
    type: 'single',
    prompt: 'In React + Spring Boot authentication, why should **Account Lockout / Rate Limiting** on `POST /api/login` pair **sliding rate limits + exponential challenge (MFA/CAPTCHA/email verify)** rather than locking out an email permanently for 24 hours after 3 bad attempts?',
    options: [
      { id: 'a', text: 'Naive permanent lockouts allow any malicious attacker knowing a CEO’s email to trivially **DoS-lock legitimate VIPs out of their accounts** every 3 minutes; progressive per-IP + per-account throttling with safe recovery avoids self-inflicted DoS!', rationale: 'Defense against both credential stuffing AND attacker-triggered account lockout DoS.' },
      { id: 'b', text: 'Allowing unlimited 10,000 password guesses/sec is harmless with BCrypt.', rationale: 'High-rate login floods both exhaust server CPU (`BCrypt` is intentionally slow!) and risk weak passwords.' },
      { id: 'c', text: 'Lockouts force Spring Boot to restart.', rationale: 'Affects user login availability only.' },
      { id: 'd', text: 'Storing login failure counts in browser cookies stops `curl` brute-force attacks.', rationale: 'Attackers simply ignore cookies; throttle deterministically on the backend (Redis).' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Credential stuffing defense WITHOUT letting attackers trivially lock out legitimate VIP users.',
    explanation: 'Note also BCrypt’s max 72-byte input rule + CPU cost: bound password max length reasonably (e.g., `<= 128` chars before hashing or use Argon2id/pre-hash safely) and rate-limit `/login` at the edge before burning BCrypt CPU.',
    referenceDoc: 'OWASP Authentication — Brute-Force & Lockout DoS Tradeoffs'
  },
  {
    id: 'qja3-39',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'How does **Subresource Integrity (`integrity="sha384-..."`)** protect a React web app if loading an external CDN script/stylesheet (e.g., Stripe.js or third-party font CSS)?',
    options: [
      { id: 'a', text: 'Browser hashes the downloaded external file and refuses to execute it if the CDN was compromised or tampered with—and self-hosting static assets on your own CloudFront CDN avoids third-party CDN risk altogether!', rationale: 'Prefer bundling/self-hosting third-party assets locally where permitted, and apply SRI hashes + strict CSP when external CDNs are required.' },
      { id: 'b', text: 'Encrypts React state inside browser DOM.', rationale: 'Verifies cryptographic integrity of fetched external `<script>`/`<link>` files.' },
      { id: 'c', text: 'Replaces Spring Security CORS completely.', rationale: 'Requires CORS headers (`crossorigin="anonymous"`) on the external asset.' },
      { id: 'd', text: 'Makes external JavaScript execute faster.', rationale: 'Security integrity verification only.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Preventing compromised third-party CDN supply-chain XSS (`SRI` + self-hosting).',
    explanation: 'Bundle fonts/icons locally via Vite (`self-hosted`) cleanly and pair any unavoidable external payment scripts (`Stripe.js`) with explicit strict CSP allowlists.',
    referenceDoc: 'OWASP & MDN — Subresource Integrity (SRI)'
  },
  {
    id: 'qja3-40',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When implementing **Webhook / API Client Secrets** in a B2B Developer Portal where external partners call your Spring Boot public API with an `X-API-Key`, what should your database store and show in the React UI after key generation?',
    options: [
      { id: 'a', text: 'Display the full high-entropy key (`sk_live_...` generated via `SecureRandom`) **ONCE** on creation in the UI; store strictly a **key prefix (for display/lookup) + SHA-256/HMAC hash** in PostgreSQL—never plaintext!', rationale: 'Matches Stripe/GitHub best practices: leaked DB dumps/backups yield zero usable API keys.' },
      { id: 'b', text: 'Store raw API keys plaintext so support agents can email them on request.', rationale: 'Emailing and plaintext storage violate enterprise security audits.' },
      { id: 'c', text: 'Put the raw `X-API-Key` inside `GET` query params (`?apiKey=...`).', rationale: 'Query params leak into Nginx access logs, CloudFront logs, browser history, and Referer headers!' },
      { id: 'd', text: 'Use sequential integer API keys `key_1`, `key_2`.', rationale: 'Trivially guessable.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Show-once high-entropy `SecureRandom` key + store prefix + hashed secret in DB.',
    explanation: 'Also include an explicit `expires_at` / rotation overlap window (allowing 2 active keys per partner concurrently!) so partners rotate API keys with zero downtime.',
    referenceDoc: 'API Security — Partner API Key Lifecycle & Hashing'
  },
  {
    id: 'qja3-41',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-3',
    difficulty: 'Core',
    type: 'single',
    prompt: 'Why is **Dependency Vulnerability Scanning (`Trivy`, `OWASP Dependency-Check`, `npm audit`, `Snyk`)** alone insufficient without **Automated Patching + Reachability Triage (SBOM / VEX)** in big consulting programs?',
    options: [
      { id: 'a', text: 'New CVEs (like Log4Shell / Spring4Shell) drop post-deployment; maintaining an automated **SBOM (CycloneDX/SPDX)** lets security teams identify every affected production microservice in minutes rather than waiting for manual repo searches.', rationale: 'Generating CycloneDX SBOMs cleanly in Maven/npm builds accelerates zero-day incident response drastically.' },
      { id: 'b', text: 'SBOMs automatically patch Java code at runtime without rebuilding containers.', rationale: 'SBOMs provide exact component inventory; patching still goes cleanly through CI rebuild/rollout.' },
      { id: 'c', text: 'Only Python apps suffer CVEs.', rationale: 'Java Maven and Node npm ecosystems both require continuous SCA.' },
      { id: 'd', text: 'Ignoring Critical CVEs forever reduces CI noise.', rationale: 'Use automated Dependabot/Renovate PRs + SBOM tracking to remediate Critical/High CVEs within SLA.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'CycloneDX SBOMs + automated Dependabot/Renovate PRs for zero-day response.',
    explanation: 'Pair automated dependency PRs (`Renovate`/`Dependabot`) with container image Trivy gates and published CycloneDX SBOM artifacts per release.',
    referenceDoc: 'DevSecOps — SBOMs, Trivy & Zero-Day Vulnerability Response'
  },

  // ja-d4: Observability, Production Debugging & Testing Pyramid (10 Qs)
  {
    id: 'qja3-42',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When diagnosing an intermittent **Database Deadlock** (`PSQLException: ERROR: deadlock detected`) in Spring Boot + PostgreSQL, what telemetry reveals the exact two conflicting SQL statements and lock order?',
    options: [
      { id: 'a', text: 'Inspect PostgreSQL server logs (`log_lock_waits = on`, `deadlock_timeout = 1s`) which print BOTH conflicting transaction PIDs and exact SQL statements/row locks, plus query `pg_locks` / `pg_stat_activity` for live blocked queries.', rationale: 'Java stack traces show only the 1 victim thread that lost; PostgreSQL deadlock logs show *both* colliding transactions cleanly.' },
      { id: 'b', text: 'Look solely at React Chrome Console logs.', rationale: 'Browsers see only a generic HTTP 500.' },
      { id: 'c', text: 'Increase JVM heap `-Xmx` to 16GB.', rationale: 'Deadlocks are SQL lock cycle conflicts, not heap limits.' },
      { id: 'd', text: 'Turn off PostgreSQL logs completely.', rationale: 'Destroys lock diagnostic visibility.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Java stack shows 1 victim; Postgres `log_lock_waits` / deadlock detail shows *both* colliding SQL transactions!',
    explanation: 'Pair `log_lock_waits = on` diagnostics with canonical entity-ID lock ordering and short non-HTTP transactions to eliminate recurring deadlocks.',
    referenceDoc: 'PostgreSQL Diagnostics — log_lock_waits & Deadlock Logs'
  },
  {
    id: 'qja3-43',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In **Spring Boot 3 Micrometer Observation (`@Observed`)**, what advantage does writing one `Observation.createNotStarted(...)` / `@Observed` annotation give over separate manual Logback timers + Prometheus counters + OTel spans?',
    options: [
      { id: 'a', text: 'Unified **single instrumentation API**: automatically emits BOTH a Micrometer `Timer` metric (rate/duration/errors) AND a distributed OpenTelemetry tracing Span + MDC log scope from one consistent instrumentation hook.', rationale: 'Eliminates duplicated boilerplate across metrics, tracing, and logging handlers.' },
      { id: 'b', text: 'Automatically deletes database dead rows.', rationale: 'Observability instrumentation only.' },
      { id: 'c', text: 'Forces all traces to 100% sampling even when turned off.', rationale: 'Follows configured `ObservationPredicate` and tracing sampling policies cleanly.' },
      { id: 'd', text: 'Only works in Spring Boot 1.x.', rationale: 'Introduced natively in Micrometer 1.10+ / Spring Boot 3.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Write once (`Observation`), emit Metrics + Traces + Logs simultaneously.',
    explanation: 'Spring Boot 3 unifies Spring MVC, `RestClient`, JPA, and Spring Kafka around Micrometer `ObservationRegistry` seamlessly.',
    referenceDoc: 'Spring Boot 3 Docs — Unified Micrometer Observation API'
  },
  {
    id: 'qja3-44',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When troubleshooting **Memory Leaks in Production Java** without taking down live customers, what safe multi-step workflow isolates the leaking class using `jcmd` + **Eclipse MAT**?',
    options: [
      { id: 'a', text: 'Inspect quick lightweight class histogram (`jcmd <pid> GC.class_histogram`) first -> if needed, take heap dump cleanly on an isolated/canary pod taken out of readiness (`kubectl edit` / `-XX:+HeapDumpOnOutOfMemoryError` to persistent volume) -> open in **Eclipse MAT** -> check **Dominator Tree & Leak Suspects** ("Path to GC Roots").', rationale: 'Full heap dumps trigger a Stop-The-World pause (`seconds` on huge heaps!), so either drain/pull the pod from live LB traffic first or run lightweight `GC.class_histogram` + `JFR` `OldObjectSample`!' },
      { id: 'b', text: 'Run live full 16GB heap dumps across all 10 production pods simultaneously during peak traffic.', rationale: 'Freezes every customer request across all pods at once!' },
      { id: 'c', text: 'Inspect source code randomly without capturing heap metrics.', rationale: 'Guessing misses hidden library/ThreadLocal/cache leaks.' },
      { id: 'd', text: 'Call `System.gc()` in a 10ms loop in production.', rationale: 'Causes continuous Stop-The-World Full GC outages!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Take pod out of readiness before full heap dump (`MAT` Dominator Tree) OR use `JFR` / `GC.class_histogram`.',
    explanation: 'Pulling one leaky pod out of K8s readiness (`sleep` / isolated pod) lets you capture its full `.hprof` safely without impacting live SLA while inspecting Dominator Tree retention in Eclipse MAT.',
    referenceDoc: 'JVM Memory Debugging — Eclipse MAT & Non-Disruptive Heap Dumps'
  },
  {
    id: 'qja3-45',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In **Unit & Integration Testing Kafka Consumers/Producers** cleanly in Spring Boot 3 without relying on fragile shared staging brokers:',
    options: [
      { id: 'a', text: 'Use **Testcontainers `KafkaContainer`** (`@ServiceConnection`) or `@EmbeddedKafka` paired with **Awaitility (`await().atMost(5, SECONDS).untilAsserted(...)`)** to assert asynchronous event side effects cleanly instead of `Thread.sleep(3000)`!', rationale: 'Awaitility eliminates flaky arbitrary sleeps by polling deterministically as soon as the consumer finishes (usually in ~80ms!).' },
      { id: 'b', text: 'Put `Thread.sleep(10000)` inside every async Kafka test.', rationale: 'Slows CI needlessly and STILL flakes under busy CI CPU spikes!' },
      { id: 'c', text: 'Point developer laptop unit tests at the shared production Kafka cluster.', rationale: 'Catastrophic data corruption risk.' },
      { id: 'd', text: 'Assert consumer behavior immediately on the very next line after `kafkaTemplate.send()` with zero async waiting.', rationale: 'Race condition—async listener runs on a separate container thread!' }
    ],
    correctOptionIds: ['a'],
    nudge: '`KafkaContainer` (`@ServiceConnection`) + **Awaitility** > `Thread.sleep()`.',
    explanation: 'Awaitility (`org.awaitility:awaitility`) is included directly inside `spring-boot-starter-test` specifically for clean deterministic assertions on async Kafka/Outbox/Async flows!',
    referenceDoc: 'Spring Boot Testing — Async Assertions with Awaitility & KafkaContainer'
  },
  {
    id: 'qja3-46',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why is **Visual / Accessibility Regression Testing** (`axe-core` / `@axe-core/playwright` + Storybook visual snapshots) increasingly mandated in Deloitte enterprise React projects?',
    options: [
      { id: 'a', text: 'Automatically catches WCAG 2.1 AA violations (missing ARIA labels, low contrast, broken keyboard tab focus, broken responsive layouts) cleanly in PR CI before manual accessibility audits block client launch.', rationale: 'Automated accessibility checks prevent expensive late-stage accessibility compliance rework.' },
      { id: 'b', text: 'Replaces unit tests for backend Java arithmetic.', rationale: 'Covers frontend UI accessibility and visual layout integrity.' },
      { id: 'c', text: 'Forces all users to turn off Dark Mode.', rationale: 'Verifies contrast compliance across both Light and Dark themes cleanly!' },
      { id: 'd', text: 'Eliminates TypeScript compilation.', rationale: 'Complements TS and RTL checks.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Automated WCAG 2.1 AA checks (`axe-core`) in PR CI.',
    explanation: 'Public-sector, healthcare, and banking portals face strict accessibility laws (ADA / EAA)—wiring `@axe-core/playwright` + RTL role queries catches violations automatically in CI.',
    referenceDoc: 'Enterprise Frontend QA — Automated axe-core Accessibility Testing'
  },
  {
    id: 'qja3-47',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-3',
    difficulty: 'Core',
    type: 'single',
    prompt: 'What is the danger of mocking **`@Value` or `JdbcTemplate` internals** vs using **Test Data Builders (`ObjectMother` / Fixture Builders)** cleanly in JUnit 5?',
    options: [
      { id: 'a', text: 'Test Data Builders (`OrderTestBuilder.aPaidOrder().withTotal(500).build()`) keep tests concise, readable as living specs, and resilient when adding unrelated constructor parameters to domain records.', rationale: 'Updating 80 test files manually whenever adding 1 new constructor field kills refactoring speed; builders keep updates localized to 1 place.' },
      { id: 'b', text: 'Test Data Builders slow JVM startup by 10 minutes.', rationale: 'Tiny POJO/record builders execute in nanoseconds.' },
      { id: 'c', text: 'JUnit 5 requires raw SQL strings inside every unit test.', rationale: 'Domain unit tests run pure Java without databases.' },
      { id: 'd', text: 'Builders delete `@MockitoBean`.', rationale: 'Orthogonal helper pattern for crisp test fixtures.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Maintainable test fixtures (Test Data Builders) vs fragile 20-arg raw constructors copied in 90 tests.',
    explanation: 'Pairing Test Data Builders with **JUnit 5 `@ParameterizedTest` (`@CsvSource` / `@MethodSource`)** compresses verbose copy-pasted boundary tests into clear specification tables.',
    referenceDoc: 'Growing Object-Oriented Software — Test Data Builders & Parameterized Tests'
  },
  {
    id: 'qja3-48',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When monitoring **Frontend React Core Web Vitals (`INP`, `LCP`, `CLS`)** in real production browsers, why did Google replace **FID (First Input Delay)** with **INP (Interaction to Next Paint)**?',
    options: [
      { id: 'a', text: 'FID measured ONLY the *very first* interaction’s input delay before JS started; **INP** measures the worst-case latency across **ALL user clicks/keystrokes** throughout the entire session until the next visual frame paints—exposing sluggish React re-renders and main-thread hangs!', rationale: 'INP exposes heavy React re-renders (`useTransition`, virtualization, Web Workers) that FID hid.' },
      { id: 'b', text: 'INP measures backend PostgreSQL disk IOPS.', rationale: 'Measures browser main-thread input-to-paint responsiveness.' },
      { id: 'c', text: 'INP improves automatically by removing React `useTransition`.', rationale: '`useTransition` and smaller re-render subtrees specifically *improve* INP!' },
      { id: 'd', text: 'FID only applied to server-side Java logs.', rationale: 'Both are browser Core Web Vitals.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'INP (`<= 200ms` goal) catches sluggish React re-renders across the whole page visit, not just first tap!',
    explanation: 'Improving INP in enterprise React apps comes from breaking long JS tasks (`>50ms`), avoiding massive synchronous table re-renders (virtualize + `useTransition`), and optimizing state colocation.',
    referenceDoc: 'web.dev — Interaction to Next Paint (INP) & React Optimization'
  },
  {
    id: 'qja3-49',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In an **End-to-End Microservice Architecture**, how does **Log Sampling / Dynamic Log Levels (`/actuator/loggers/{package}`)** help investigate a tricky bug in production without permanently flooding Splunk with 50TB/day `DEBUG` logs?',
    options: [
      { id: 'a', text: 'Keep production default cleanly at `INFO`/`WARN`, and temporarily bump a narrow package (e.g. `com.app.payments.StripeClient` to `DEBUG`) dynamically via authenticated Spring Boot Actuator `/actuator/loggers` or ConfigMap reload—remembering to revert right after capture!', rationale: 'Dynamic logger-level tuning lets SREs capture targeted diagnostic detail live with zero pod restart and zero permanent log-bill explosion.' },
      { id: 'b', text: 'Keep root `TRACE` enabled across Hibernate, Netty, and Spring Security permanently in prod.', rationale: 'Burns massive Splunk/Datadog costs, slows I/O, and risks PII leakage.' },
      { id: 'c', text: 'Recompile and deploy a new Docker image with `System.out.println` for every log tweak.', rationale: 'Slow and leaves noisy debug commits behind.' },
      { id: 'd', text: 'Expose `/actuator/loggers` publicly on port 80 with zero authentication.', rationale: 'Attackers could mute security audit logs (`OFF`) or overload disks (`TRACE`)—keep management endpoints authenticated & internal-only!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Authenticated internal `/actuator/loggers` dynamic level toggling vs permanent global `TRACE`.',
    explanation: 'Keep `/actuator/loggers` locked to internal SRE/management ports with RBAC so engineers can enable temporary narrow `DEBUG` logs safely during incidents.',
    referenceDoc: 'Spring Boot Actuator — Dynamic Runtime Loggers'
  },
  {
    id: 'qja3-50',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What is **ArchUnit** used for inside enterprise Java + Spring Boot CI pipelines?',
    options: [
      { id: 'a', text: 'Enforces architectural invariants as fast JUnit tests—e.g., `"Controllers must NEVER inject Repositories directly"`, `"Domain packages must not depend on Spring/Hibernate"`, or `"Every @Transactional service must live in service packages"`.', rationale: 'Prevents gradual architectural layering decay across rotating consulting teams automatically in CI.' },
      { id: 'b', text: 'Generates React CSS themes.', rationale: 'Inspects compiled Java bytecode architectural dependencies.' },
      { id: 'c', text: 'Tunes JVM Garbage Collection dynamically.', rationale: 'Static architectural unit-test framework.' },
      { id: 'd', text: 'Replaces Kubernetes Readiness probes.', rationale: 'Runs strictly at build/test time.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Fitness functions as JUnit tests (`ArchUnit` enforcing Clean/Hexagonal/Modulith boundaries).',
    explanation: 'Writing 5 concise ArchUnit tests prevents accidental Controller->Repository bypasses, cyclic package dependencies, and missing `@Transactional` / naming conventions before PRs merge!',
    referenceDoc: 'ArchUnit — Architecture Fitness Functions in JUnit'
  },
  {
    id: 'qja3-51',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-3',
    difficulty: 'Core',
    type: 'single',
    prompt: 'Why should **Smoke / Integration Tests** avoid mocking the **Clock** with `Thread.sleep(2000)` when testing JWT expiration (`5s` TTL) or cache TTLs?',
    options: [
      { id: 'a', text: 'Real-wall-clock sleeps make suites slow and non-deterministic under CI load; inject `java.time.Clock` (`Clock.fixed` / mutable test clock) in Java and `vi.useFakeTimers()` in Vitest for instant deterministic time-travel tests.', rationale: 'Millisecond deterministic timer/Clock injection tests 24-hour expirations cleanly in <1ms!' },
      { id: 'b', text: 'Java forbids `Clock` injection into Spring beans.', rationale: 'Declare `@Bean Clock clock() { return Clock.systemUTC(); }` cleanly and override in tests!' },
      { id: 'c', text: '`vi.useFakeTimers()` breaks all React component rendering.', rationale: 'Vitest/Jest fake timers cleanly advance `setTimeout`/debounce tests instantly.' },
      { id: 'd', text: '`Thread.sleep(60000)` is the fastest way to verify 1-minute token expiry.', rationale: 'Bloat CI painfully.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Deterministic time control (`java.time.Clock` in Spring, `vi.useFakeTimers()` in Vitest).',
    explanation: 'Registering `@Bean Clock` in Spring Boot is one of the highest-ROI testability patterns at 5 YOE.',
    referenceDoc: 'Testability Patterns — java.time.Clock & Vitest Fake Timers'
  },

  // ja-d5: Deloitte Managerial, Agile & Consulting Rounds (9 Qs)
  {
    id: 'qja3-52',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    scenarioContext: 'During a high-stakes client architecture workshop, a client stakeholder asks a tricky technical compliance question about EU data residency that you are **NOT 100% certain** about right on the spot.',
    prompt: 'What consulting response earns the highest executive trust?',
    options: [
      { id: 'a', text: 'State clearly what you know with confidence, avoid bluffing on unverified compliance rules, and commit to a crisp follow-up: *"I want to confirm the exact regional KMS constraint with our cloud security lead—I’ll verify and send you a documented answer by 4 PM today."*', rationale: 'Guessing/bluffing on legal or technical specifics destroys credibility instantaneously; transparent verification + fast follow-through builds lasting executive trust.' },
      { id: 'b', text: 'Confidently invent a plausible-sounding answer hoping nobody notices.', rationale: 'Fatal consulting trust violation.' },
      { id: 'c', text: 'Say "Not my job, ask Legal" and change the subject.', rationale: 'Lacks ownership.' },
      { id: 'd', text: 'Stay silent for 30 seconds until they move on.', rationale: 'Awkward and unhelpful.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Zero bluffing + exact ownership + time-boxed follow-up commitment.',
    explanation: 'Both in real Deloitte client workshops and in live interviews, saying *"I haven’t deployed that exact KMS feature personally, though here is how I’d verify and approach it..."* always beats bluffing.',
    referenceDoc: 'Consulting Mastery — Executive Presence & Honest Uncertainty'
  },
  {
    id: 'qja3-53',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Two weeks into a sprint, your squad realizes a critical third-party banking API sandbox required for Friday’s integration milestone is returning 500s and blocked externally. How do you keep momentum without silently slipping the milestone?',
    options: [
      { id: 'a', text: 'Unblock immediately using a faithful **WireMock / OpenAPI contract stub** so Java service & React UI development + tests proceed uninterrupted, while escalating the vendor ticket early with Engagement Lead / Client Sponsor so nobody is surprised on Friday.', rationale: 'Decouple internal progress behind an interface + contract stub while escalating external blockers visibly early.' },
      { id: 'b', text: 'Mark the ticket "Blocked" and sit idle playing on Slack for 4 days waiting on the bank.', rationale: 'Wastes sprint capacity when clean contract mocks exist.' },
      { id: 'c', text: 'Wait until Friday’s sprint review to mention the vendor has been down all week.', rationale: 'Late blocker escalation ruins delivery predictability.' },
      { id: 'd', text: 'Hardcode fake production approvals bypassing the bank call silently.', rationale: 'Creates critical production fraud gaps.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Parallelize behind contract stubs (`WireMock`/ports) + escalate external blockers early.',
    explanation: 'Using clean Hexagonal Ports + WireMock stubs keeps React + Spring Boot velocity moving while early transparent escalation resolves vendor issues cleanly.',
    referenceDoc: 'Agile Delivery — Unblocking External Dependencies'
  },
  {
    id: 'qja3-54',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In an Agile Scrum / Kanban consulting engagement, which delivery metric focuses on real engineering **flow & quality** cleanly—and why does **Lines of Code (LOC)** or raw **Story Point comparison across teams** mislead managers?',
    options: [
      { id: 'a', text: 'Track **DORA 4 Metrics** (Deployment Frequency, Lead Time for Changes, Change Failure Rate, Mean Time to Recovery) + cycle time; LOC rewards verbose bloat and Story Points are purely team-relative estimation calibration tools—never cross-team productivity KPIs!', rationale: 'Optimizing DORA flow + low Change Failure Rate drives authentic production software value.' },
      { id: 'b', text: 'Rank developers strictly by most Git commits and Lines of Code per week.', rationale: 'Goodhart’s Law: incentivizes bloated copy-pasted garbage and tiny broken commits.' },
      { id: 'c', text: 'Normalize Story Points rigidly across Team A and Team B for bonus reviews.', rationale: 'Teams immediately inflate Story Point estimates ("point inflation") destroying sprint predictability.' },
      { id: 'd', text: 'Ignore production incident rates completely as long as 100 tickets close.', rationale: 'Ignoring Change Failure Rate creates brittle outages.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'DORA 4 Metrics vs Goodhart’s Law (`LOC`, cross-team Story Point weapons).',
    explanation: 'Remember Goodhart’s Law (*"When a measure becomes a target, it ceases to be a good measure"*): evaluate squads using DORA flow/stability metrics and business outcomes.',
    referenceDoc: 'Accelerate / DORA — Engineering Metrics Without Goodhart’s Law'
  },
  {
    id: 'qja3-55',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When evaluating a candidate/colleague’s architectural proposal for a brand-new Deloitte client engagement, how do you lead a constructive **Design Review**?',
    options: [
      { id: 'a', text: 'Focus on **requirements coverage, failure modes, security/tenant boundaries, cost/ops complexity, and concrete alternatives** with written RFC/ADR comments—asking open-ended questions (`"How does this behave if Kafka lags 20 minutes?"`) rather than dictating blindly.', rationale: 'Collaborative RFC design reviews surface edge cases before a single line of wrong infrastructure gets built.' },
      { id: 'b', text: 'Skip design reviews completely and wait until production fails.', rationale: 'Fixing architecture post-build costs 10x–50x more.' },
      { id: 'c', text: 'Dismiss the author’s draft outright without reading their constraints section.', rationale: 'Constraints always drive valid architectural choices.' },
      { id: 'd', text: 'Debate brace formatting inside architecture reviews.', rationale: 'Stay at system boundary, SLA, failure, and data-model levels.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'RFC review focus: failure modes, security boundaries, ops complexity & probing questions.',
    explanation: 'Asking *"What happens when dependency X stalls for 30s?"* and *"How do we test & roll back safely?"* anchors pragmatic enterprise design reviews.',
    referenceDoc: 'Staff Engineering — Leading RFC Architecture Reviews'
  },
  {
    id: 'qja3-56',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'A Deloitte behavioral interviewer asks: *"Describe a complex full-stack project you owned end-to-end recently. What would you do differently if rebuilding it today?"*',
    options: [
      { id: 'a', text: 'Give a crisp 90-second architecture overview (React UI + Spring Boot + DB/Kafka + Cloud), quantify real impact (RPS/latency/revenue), and share **1–2 genuine hindsight lessons** (e.g., *"I would adopt Outbox from Day 1 / replace manual Redux thunks with TanStack Query sooner"*) showing continuous growth.', rationale: 'Thoughtful self-critique proves real ownership and architectural evolution over time.' },
      { id: 'b', text: '"Nothing—my design was already 100% flawless in every detail."', rationale: 'Signals lack of reflection or shallow system complexity.' },
      { id: 'c', text: 'Spend 12 minutes reciting every single table column name without summarizing business goals or trade-offs.', rationale: 'Rambling loses interviewers; lead high-level and let them zoom in!' },
      { id: 'd', text: 'Describe only a todo list tutorial.', rationale: 'Too junior for 5 YOE.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'High-level business context -> Architecture -> Quantified Impact -> Honest Hindsight Lesson.',
    explanation: 'Keep your flagship project pitch structured in 2 minutes so the panel immediately sees your system ownership and picks deep-dive threads smoothly.',
    referenceDoc: 'Deloitte Senior Panel — Architecture Deep-Dive Walkthrough'
  },
  {
    id: 'qja3-57',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-3',
    difficulty: 'Core',
    type: 'single',
    prompt: 'When transitioning a completed application from **Deloitte Build Team** to the **Client’s Long-Term Operations / Run Team**, what ensures a smooth non-chaotic handover?',
    options: [
      { id: 'a', text: 'Deliver live **architecture docs + ADRs**, runnable local/CI setup (`Testcontainers`), **SRE Runbooks** for top failure modes (`DLT replay`, `Hikari saturation`, `cert rotation`), Grafana alert thresholds, and 2–3 shadowing/reverse-shadowing game-day sessions.', rationale: 'Reverse-shadowing (where the incoming Run team triages simulated incidents while Build advises) verifies real operational readiness.' },
      { id: 'b', text: 'Zip up code on the last Friday afternoon and delete Slack channels cleanly.', rationale: 'Guarantees painful post-launch client escalations.' },
      { id: 'c', text: 'Write a 200-page outdated Word doc never tested against real repos.', rationale: 'Runnable READMEs, live Grafana alerts, and hands-on runbook drills beat shelfware Word manuals.' },
      { id: 'd', text: 'Keep production KMS/DB credentials tied strictly to your personal consulting email.', rationale: 'All access must belong cleanly to client enterprise IAM roles/groups.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Runbooks + ADRs + Reverse-Shadowing Drills + Client-Owned IAM.',
    explanation: 'Reverse-shadowing handover drills verify the client’s ops engineers can diagnose alerts and run rollbacks confidently before project sign-off.',
    referenceDoc: 'Consulting Delivery — Production Handover & Reverse-Shadowing'
  },
  {
    id: 'qja3-58',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'How do **Cross-Functional "Three Amigos" / Backlog Refinement** sessions (Product Owner + Java/React Engineer + QA) save days of bug churn?',
    options: [
      { id: 'a', text: 'Aligning early on exact edge cases (timezone/DST bounds, offline retries, 409 conflicts, empty/loading React states, error copy, analytics events) BEFORE coding turns ambiguous tickets into unambiguous testable specs.', rationale: 'Discovering missing edge cases before writing code is 10x cheaper than discovering them in UAT.' },
      { id: 'b', text: 'Eliminating developers from backlog grooming so PMs guess API contracts alone.', rationale: 'Engineering input catches data/migration/concurrency constraints immediately.' },
      { id: 'c', text: 'Replacing automated QA tests completely.', rationale: 'Clarifies exact acceptance tests that QA/devs automate together.' },
      { id: 'd', text: 'Writing 40 pages of upfront waterfall design before Sprint 1.', rationale: 'Just-in-time lightweight refinement per upcoming sprint.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Just-in-time edge-case alignment (Product + Dev + QA) prior to sprint commitment.',
    explanation: 'Asking *"What happens in React if this mutation returns 409 Conflict?"* during refinement stops mid-sprint stalls cold.',
    referenceDoc: 'Agile Engineering — Three Amigos Refinement'
  },
  {
    id: 'qja3-59',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-3',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When balancing **Speed vs Architecture** during an urgent regulatory compliance deadline (e.g., mandatory tax law change due January 1st), which **Conscious Technical Debt** pattern is safe vs reckless?',
    options: [
      { id: 'a', text: '**Safe conscious shortcut**: build clean modular interfaces with slightly simpler MVP rule storage/sync behind feature flags + automated tests, logging a clear fast-follow refactor ticket; **Reckless**: skipping AuthZ/validation, ignoring DB constraints, or duplicating un-tested payment math.', rationale: 'Never compromise security, data integrity, or test coverage on critical financial/compliance paths—simplify scope/infra prudently instead.' },
      { id: 'b', text: 'Turn off Spring Security `@PreAuthorize` temporarily to launch 2 days sooner.', rationale: 'Security shortcuts cause regulatory breaches.' },
      { id: 'c', text: 'Commit temporary hacks with zero Jira tracking so nobody remembers them.', rationale: 'Tracked debt gets paid down; untracked hacks calcify permanently.' },
      { id: 'd', text: 'Skip tax edge-case unit tests on January 1st rules.', rationale: 'Accuracy in compliance rules is non-negotiable.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Prudent tracked debt (simple infra/UI scope behind clean seams) vs reckless debt (skipped security/data integrity/tests).',
    explanation: 'Martin Fowler’s Technical Debt Quadrant (Deliberate & Prudent vs Reckless) frames shipping urgent deadlines cleanly without risking breaches or corrupt ledgers.',
    referenceDoc: 'Martin Fowler — Technical Debt Quadrant'
  },
  {
    id: 'qja3-60',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-3',
    difficulty: 'Core',
    type: 'single',
    prompt: 'In Deloitte’s **Problem-Solving / Case Interview** discussions when requirements start intentionally vague (*"Build us a modernized B2B Partner Portal"*), what demonstrates consulting leadership?',
    options: [
      { id: 'a', text: 'Structure ambiguity cleanly into **Users & Pain Points -> Key Capabilities -> Non-Functional SLAs & Compliance -> Incremental MVP Architecture Roadmap** so stakeholders feel guided calmly from fog to actionable delivery phases.', rationale: 'Consultants bring clarity and structure to ambiguous business problems before prescribing specific code.' },
      { id: 'b', text: 'Wait silently asking "Tell me every exact database column you want first."', rationale: 'Clients hire senior consultants to help shape structure, not take passive dictation.' },
      { id: 'c', text: 'Jump straight into arguing Tab vs Space formatting in React.', rationale: 'Misses strategic framing.' },
      { id: 'd', text: 'Promise all possible future features on Day 1 for free.', rationale: 'Lead with realistic phased roadmap options.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Turn vague business requests into structured Discovery -> SLAs -> Phased Delivery.',
    explanation: 'Structuring ambiguity smoothly is a key reason Deloitte favors strong engineering communicators for Consultant / Senior Consultant roles.',
    referenceDoc: 'Deloitte Consulting Mindset — Structuring Ambiguity'
  }
];
