import type { ExamQuestion } from '../types/certification';

export const QUESTIONS_JA1: ExamQuestion[] = [
  // ja-d1: High-Scale Distributed System Design (17 Qs)
  {
    id: 'qja1-01',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-1',
    difficulty: 'Architectural',
    type: 'single',
    scenarioContext: 'A multi-tenant API platform scales across 18 stateless Spring Boot Gateway pods handling 25,000 RPS. Tenants have strict 1,000 req/min burst quotas.',
    prompt: 'Which distributed rate limiter design avoids check-then-act quota leaks across pods with minimal latency?',
    options: [
      { id: 'a', text: 'Execute Token Bucket refill and token decrement atomically inside a single **Redis Lua script (`EVALSHA`)**, returning `429 Too Many Requests` + `Retry-After` when exhausted.', rationale: 'Redis executes Lua scripts atomically on its single thread, eliminating cross-pod check-then-act races in one network hop.' },
      { id: 'b', text: 'Keep local `Bucket4j` JVM counters inside each pod divided by 18.', rationale: 'Uneven load balancer distribution or auto-scaling pod counts break static local fractions.' },
      { id: 'c', text: 'Run `GET` in Java, compute tokens, then `SET` back to Redis.', rationale: 'Separate `GET` + `SET` allows concurrent pods to overwrite each other and bypass limits.' },
      { id: 'd', text: 'Lock a PostgreSQL row `SELECT FOR UPDATE` on every single API request.', rationale: 'Serializing 25,000 RPS on a single PostgreSQL row destroys latency and throughput.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Atomic single-round-trip rate limiting across stateless Kubernetes pods.',
    explanation: 'Redis Lua Token Bucket (with `X-RateLimit-Remaining`, `429 Retry-After`, and explicit fail-open vs fail-closed fallback if Redis times out) is the enterprise gold standard.',
    referenceDoc: 'System Design — Distributed Rate Limiter with Redis Lua'
  },
  {
    id: 'qja1-02',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-1',
    difficulty: 'Architectural',
    type: 'single',
    scenarioContext: 'During a Deloitte FinTech whiteboarding round, you are asked to design a core wallet transfer service handling concurrent debits, credits, and bank settlements.',
    prompt: 'Which database data model and update invariant prevents negative balances and preserves full financial auditability?',
    options: [
      { id: 'a', text: 'Maintain an append-only **double-entry ledger** (`DEBIT`/`CREDIT` lines summing to 0 per journal) using `NUMERIC`/`BIGINT` minor units, enforce unique `(merchant_id, idempotency_key)`, and guard debits with conditional atomic SQL (`WHERE available_balance >= :amount`).', rationale: 'Immutable double-entry journals preserve exact audit trails while conditional atomic updates prevent concurrent overdrafts.' },
      { id: 'b', text: 'Store balance as a `DOUBLE PRECISION` column updated via non-versioned `account.setBalance(b - amt)` in Java.', rationale: 'Floating-point arithmetic loses pennies and read-modify-write overwrites concurrent transfers.' },
      { id: 'c', text: 'Delete previous transaction rows whenever a refund occurs.', rationale: 'Financial ledgers are strictly append-only; reversals emit new compensating journal lines.' },
      { id: 'd', text: 'Keep wallet balances strictly in browser IndexedDB and sync weekly.', rationale: 'Never trust client state for financial balances.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Double-entry ledger + exact decimal/minor units + atomic non-negative guard.',
    explanation: 'Production payment ledgers combine immutable double-entry postings, exact integer minor units/`BigDecimal`, idempotency keys, and reconciliation jobs.',
    referenceDoc: 'FinTech System Design — Double-Entry Ledger Architecture'
  },
  {
    id: 'qja1-03',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    scenarioContext: 'An analytics SaaS routes heavy `@Transactional(readOnly = true)` dashboard queries to PostgreSQL Read Replicas (200ms typical replication lag). Users report that right after clicking "Create Report" (`POST`), the redirect to `/reports` briefly shows a "Report Not Found" 404!',
    prompt: 'How do you fix this **Read-Your-Own-Writes** replication-lag UX bug without forcing ALL global read traffic back onto the Primary database?',
    options: [
      { id: 'a', text: 'Use short-lived **Primary Stickiness** (e.g., an `afterWrite` token/cookie for ~2s routing that user’s immediate reads to Primary) OR return the newly created DTO directly from `POST` to seed React Query cache.', rationale: 'Targeted post-write primary routing (or optimistic cache seeding) keeps 99% of reads on replicas while eliminating post-mutation 404 flashes.' },
      { id: 'b', text: 'Decommission all Read Replicas permanently.', rationale: 'Re-saturates Primary with heavy reporting reads.' },
      { id: 'c', text: 'Add `Thread.sleep(2000)` before returning HTTP 201 on every `POST`.', rationale: 'Degrades write latency artificially and pins Tomcat threads.' },
      { id: 'd', text: 'Lower PostgreSQL isolation to `READ UNCOMMITTED`.', rationale: 'Replica lag is WAL async streaming delay across servers, unrelated to local isolation level.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Mitigating Read Replica lag selectively per writer session.',
    explanation: 'Seeding TanStack Query’s cache directly from the `201 Created` payload and/or sticky primary routing for 1–2s after a user’s own write preserves replica scalability cleanly.',
    referenceDoc: 'Designing Data-Intensive Applications — Reading Your Own Writes'
  },
  {
    id: 'qja1-04',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-1',
    difficulty: 'Architectural',
    type: 'single',
    prompt: 'When designing a **Multi-Tenant B2B SaaS** serving 400 SMB clients alongside 6 regulated Fortune-50 banks (HIPAA/PCI strict physical isolation), which tenancy architecture fits best?',
    options: [
      { id: 'a', text: '**Hybrid Tiered Tenancy**: shared pooled PostgreSQL + `tenant_id` Row-Level Security (RLS) + per-tenant rate limits for the 400 SMB tenants, and dedicated single-tenant DB/VPC silos for the 6 regulated enterprise banks.', rationale: 'Hybrid tiering balances operational simplicity and unit economics for hundreds of standard tenants while honoring strict enterprise contracts.' },
      { id: 'b', text: 'Provision 406 separate RDS clusters + 406 separate Kubernetes clusters.', rationale: '406 separate clusters crush DevOps teams with schema migration and upgrade sprawl.' },
      { id: 'c', text: 'Put all 406 customers into one shared table with zero `tenant_id` indexing or RLS policies.', rationale: 'Zero isolation risks catastrophic cross-bank data breaches.' },
      { id: 'd', text: 'Keep every tenant in browser `localStorage` only.', rationale: 'Not persistent multi-user cloud storage.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Pragmatic Hybrid Tenancy: Pooled RLS tier + Dedicated Enterprise Silo tier.',
    explanation: 'Recommending Hybrid Tenancy backed by PostgreSQL Row-Level Security (`SET LOCAL app.tenant_id`) and dedicated DB silos for Platinum compliance tiers shows strong enterprise consulting judgment.',
    referenceDoc: 'AWS SaaS Architecture — Pooled vs Silo vs Bridge Multi-Tenancy'
  },
  {
    id: 'qja1-05',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In an **Autocomplete / Global Enterprise Search** pipeline (10M documents) fronted by React + Spring Boot, why should full-text typo-tolerant search route to **OpenSearch / Elasticsearch** synced asynchronously via CDC/Outbox rather than running `LIKE \'%term%\'` on PostgreSQL?',
    options: [
      { id: 'a', text: 'Inverted indexes in OpenSearch support fast fuzzy matching, tokenization/stemming, relevance BM25 scoring, and faceted counts in milliseconds, whereas `LIKE \'%term%\'` forces heavy full-table scans on primary transactional PostgreSQL.', rationale: 'Keep transactional OLTP PostgreSQL isolated from heavy multi-facet full-text search load (and note PostgreSQL `pg_trgm`/`tsvector` suffices nicely when dataset is small <500k rows!).' },
      { id: 'b', text: 'OpenSearch provides ACID financial foreign keys across tables.', rationale: 'OpenSearch is an eventual-consistency search engine, NOT an ACID ledger primary.' },
      { id: 'c', text: 'PostgreSQL forbids `LIKE` syntax.', rationale: 'PostgreSQL supports `LIKE` and even `tsvector`/`pg_trgm`, though dedicated search engines scale better for complex multi-facet BM25 workloads.' },
      { id: 'd', text: 'React reads OpenSearch directly without auth.', rationale: 'Route searches through Spring Boot APIs applying caller tenant/ACL filters!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Dedicated inverted search engine (when needed) vs simpler Postgres `pg_trgm`/`tsvector` when smaller.',
    explanation: 'Always highlight the scale threshold: use PostgreSQL `tsvector` + GIN / `pg_trgm` for modest datasets to avoid extra infrastructure, and introduce CDC-synced OpenSearch/Elasticsearch when faceted relevance scoring & scale demand it.',
    referenceDoc: 'System Design — Search Architecture & CQRS Sync'
  },
  {
    id: 'qja1-06',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-1',
    difficulty: 'Architectural',
    type: 'single',
    scenarioContext: 'An enterprise team needs a **Distributed Unique ID Generator** producing 64-bit time-ordered numeric IDs (`long`) across 50 Spring Boot microservices without coordinating a central PostgreSQL `SEQUENCE` bottleneck.',
    prompt: 'Which ID architecture generates monotonic, sortable, zero-coordination unique IDs at 100k+ IDs/sec?',
    options: [
      { id: 'a', text: '**Snowflake IDs / TSID / UUIDv7**: encoding a leading millisecond timestamp + worker/node ID + per-ms sequence counter, keeping B-Tree index inserts sequential without single-DB sequence contention.', rationale: 'TSID (`64-bit` Java `long`) and UUIDv7 (`128-bit`) deliver distributed generation AND sequential B-Tree cache locality.' },
      { id: 'b', text: '`Math.random()` cast to `int`.', rationale: '32-bit random ints collide immediately under Birthday Paradox (`~65k` rows!).' },
      { id: 'c', text: 'A single centralized `MAX(id) + 1` query across all 50 services.', rationale: 'Serialized contention bottleneck + race condition.' },
      { id: 'd', text: 'Random UUIDv4 stored as 36-byte `VARCHAR` primary keys everywhere.', rationale: 'UUIDv4 scatters B-Tree pages randomly across disk and bloats secondary indexes compared to 64-bit TSID or 16-byte binary UUIDv7.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Distributed uniqueness + chronological B-Tree index locality (Snowflake / TSID / UUIDv7).',
    explanation: 'Watch out for **NTP clock backward skew** in Snowflake generators (pause/reject briefly or reserve sequence bits) and prefer TSID (`BIGINT`) or native 16-byte `UUIDv7` over random string UUIDv4.',
    referenceDoc: 'System Design — Snowflake, TSID & UUIDv7 ID Generation'
  },
  {
    id: 'qja1-07',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When designing a **Notification Service** dispatching Email (SMTP/SES), Push (FCM/APNs), and SMS (Twilio) for 50M users, why should the architecture split ingestion from **per-channel Kafka/SQS worker queues**?',
    options: [
      { id: 'a', text: 'Isolates slow/rate-limited channels (SMS vendor throttling) from blocking instant transactional OTP emails or push notifications, enables per-channel retries/DLTs, and supports user preference filtering cleanly.', rationale: 'Channel isolation prevents one degraded downstream provider from delaying unrelated urgent alerts.' },
      { id: 'b', text: 'Sends all SMS, Push, and Email synchronously in one REST call inside the checkout thread.', rationale: 'Blocks checkout on flaky telecom gateways!' },
      { id: 'c', text: 'Disables user unsubscribe preferences.', rationale: 'Preference checks execute cleanly before per-channel dispatch.' },
      { id: 'd', text: 'Merges Push and SMS into one SMTP header.', rationale: 'Incompatible delivery protocols.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Decoupled ingestion + per-channel bulkheading & priority queues (OTP vs marketing).',
    explanation: 'Separate both **by channel** (Email vs SMS vs Push) AND **by priority** (OTP security alerts vs bulk marketing campaigns) so a 1M-user newsletter never delays a 2FA OTP!',
    referenceDoc: 'System Design — Notification System Architecture'
  },
  {
    id: 'qja1-08',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In distributed caching & storage partitioning, what problem does **Consistent Hashing with Virtual Nodes** solve over simple `hash(key) % N`?',
    options: [
      { id: 'a', text: 'When a cache shard joins or fails (`N -> N-1`), simple modulo `hash % N` remaps nearly **~90% of all keys** causing a massive DB stampede; Consistent Hashing remaps only `~1/N` keys, and virtual nodes balance uneven physical key skew.', rationale: 'Crucial for Redis Cluster sharding, distributed caches, and sticky routing.' },
      { id: 'b', text: 'Consistent Hashing encrypts passwords using bcrypt.', rationale: 'Partition ring routing, not password cryptography.' },
      { id: 'c', text: '`hash % N` moves 0 keys when adding servers.', rationale: '`hash % N` invalidates almost every key placement when `N` changes!' },
      { id: 'd', text: 'Virtual nodes duplicate every key onto all servers simultaneously.', rationale: 'Virtual nodes map ring tokens to assign even key ranges—replication factor is configured separately.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Minimizing key movement (`O(K/N)`) during cluster scaling/failover + smoothing skew via vnodes.',
    explanation: 'Consistent hashing with virtual nodes keeps shard redistribution minimal during autoscaling/node loss and prevents hot-spot ring clustering.',
    referenceDoc: 'System Design Primer — Consistent Hashing & Virtual Nodes'
  },
  {
    id: 'qja1-09',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-1',
    difficulty: 'Architectural',
    type: 'single',
    prompt: 'When designing a **Real-Time Collaborative / Live Order Tracking** dashboard with 100,000 concurrent browser connections on Spring Boot, what becomes the scaling bottleneck first on WebSocket / SSE servers, and how do you scale horizontally across pods?',
    options: [
      { id: 'a', text: 'Each connected browser holds an open socket pinned to ONE specific Spring pod (`Pod A`), so events arriving on `Pod B` must broadcast via **Redis Pub/Sub / Kafka** fan-out to whichever pod holds that user’s live socket—plus tune OS file descriptors (`ulimit -n`), heap per socket, and edge connection limits.', rationale: 'Stateless REST scales trivially; stateful WebSocket/SSE tiers require a shared pub/sub backplane (`Redis Pub/Sub` or Kafka) across pods.' },
      { id: 'b', text: 'TCP allows only 100 WebSockets per AWS account.', rationale: 'Single pods handle tens of thousands of sockets once file descriptors (`nofile`) and non-blocking I/O are tuned; cross-pod message routing is the distributed design hurdle.' },
      { id: 'c', text: 'Store raw `WebSocketSession` Java objects directly inside PostgreSQL BLOBs.', rationale: 'OS socket file descriptors cannot serialize across processes into a database!' },
      { id: 'd', text: 'Use blocking JDBC calls synchronously inside every WebSocket heartbeats.', rationale: 'Stalls Netty/Tomcat connection threads.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Stateful live socket pods + shared Pub/Sub backplane (`Redis Pub/Sub` / Kafka) for cross-pod delivery.',
    explanation: 'Always pair horizontally scaled WebSocket/SSE gateways with a fast pub/sub message bus (`Redis Pub/Sub` for ephemeral UI pushes, Kafka/DB for durable history catch-up on reconnect).',
    referenceDoc: 'System Design — Scaling WebSockets & SSE Horizontally'
  },
  {
    id: 'qja1-10',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When performing **Back-of-the-Envelope Capacity Estimation** in a 45-minute Deloitte HLD round for an API handling **10 million daily active users** averaging **20 requests/day** with **10:1 read/write ratio**, roughly what average vs peak QPS should you size for?',
    options: [
      { id: 'a', text: '`200M req / 86,400s ≈ 2,300 avg RPS` (~2,100 read / ~210 write RPS) and **3x–5x peak burst (`~7,000–12,000 peak RPS`)**—never size strictly for flat 24-hour averages!', rationale: 'Estimating average (`total / ~10^5 sec`), read/write split, and 3x–5x diurnal peak drives realistic pod count, DB replicas, and Redis sizing.' },
      { id: 'b', text: '200 million RPS continuously.', rationale: 'Confuses daily total requests (`200M/day`) with per-second QPS (`200M / 86,400`).' },
      { id: 'c', text: 'Size strictly for 2,300 RPS with zero burst headroom.', rationale: 'Real traffic spikes sharply during business hours / campaigns (`3x–5x`).' },
      { id: 'd', text: 'Skip throughput estimates completely.', rationale: 'Quick arithmetic justifies whether 1 Postgres primary suffices (`~200 write RPS` = easy!) vs sharding.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Use `86,400s ≈ 10^5 seconds` shortcut + 3x–5x peak multiplier.',
    explanation: 'Noticing that `~210 write RPS` fits comfortably on ONE well-indexed PostgreSQL primary (saving pointless premature DB sharding!) while `10,000 peak read RPS` benefits from Redis + Read Replicas instantly impresses consulting panels.',
    referenceDoc: 'System Design Interview — Back-of-the-Envelope Math'
  },
  {
    id: 'qja1-11',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In an **Image / Media Upload Pipeline** (React browser -> Cloud Storage -> Spring Boot backend), why should files upload via **Pre-Signed S3 / Azure SAS URLs** rather than streaming gigabytes through Spring Boot Tomcat pods?',
    options: [
      { id: 'a', text: 'Spring Boot validates auth/quota fast and returns a short-lived pre-signed S3 `PUT` URL so the browser uploads heavy bytes directly to S3 edge servers—keeping Spring Tomcat threads and pod bandwidth completely free!', rationale: 'Direct-to-object-store pre-signed uploads cut backend ingress/egress double-hopping and memory overhead dramatically.' },
      { id: 'b', text: 'Pre-signed URLs make files public to the entire Internet permanently.', rationale: 'URLs carry short expiry signatures (`e.g. 5 min`), strict `Content-Length` / MIME constraints, and keep the bucket 100% private.' },
      { id: 'c', text: 'S3 executes Spring Security `@PreAuthorize` Java annotations natively.', rationale: 'Spring Boot authorizes the user FIRST before minting the scoped short-lived pre-signed URL.' },
      { id: 'd', text: 'Browsers cannot PUT binary blobs directly to S3.', rationale: 'Pre-signed direct browser uploads with CORS configured on S3 are standard cloud architecture.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Keep Spring Boot as the lightweight control plane; offload heavy bytes directly to S3/Blob.',
    explanation: 'Pair direct S3 pre-signed uploads with an S3 Event -> SQS -> malware scan / thumbnail Lambda/worker pipeline before marking the attachment `ACTIVE` in PostgreSQL.',
    referenceDoc: 'AWS Architecture — Direct S3 Pre-Signed Upload Pattern'
  },
  {
    id: 'qja1-12',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-1',
    difficulty: 'Core',
    type: 'single',
    prompt: 'In **CAP & PACELC** theorem terms, what explicit trade-off do enterprise architects make when picking **PostgreSQL (Primary + Async Read Replica)** vs **DynamoDB / Cassandra** for an Order Payment Ledger vs a High-Write IoT Telemetry Stream?',
    options: [
      { id: 'a', text: 'Payment Ledgers prioritize strong Consistency (`CP`/ACID) over unbounded partition-write availability (PostgreSQL Primary); massive geo-distributed IoT telemetry/shopping carts can trade eventual consistency (`AP`/`PA/EL`) for ultra-high write availability.', rationale: 'Matching data stores explicitly to consistency vs latency/availability SLAs beats one-size-fits-all dogmas.' },
      { id: 'b', text: 'CAP proves you can achieve 100% Consistency, 100% Availability, and Partition Tolerance simultaneously.', rationale: 'Under a network Partition (`P`), distributed systems MUST trade off Consistency (`C`) vs Availability (`A`).' },
      { id: 'c', text: 'Cassandra uses strict ACID multi-table foreign keys.', rationale: 'Cassandra targets AP/tunable high-write availability without relational joins.' },
      { id: 'd', text: 'PostgreSQL loses consistency on local single-node writes.', rationale: 'Single primary PostgreSQL preserves strict ACID consistency.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Match workload invariants: Financial Ledger (`CP`/ACID) vs High-Volume Telemetry (`AP`/Eventual).',
    explanation: 'Remember **PACELC**: *if Partition -> A vs C; Else -> Latency vs Consistency*—explaining why even without partitions, synchronous multi-region commits add cross-continent latency.',
    referenceDoc: 'CAP & PACELC Theorem in Enterprise System Design'
  },
  {
    id: 'qja1-13',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When designing a **URL Shortener** or **Document Share Link** platform, how should short codes (`bit.ly/3xK9qP`) be generated cleanly to avoid predictable sequential enumeration AND handle billions of links without collisions?',
    options: [
      { id: 'a', text: 'Encode a high-throughput distributed unique sequence/TSID (or pre-allocated Zookeeper/DB key range blocks) using **Base62** (optionally shuffled/HMAC-obfuscated) rather than truncating MD5 hashes with retry loops.', rationale: 'Unique range/counter + Base62 guarantees zero collisions with `O(1)` writes, and shuffling/HMAC prevents sequential guessing (`id+1`).' },
      { id: 'b', text: 'Expose plain auto-increment `1, 2, 3` in the short URL.', rationale: 'Exposes business growth metrics and allows trivial scraping of every shared link (`id+1`).' },
      { id: 'c', text: 'Randomly pick 4 lowercase letters and skip uniqueness checks.', rationale: '`26^4 = 456k` collides catastrophically!' },
      { id: 'd', text: 'Run `COUNT(*) + 1` inside a table lock on every creation.', rationale: 'Horrible write bottleneck.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Collision-free Base62 range allocation + anti-enumeration obfuscation + Redis cache on redirects.',
    explanation: 'Pair Base62 non-guessable unique ranges with Redis caching (`302 Found` if analytics clicks matter vs `301` browser-cached if analytics aren’t tracked per click!).',
    referenceDoc: 'System Design — Base62 URL Shortener & 301 vs 302 Analytics'
  },
  {
    id: 'qja1-14',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-1',
    difficulty: 'Architectural',
    type: 'single',
    prompt: 'Why should an enterprise **GraphQL** or **REST Aggregator BFF** enforce **Query Depth / Complexity Limits** and **DataLoader** batching?',
    options: [
      { id: 'a', text: 'Without **DataLoader**, nested resolvers trigger catastrophic **GraphQL N+1 DB storms**; without **Depth/Cost limits**, malicious clients can submit deeply nested circular queries (`user { friends { friends { ... } } }`) causing instant CPU/DB DoS.', rationale: 'Always pair DataLoader per-request batching/caching with strict max-depth, max-complexity, and persisted-query allowlists.' },
      { id: 'b', text: 'DataLoader turns GraphQL into SOAP XML.', rationale: 'DataLoader batches resolver keys (`IN (...)`) cleanly per request tick.' },
      { id: 'c', text: 'GraphQL automatically limits query nesting to depth 2.', rationale: 'Unconfigured GraphQL servers allow arbitrary deep nesting.' },
      { id: 'd', text: 'HTTP caches all GraphQL `POST` bodies automatically in CDNs.', rationale: 'Standard GraphQL `POST` bypasses HTTP CDN caching unless Persisted Queries over `GET` are used.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Preventing GraphQL N+1 (DataLoader) and nested-query DoS (Depth/Cost/Persisted Queries).',
    explanation: 'Calling out DataLoader N+1 mitigation, query complexity caps, and `POST` CDN caching tradeoffs proves real production awareness when comparing REST BFF vs GraphQL.',
    referenceDoc: 'GraphQL Production Security — DataLoader & Complexity Limiting'
  },
  {
    id: 'qja1-15',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When designing a **Global Multi-Region Active-Active** vs **Active-Passive** Disaster Recovery architecture for a Deloitte enterprise portal (`RTO < 5 min, RPO < 1 min`), what trade-off separates them?',
    options: [
      { id: 'a', text: '**Active-Passive (Warm Standby)** keeps writes strictly single-region (simpler ACID consistency, cross-region async DB replica + Route53 health failover meeting 5-min RTO / <1-min RPO cleanly), whereas **Active-Active** adds cross-region conflict resolution, sequence/replication complexity, and 2x infra cost unless global sub-50ms local-write latency is strictly mandated.', rationale: 'Don’t propose complex multi-region Active-Active writes unless global latency or zero-second RTO strictly demands it!' },
      { id: 'b', text: 'Active-Active automatically eliminates network speed-of-light latency for global synchronous ACID writes.', rationale: 'Speed-of-light cross-ocean synchronous consensus still adds 100–200ms per write!' },
      { id: 'c', text: 'Active-Passive requires zero database replication.', rationale: 'RPO < 1 min requires continuous cross-region DB replication + backup automation.' },
      { id: 'd', text: 'Multi-AZ inside one AWS region protects against an entire AWS region outage.', rationale: 'Availability Zones share regional control planes/weather—true regional DR spans two separate regions (e.g., `us-east-1` + `us-west-2`).' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Multi-AZ (HA) vs Multi-Region Active-Passive vs Active-Active (`RTO`/`RPO` clarity).',
    explanation: 'Clarify `RPO` (max tolerable data loss window) and `RTO` (max recovery time), distinguish Multi-AZ from Multi-Region DR, and regularly test failover game days!',
    referenceDoc: 'AWS Well-Architected — Reliability Pillar (RPO/RTO & DR Strategies)'
  },
  {
    id: 'qja1-16',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In **CDN & Edge Caching** (`CloudFront` / `Cloudflare` + React SPA + Spring Boot APIs), what header configuration stops browsers from caching `index.html` indefinitely while caching Vite hashed JS bundles (`app-a9f8b2.js`) for 1 year?',
    options: [
      { id: 'a', text: 'Serve `index.html` with `Cache-Control: no-cache, must-revalidate` (always revalidated) and serve content-hashed `/assets/*.js` + `.css` with `Cache-Control: public, max-age=31536000, immutable`.', rationale: 'Revalidating tiny `index.html` ensures users immediately discover new deployment chunk hashes while unchanged vendor JS stays cached for a year!' },
      { id: 'b', text: 'Cache `index.html` for `max-age=31536000, immutable` too.', rationale: 'Users stay stuck on stale `index.html` pointing to deleted old JS chunks, breaking the site with 404 chunk errors!' },
      { id: 'c', text: 'Disable caching globally (`no-store`) on all React vendor JS and images.', rationale: 'Forces slow full multi-MB re-downloads on every visit.' },
      { id: 'd', text: 'Cache authenticated `/api/me` user profiles publicly on CloudFront (`public, max-age=86400`).', rationale: 'CRITICAL VULNERABILITY: caching user-specific auth responses in a shared CDN leaks User A’s profile to User B! Personalized APIs must use `Cache-Control: private, no-store`.' }
    ],
    correctOptionIds: ['a'],
    nudge: '`no-cache` on `index.html` + `immutable` 1-year on hashed `/assets/*` + `private, no-store` on PII APIs!',
    explanation: 'Getting `Cache-Control` wrong causes either stale white-screen SPA deploys (`immutable` `index.html`) or catastrophic CDN cross-user PII leaks (`public` on `/api/profile`)!',
    referenceDoc: 'web.dev — HTTP Caching for SPAs & Vite Assets'
  },
  {
    id: 'qja1-17',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d1',
    paperId: 'paper-1',
    difficulty: 'Core',
    type: 'single',
    prompt: 'Why is **Load Shedding** (rejecting lowest-priority requests cleanly at 85%+ queue saturation with `503` before pod memory hits 100%) better than accepting every request into an unbounded backlog?',
    options: [
      { id: 'a', text: 'Unbounded queues raise latency past client timeouts so clients disconnect anyway after wasting full server CPU (**goodput collapses to zero**); Load Shedding keeps healthy core requests fast.', rationale: 'Graceful load shedding protects core checkout/auth flows during 10x traffic surges.' },
      { id: 'b', text: 'Load shedding drops the database.', rationale: 'Rejects excess queued ingress requests cleanly at the gateway/thread pool.' },
      { id: 'c', text: 'Unbounded queues keep latency flat at 10ms.', rationale: 'By Little’s Law (`L = λW`), deep queues multiply latency directly!' },
      { id: 'd', text: 'Load shedding turns `POST` into `GET`.', rationale: 'Never alters HTTP verbs.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Little’s Law (`L = λW`) & preventing retry-timeout cascading collapse.',
    explanation: 'Bound queues (Tomcat `accept-count`, `ArrayBlockingQueue`, Gateway concurrency limits) and prioritize critical endpoints (`checkout`/`login`) over background analytics during saturation.',
    referenceDoc: 'Google SRE Book — Handling Overload & Load Shedding'
  },

  // ja-d2: Cloud, Docker, Kubernetes & CI/CD (13 Qs)
  {
    id: 'qja1-18',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    scenarioContext: 'A Kubernetes Spring Boot pod has `resources.limits.memory: "2Gi"` and `JAVA_TOOL_OPTIONS: "-Xmx1950m"`. Under steady production load, pods suddenly terminate every 2 hours with **`OOMKilled` (Exit Code 137)** yet GC logs show Heap at only 1.5GB.',
    prompt: 'Why did Kubernetes kill the pod, and how do you fix the JVM container configuration?',
    options: [
      { id: 'a', text: 'Container cgroup memory enforces **total RSS** (`Heap + Metaspace + Thread Stacks + CodeCache + Direct Off-Heap`); setting `-Xmx` at 97% leaves zero native headroom! Switch to **`-XX:MaxRAMPercentage=70.0` (or `75.0`)** and leave 25–30% for non-heap memory.', rationale: 'Exit Code 137 = Linux kernel cgroup OOMKill; reserving ~25–30% native headroom prevents non-heap memory from breaching the pod limit.' },
      { id: 'b', text: 'Increase `-Xmx` to `2500m` inside the same `2Gi` pod.', rationale: 'Triggers OOMKill even faster.' },
      { id: 'c', text: 'Exit Code 137 means graceful SIGTERM shutdown.', rationale: 'SIGTERM graceful exit is code `0` or `143`; `137` (`128 + 9`) is uncatchable `SIGKILL` (commonly kernel OOMKiller).' },
      { id: 'd', text: 'Remove Kubernetes `memory.limits` completely.', rationale: 'Unbounded pods can OOM an entire Kubernetes worker node affecting neighbor workloads.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Total pod RSS = Heap + Metaspace + Threads + Direct Buffers; Exit Code `137` = SIGKILL/OOMKill.',
    explanation: 'Remember exact K8s signals: `137` = `128 + 9 (SIGKILL)` usually cgroup OOMKill; set `-XX:MaxRAMPercentage=70-75%` and verify thread counts (`1MB` stack × threads!).',
    referenceDoc: 'Spring Boot on Kubernetes — JVM Container Memory Sizing'
  },
  {
    id: 'qja1-19',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-1',
    difficulty: 'Architectural',
    type: 'single',
    prompt: 'When configuring Kubernetes **Probes** (`startupProbe`, `livenessProbe`, `readinessProbe`) for a Spring Boot 3 microservice using PostgreSQL and Redis:',
    options: [
      { id: 'a', text: 'Keep **`livenessProbe`** (`/actuator/health/liveness`) strictly self-contained (JVM responsive, NO DB/Redis checks!), put DB/Redis checks inside **`readinessProbe`** (`/actuator/health/readiness`), and use **`startupProbe`** for slow-booting JVM warmups.', rationale: 'Putting external DB/Redis checks inside `livenessProbe` causes Kubernetes to restart all healthy pods simultaneously whenever Redis blips!' },
      { id: 'b', text: 'Point both `livenessProbe` and `readinessProbe` at `/actuator/health` including all external partner HTTP checks.', rationale: 'Turns a brief external partner blip into a full cascading pod-restart storm!' },
      { id: 'c', text: 'Delete `readinessProbe` so newly booting pods receive live customer traffic immediately during Spring startup.', rationale: 'Causes HTTP 502 errors during every rolling deployment.' },
      { id: 'd', text: 'Set `livenessProbe` period to `1s` with `timeoutSeconds: 1` and zero startupProbe.', rationale: 'Kills Spring Boot pods mid-startup before `ApplicationContext` finishes initializing!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Restart decision (`liveness`: local deadlock only) vs Traffic routing decision (`readiness`: DB/cache ready).',
    explanation: 'Enabling `management.endpoint.health.probes.enabled=true` in Spring Boot exposes clean `/actuator/health/liveness` and `/actuator/health/readiness` health groups automatically.',
    referenceDoc: 'Kubernetes & Spring Boot — Liveness, Readiness & Startup Probes'
  },
  {
    id: 'qja1-20',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Even with Spring Boot `server.shutdown=graceful`, a deployment still sees a brief burst of `502 Bad Gateway` errors right as old Kubernetes pods terminate. Why does a **`preStop: sleep 5–10s`** lifecycle hook eliminate those 502s?',
    options: [
      { id: 'a', text: 'Endpoint removal (`kube-proxy` / AWS ALB target deregistration) propagates **asynchronously** alongside sending `SIGTERM`; sleeping 5–10s in `preStop` lets the load balancer finish draining traffic AWAY from the terminating pod before Spring stops listening.', rationale: 'Bridges the race condition between Kubernetes sending `SIGTERM` and Ingress/ALB updating routing tables!' },
      { id: 'b', text: '`preStop` forces browsers to retry `POST` payments.', rationale: 'It delays `SIGTERM` delivery inside the pod cleanly while K8s drains endpoints.' },
      { id: 'c', text: '`preStop` runs AFTER the pod container already exited.', rationale: '`preStop` runs synchronously *before* `SIGTERM` reaches PID 1.' },
      { id: 'd', text: '`preStop` scales up PostgreSQL.', rationale: 'Pure pod termination coordination.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Asynchronous endpoint propagation race between `SIGTERM` and Ingress/ALB.',
    explanation: 'Zero-downtime K8s Spring Boot recipe: `readinessProbe` + `preStop: ["sh", "-c", "sleep 8"]` + `server.shutdown=graceful` + `terminationGracePeriodSeconds: 45`.',
    referenceDoc: 'Kubernetes Pod Lifecycle — Zero-Downtime Termination Race'
  },
  {
    id: 'qja1-21',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why do enterprise teams build Spring Boot & React Docker images using **Multi-Stage `Dockerfile`s + Distroless/Minimal Non-Root Runtime + Layered JARs** (`java -Djarmode=tools -jar app.jar extract --layers`)?',
    options: [
      { id: 'a', text: 'Strips Maven/Node build compilers & source tools from prod images (tiny attack surface, fewer CVEs), runs safely as non-root UID, and caches rarely-changing `dependencies/` layers separate from frequent `application/` code layers for blazing CI builds.', rationale: 'Shrinks images from ~900MB JDK+Maven blobs down to ~180MB lean hardened runtimes with fast CI pushes.' },
      { id: 'b', text: 'Allows developers to SSH into containers with `curl` and `gcc` installed in prod.', rationale: 'Production containers should be minimal/distroless and immutable with zero compilers or shells.' },
      { id: 'c', text: 'Disables TLS inside Docker.', rationale: 'Hardens security without altering TLS.' },
      { id: 'd', text: 'Compiles React TypeScript straight into JVM `.jar` bytecode.', rationale: 'Multi-stage React images copy static `dist/` into lean Nginx/CDN origins.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Least-privilege tiny CVE surface + Docker layer caching.',
    explanation: 'Pair multi-stage non-root images (or Cloud Native Buildpacks) with Trivy/ECR vulnerability scanning in CI and `readOnlyRootFilesystem: true` in K8s securityContext.',
    referenceDoc: 'Spring Boot Docker Guide — Multi-Stage & Layered Containers'
  },
  {
    id: 'qja1-22',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-1',
    difficulty: 'Architectural',
    type: 'single',
    scenarioContext: 'An e-commerce database column `users.full_name` must be split into `first_name` and `last_name` with ZERO downtime during a Rolling / Blue-Green Kubernetes rollout where old `v1` pods and new `v2` pods run concurrently.',
    prompt: 'How does **Expand-and-Contract** Flyway migration prevent errors during the deployment window?',
    options: [
      { id: 'a', text: 'Release 1 (**Expand**): add nullable `first_name`/`last_name` columns, have `v2` code dual-write old + new columns while backfilling old rows. Release 2 (**Contract**): drop `full_name` ONLY in a later release after 100% of `v1` pods are retired.', rationale: 'Backward-compatible multi-step schema evolution lets N-1 and N application pods coexist safely AND makes instant rollback safe!' },
      { id: 'b', text: 'Run `ALTER TABLE users DROP COLUMN full_name` inside the `v2` startup Flyway script before rolling out `v2` pods.', rationale: 'Old `v1` pods still handling live traffic immediately crash with SQL `column full_name does not exist`!' },
      { id: 'c', text: 'Take the entire platform offline for 4 hours every Tuesday.', rationale: 'Defeats zero-downtime deployment requirements.' },
      { id: 'd', text: 'Disable Flyway and edit production columns manually in pgAdmin.', rationale: 'Manual unversioned DB edits drift across environments and break auditability.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Safe `v1` + `v2` coexistence + instant rollback compatibility.',
    explanation: 'Never couple destructive `DROP/RENAME` DDL with code rollouts in one deployment—Expand-and-Contract makes both rolling updates and emergency rollbacks safe.',
    referenceDoc: 'Evolutionary Database Design — Expand & Contract Migrations'
  },
  {
    id: 'qja1-23',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Compare **Blue-Green Deployment** vs **Canary Deployment** in enterprise AWS/Kubernetes rollouts.',
    options: [
      { id: 'a', text: '**Blue-Green** runs two full identical stacks (`Blue` live, `Green` verified then switched via router for instant whole-fleet cutover/rollback); **Canary** shifts incremental slices (`5% -> 25% -> 100%`) monitoring real error/latency metrics before global exposure.', rationale: 'Use Canary whenever blast radius on subtle functional/latency regressions must stay small; both require backward-compatible DB schemas!' },
      { id: 'b', text: 'Blue-Green requires zero extra compute capacity during switch.', rationale: 'Blue-Green temporarily needs 2x fleet compute while both colors run.' },
      { id: 'c', text: 'Canary deletes the old `v1` version before testing `v2`.', rationale: 'Both keep `v1` active for immediate rollback.' },
      { id: 'd', text: 'Neither works with Kubernetes.', rationale: 'Argo Rollouts / ALB weighted target groups implement both natively.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Instant full swap (`Blue-Green`) vs progressive blast-radius validation (`Canary`).',
    explanation: 'Pair automated Canary metrics (Argo Rollouts checking Prometheus 5xx & P99 latency) with Feature Flags (`LaunchDarkly` / `Unleash`) to decouple deployment from feature release!',
    referenceDoc: 'Progressive Delivery — Blue-Green, Canary & Feature Flags'
  },
  {
    id: 'qja1-24',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Kubernetes **Horizontal Pod Autoscaler (HPA)**, why do teams sometimes set **Kafka Consumer Lag / Custom Queue Depth** (via KEDA) or **Latency/RPS** triggers alongside basic `CPU > 70%` for I/O-heavy Spring Boot pods?',
    options: [
      { id: 'a', text: 'I/O-bound microservices waiting on external HTTP APIs or Kafka queues can saturate Tomcat threads/lag heavily while CPU sits at only 25%—preventing CPU-only HPA from ever scaling out!', rationale: 'KEDA scales worker pods cleanly on Kafka consumer lag or SQS queue depth while custom metrics scale web APIs on active RPS/threads.' },
      { id: 'b', text: 'CPU HPA deletes Kubernetes Deployments above 70%.', rationale: 'CPU HPA works great for CPU-bound pods, just misses pure I/O wait bottlenecks.' },
      { id: 'c', text: 'KEDA forces all pods onto 1 node.', rationale: 'Pod Topology Spread Constraints balance nodes cleanly.' },
      { id: 'd', text: 'Setting `requests.cpu` equal to `0` speeds HPA scaling.', rationale: 'HPA percentage math divides usage by `resources.requests.cpu`—missing `requests` breaks HPA completely!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'I/O-bound bottlenecks have low CPU yet high queue lag / thread saturation (KEDA!).',
    explanation: 'Also always define Kubernetes `PodDisruptionBudget` (`minAvailable` / `maxUnavailable`) and `topologySpreadConstraints` across AZs so node upgrades never drop all replicas simultaneously.',
    referenceDoc: 'Kubernetes HPA & KEDA — Scaling Event-Driven Consumers'
  },
  {
    id: 'qja1-25',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-1',
    difficulty: 'Core',
    type: 'single',
    prompt: 'Why should GitHub Actions / Jenkins pipelines deploying Java/React apps to AWS use **OIDC Federated Short-Lived Role Assumption** (`aws-actions/configure-aws-credentials`) instead of static `AWS_ACCESS_KEY_ID` + `AWS_SECRET_ACCESS_KEY` secrets?',
    options: [
      { id: 'a', text: 'Eliminates long-lived static IAM keys that leak or go unrotated; CI exchanges a short-lived signed OIDC JWT scoped strictly to `repo:org/app:ref:refs/heads/main` for temporary AWS STS credentials.', rationale: 'OIDC federation gives zero-static-secret, repo-and-branch-scoped temporary access.' },
      { id: 'b', text: 'OIDC skips all IAM permissions and grants `AdministratorAccess` globally.', rationale: 'Enforces tightly scoped IAM trust policies matching specific repos/branches.' },
      { id: 'c', text: 'Static IAM keys expire every 5 minutes automatically.', rationale: 'Static keys remain valid indefinitely until manually rotated.' },
      { id: 'd', text: 'OIDC runs builds locally on developer laptops.', rationale: 'Executes cleanly on ephemeral CI runners.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Zero static cloud credentials in CI/CD pipelines.',
    explanation: 'OIDC Workload Identity Federation (GitHub Actions -> AWS STS / Azure Entra ID / GCP Workload Identity) is standard Big-4 enterprise DevSecOps hygiene.',
    referenceDoc: 'GitHub Docs & AWS IAM — OIDC Federation for CI/CD'
  },
  {
    id: 'qja1-26',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In an enterprise **CI/CD Quality Gate**, which layered sequence prevents broken security vulnerabilities, N+1 regressions, and build drift from reaching production?',
    options: [
      { id: 'a', text: 'PR Gate: `oxlint`/Checkstyle + unit/slice tests (`@WebMvcTest`, Vitest+RTL) + Testcontainers Postgres/Kafka integration suite -> SAST (`SonarQube`) & Secret scanning (`Gitleaks`) + Trivy image CVE scan -> Immutable artifact promotion (`dev -> staging -> prod` same container digest!).', rationale: 'Building ONCE and promoting the exact verified immutable container digest by SHA (never rebuilding per env!) guarantees staging == prod parity.' },
      { id: 'b', text: 'Rebuild separate JARs from `main` separately for Dev, QA, and Prod.', rationale: 'Rebuilding per environment invites subtle dependency drift between what QA tested and what Prod runs.' },
      { id: 'c', text: 'Run tests manually on Friday evenings after deploying.', rationale: 'Automated pre-merge PR gates catch failures immediately.' },
      { id: 'd', text: 'Skip SonarQube/Trivy whenever deadlines feel tight.', rationale: 'Bypassing security/lint gates creates compounding Sev-1 outages.' }
    ],
    correctOptionIds: ['a'],
    nudge: '"Build once, promote immutable digest" + automated SAST/SCA/Container/Testcontainers gates.',
    explanation: 'Promote immutable signed Docker digests (`@sha256:...`, not mutable `:latest` tags!) cleanly across environments parameterized only by externalized ConfigMaps/Secrets.',
    referenceDoc: 'DevSecOps Best Practices — Artifact Promotion & CI Gates'
  },
  {
    id: 'qja1-27',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why should Kubernetes `Deployment` manifests NEVER specify `image: my-registry/order-svc:latest` with `imagePullPolicy: IfNotPresent`?',
    options: [
      { id: 'a', text: '`:latest` breaks reproducibility and clean rollbacks (two nodes can pull different code under the same tag!); always pin immutable SemVer/Git-SHA tags or SHA256 image digests.', rationale: 'Mutable tags (`:latest`, `:prod`) ruin auditability and break deterministic rollbacks.' },
      { id: 'b', text: 'Kubernetes forbids Docker Hub pulls.', rationale: 'Tag mutability and reproducibility are the operational hazards.' },
      { id: 'c', text: '`:latest` forces Spring Boot into `dev` profile.', rationale: 'Spring profiles come from env vars, not image tags.' },
      { id: 'd', text: 'Image digests expire after 24 hours.', rationale: 'Content-addressable SHA256 digests are permanently immutable.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Immutable Git-SHA / Digest pinning vs mutable `:latest` drift.',
    explanation: 'Pin exact image digests or unique build tags in GitOps (`ArgoCD` / `Flux`) manifests so every pod across every node runs identical verified bits.',
    referenceDoc: 'Kubernetes Best Practices — Immutable Image Tags'
  },
  {
    id: 'qja1-28',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When hosting a multi-region **React SPA** cleanly in AWS alongside Spring Boot ECS/EKS microservices, what edge topology gives lowest latency and simplest security?',
    options: [
      { id: 'a', text: 'Host static React assets in a **private S3 bucket fronted by CloudFront OAC (Origin Access Control)**, and route `/api/**` cleanly via CloudFront or API Gateway/ALB to the Spring Boot BFF/ECS/EKS cluster under one same-site HTTPS origin.', rationale: 'Single same-origin domain routing (`app.client.com` -> static S3 + `/api` -> ALB/BFF) removes CORS preflight overhead and simplifies strict `SameSite` HttpOnly cookies!' },
      { id: 'b', text: 'Serve static React JS files by bundling them inside every backend Spring microservice JAR across 12 services.', rationale: 'Couples frontend deployments to backend restarts and wastes Spring threads serving static assets.' },
      { id: 'c', text: 'Make the S3 bucket completely public with `s3:PutObject` enabled globally.', rationale: 'Allows anyone on the Internet to overwrite your React JS bundle!' },
      { id: 'd', text: 'Run `npm run dev` Vite server in production ECS.', rationale: 'Never run dev servers in prod; serve optimized production `vite build` bundles.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Private S3 + CloudFront OAC for React static assets + unified `/api/*` routing to BFF.',
    explanation: 'Unified origin routing via CloudFront/Ingress makes `HttpOnly SameSite=Lax` BFF cookies effortless, eliminates CORS `OPTIONS` round-trips, and serves UI bundles globally from CDN edge POPs.',
    referenceDoc: 'AWS CloudFront + S3 OAC + API Origin Routing'
  },
  {
    id: 'qja1-29',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-1',
    difficulty: 'Core',
    type: 'single',
    prompt: 'In **Terraform Infrastructure-as-Code (IaC)** for enterprise cloud environments, why MUST `terraform.tfstate` be stored in a remote encrypted backend (e.g., S3 + native state locking / DynamoDB) rather than local laptops or Git commits?',
    options: [
      { id: 'a', text: '`.tfstate` contains sensitive resource metadata/credentials and must enforce **atomic state locking** so two engineers/CI runs applying changes concurrently never corrupt live cloud infrastructure.', rationale: 'Remote encrypted state with locking prevents destructive concurrent `terraform apply` conflicts and keeps state safe from Git exposure.' },
      { id: 'b', text: 'Terraform disables AWS APIs when state is remote.', rationale: 'Remote state is Terraform’s recommended team workflow.' },
      { id: 'c', text: 'Git merges conflicting `.tfstate` JSON cleanly without corruption.', rationale: 'Manual Git merges on `.tfstate` routinely orphan or destroy cloud resources.' },
      { id: 'd', text: 'Remote state eliminates the need for `terraform plan`.', rationale: 'Always review `terraform plan` cleanly in PRs before `apply`.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Concurrency locking + encryption + sensitive values inside `.tfstate`.',
    explanation: 'Pair remote encrypted state locking with PR-time `terraform plan` outputs and isolated environment workspaces/state files (`dev`/`staging`/`prod`).',
    referenceDoc: 'HashiCorp Terraform — Remote State & Locking'
  },
  {
    id: 'qja1-30',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d2',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What happens in Spring Boot + AWS **Kubernetes** if a team stores session/cache state locally in Tomcat `HttpSession` memory without sticky sessions or Redis?',
    options: [
      { id: 'a', text: 'Round-robin load balancing sends Request 1 to `Pod A` and Request 2 to `Pod B`, which has no session—forcing random user logouts and failing zero-downtime rolling restarts! Externalize state cleanly to **Spring Session + Redis** or stateless JWT/BFF.', rationale: '12-Factor processes are strictly share-nothing stateless; externalize sessions to Redis or stateless tokens.' },
      { id: 'b', text: 'Tomcat automatically syncs all sessions via multicast inside AWS VPCs.', rationale: 'Cloud VPCs do not support multicast and stateful cluster replication doesn’t scale cleanly on K8s.' },
      { id: 'c', text: 'Kubernetes pauses scaling whenever `HttpSession` exists.', rationale: 'Kubernetes routes/replaces pods regardless.' },
      { id: 'd', text: 'Browser cookies replicate pod memory automatically.', rationale: 'Only an opaque session ID travels in cookies unless externalized to Redis (or encrypted cookie state).' }
    ],
    correctOptionIds: ['a'],
    nudge: '12-Factor Stateless Processes (`Spring Session Data Redis` vs local Tomcat memory).',
    explanation: 'Externalizing BFF/web sessions into Redis (`spring-session-data-redis`) makes pod horizontal scaling and rolling restarts completely seamless.',
    referenceDoc: '12-Factor App — Stateless Processes & Spring Session Redis'
  },

  // ja-d3: Enterprise Security, OAuth2/OIDC & Compliance (11 Qs)
  {
    id: 'qja1-31',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-1',
    difficulty: 'Architectural',
    type: 'single',
    prompt: 'In OAuth 2.1, why was the **Implicit Flow (`response_type=token`)** completely removed in favor of **Authorization Code + PKCE (`code_challenge`, `S256`)** (and confidential BFFs for high-security React apps)?',
    options: [
      { id: 'a', text: 'Implicit Flow returned raw access tokens directly inside browser URL `#fragment` history/logs with zero client proof; Authorization Code + PKCE prevents authorization code interception via `code_verifier` SHA-256 cryptographic proof.', rationale: 'Never recommend Implicit Flow in interviews—always specify Authorization Code + PKCE (and BFF `HttpOnly` cookies for sensitive enterprise SPAs).' },
      { id: 'b', text: 'PKCE removes HTTPS requirements on OAuth redirects.', rationale: 'Strict HTTPS redirect URI exact-matching remains mandatory.' },
      { id: 'c', text: 'Implicit Flow supported refresh tokens too generously.', rationale: 'Implicit Flow wasn’t even supposed to issue refresh tokens cleanly; URL fragment token exposure was the core flaw.' },
      { id: 'd', text: 'PKCE runs inside SQL stored procedures.', rationale: 'PKCE binds the client initiating login to the client exchanging the authorization code.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'OAuth 2.1 security upgrade: Authorization Code + PKCE (`S256`).',
    explanation: 'Explain PKCE succinctly: client generates random `code_verifier`, sends `S256` hashed `code_challenge` on `/authorize`, and proves possession of raw `code_verifier` on `/token` exchange.',
    referenceDoc: 'IETF OAuth 2.1 Draft & RFC 7636 (PKCE)'
  },
  {
    id: 'qja1-32',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What security gap occurs when a Spring Boot microservice inspects JWT claims with Base64 decoding (`new String(Base64.decode(payload))`) WITHOUT cryptographic signature, **`iss`**, **`aud`**, and **`exp`** validation via `JwtDecoder`?',
    options: [
      { id: 'a', text: 'Any attacker can forge an arbitrary JSON payload (`"sub": "admin", "roles": ["ADMIN"]`) with `alg: "none"` or bogus signatures and achieve complete authentication bypass!', rationale: 'Always delegate verification to `NimbusJwtDecoder` / Spring Security OAuth2 Resource Server checking JWKS signatures, `iss`, `aud`, and `exp`!' },
      { id: 'b', text: 'Base64 throws errors on uppercase JSON keys.', rationale: 'Forging claims directly is the critical vulnerability.' },
      { id: 'c', text: 'JWTs automatically encrypt payloads with AES-256 so attackers cannot read them.', rationale: 'Standard JWS JWTs are **signed, NOT encrypted** (anyone can Base64-decode claims—never put secrets/SSNs inside plain JWT payloads!).' },
      { id: 'd', text: 'Browsers verify JWT signatures automatically before sending.', rationale: 'Servers MUST verify signatures cryptographically.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Signed != Encrypted, plus mandatory `sig` + `iss` + `aud` + `exp` validation!',
    explanation: 'Recall both rules: (1) JWTs are signed (JWS), NOT encrypted—don’t put PII secrets inside them; (2) validate signature (`JWKS`), `iss`, `aud` (stops cross-app token confusion!), and `exp`.',
    referenceDoc: 'RFC 8725 — JSON Web Token Best Current Practices'
  },
  {
    id: 'qja1-33',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In **OWASP API Security Top 10**, why is checking ONLY `@PreAuthorize("hasRole(\'USER\')")` on `GET /api/v1/documents/{docId}` insufficient against **API1: BOLA / IDOR**?',
    options: [
      { id: 'a', text: 'Role checks prove User A has `ROLE_USER`, NOT that User A owns `docId=999`! Always bind queries or verify resource ownership against authenticated JWT `sub`/`tenant_id` (`docRepo.findByIdAndOwnerId(docId, principalSub)`).', rationale: 'BOLA/IDOR is the #1 real-world API vulnerability—always enforce object-level tenant/owner predicates.' },
      { id: 'b', text: 'Using UUIDv4 instead of sequential integers fixes BOLA completely by itself.', rationale: 'Random UUIDs reduce simple scraping yet DO NOT replace real server authorization if a UUID leaks via logs, Referer headers, or shared URLs!' },
      { id: 'c', text: 'Spring Security automatically inspects JPA `owner_id` columns on every table.', rationale: 'Resource ownership checks must be enforced explicitly in your service/repository or Row-Level Security.' },
      { id: 'd', text: 'HTTPS blocks BOLA attacks automatically.', rationale: 'Valid authenticated users still send valid HTTPS requests for neighbor IDs.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Role AuthZ (`ROLE_USER`) != Object Ownership AuthZ (`owner_id == jwt.sub`).',
    explanation: 'Pair `@PreAuthorize` / custom `PermissionEvaluator` or query-scoped `findByIdAndTenantId(...)` + PostgreSQL RLS to close BOLA/IDOR permanently.',
    referenceDoc: 'OWASP API Security Top 10 — API1: Broken Object Level Authorization'
  },
  {
    id: 'qja1-34',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'An enterprise feature lets admins configure a custom webhook URL (`https://hooks.client.com/events`) that Spring Boot’s `RestClient` fetches asynchronously. An attacker submits `http://169.254.169.254/latest/meta-data/iam/security-credentials/`. What vulnerability is this, and how do you defend against it?',
    options: [
      { id: 'a', text: '**Server-Side Request Forgery (SSRF)**: restrict protocols strictly to `https`, disable HTTP redirects, resolve DNS and reject private/loopback/link-local CIDRs (`169.254.0.0/16`, `10.0.0.0/8`, `127.0.0.0/8`), enforce IMDSv2 on EC2, and route outbound webhooks through an isolated egress proxy.', rationale: 'Blocking redirects + DNS-resolved private IPs + isolated egress + AWS IMDSv2 (requiring session PUT headers) stops cloud metadata theft.' },
      { id: 'b', text: 'Check only `url.startsWith("https://")` in React UI.', rationale: 'Attackers bypass React via `curl` OR return an HTTP 302 redirect from `https://evil.com` -> `http://169.254.169.254/...` OR use DNS rebinding (`evil.com` -> `127.0.0.1`)!' },
      { id: 'c', text: 'Block only the literal string `"169.254.169.254"` before DNS lookup.', rationale: 'Trivially bypassed via hex/decimal IP `http://2852039166/` or DNS A-record pointing to `169.254.169.254`!' },
      { id: 'd', text: 'XSS (Cross-Site Scripting).', rationale: 'Tricking the backend server into making internal network calls is **SSRF**.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'OWASP API7 SSRF + Cloud Metadata (`169.254.169.254`) + Redirect/DNS-rebinding bypasses!',
    explanation: 'Remember that simple `url.contains("169.254")` regexes fail against redirects and DNS aliases; enforce IMDSv2 on cloud nodes AND block private/link-local resolved IPs at a hardened egress proxy/socket layer.',
    referenceDoc: 'OWASP SSRF Prevention Cheat Sheet'
  },
  {
    id: 'qja1-35',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When securing **Service-to-Service (East-West)** traffic inside a financial Kubernetes microservices cluster, how do **mTLS** (Istio/Linkerd) and **OAuth2 `client_credentials` / JWT propagation** complement each other?',
    options: [
      { id: 'a', text: '**mTLS** verifies cryptographic workload pod identity (`SPIFFE`) and encrypts East-West traffic automatically at the transport mesh layer, while **OAuth2 JWTs / scopes** convey *who* the end-user/calling service is and fine-grained method authorization at the application layer.', rationale: 'Zero-trust defense-in-depth pairs workload identity (mTLS) with user/service claim authorization (JWT).' },
      { id: 'b', text: 'mTLS makes user-level RBAC inside controllers unnecessary.', rationale: 'Workload mTLS proves *Pod A called Pod B*, NOT whether User Alice has `ROLE_ADMIN`!' },
      { id: 'c', text: 'Using internal VPC private IPs means East-West encryption is banned.', rationale: 'Zero-trust architectures encrypt internal East-West hops too.' },
      { id: 'd', text: 'OAuth2 `client_credentials` embeds user passwords inside certificates.', rationale: '`client_credentials` authenticates service clients directly cleanly.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Workload transport identity (`mTLS`) vs end-user/scope authorization (`JWT`).',
    explanation: 'Zero-Trust Deloitte BFSI architectures verify both service workload identity (`mTLS` with automatic short-lived cert rotation) and fine-grained OAuth2 JWT authorization.',
    referenceDoc: 'NIST Zero Trust Architecture — Service Mesh mTLS + JWT'
  },
  {
    id: 'qja1-36',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-1',
    difficulty: 'Core',
    type: 'single',
    prompt: 'Under **GDPR ("Right to be Forgotten") & HIPAA Audit Logs**, if an enterprise maintains immutable Kafka/Postgres audit trails yet must erase a customer’s PII upon deletion request, what cryptographic pattern reconciles immutability with erasure?',
    options: [
      { id: 'a', text: '**Crypto-Shredding**: encrypt each user’s sensitive PII fields using a dedicated per-user Data Encryption Key (DEK) stored in KMS/Key Vault; deleting the user’s DEK renders all historical archived/immutable copies permanently unreadable!', rationale: 'Crypto-shredding preserves immutable financial/audit ledger integrity while achieving GDPR irreversible erasure across backups and Kafka logs.' },
      { id: 'b', text: 'Re-write 500 compressed S3 Glacier tape backups by hand daily.', rationale: 'Unfeasible across immutable cold backups and Kafka logs.' },
      { id: 'c', text: 'Refuse GDPR erasure requests permanently.', rationale: 'Violates statutory privacy compliance.' },
      { id: 'd', text: 'Base64-encode PII in logs.', rationale: 'Base64 is trivial encoding, not encryption!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Per-subject encryption keys + deleting the key renders immutable archives unreadable.',
    explanation: 'Crypto-shredding (combined with keeping raw PII out of application logs and keeping only anonymized IDs in metrics) solves immutable audit logs vs GDPR erasure cleanly.',
    referenceDoc: 'Enterprise Privacy Architecture — Crypto-Shredding Pattern'
  },
  {
    id: 'qja1-37',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What HTTP security response headers should your BFF / CloudFront / Spring Security setup emit on every HTML & API response for defense-in-depth?',
    options: [
      { id: 'a', text: '`Strict-Transport-Security` (HSTS), `X-Content-Type-Options: nosniff`, `Content-Security-Policy` (`frame-ancestors \'none\'` / anti-clickjacking), and `Referrer-Policy: strict-origin-when-cross-origin`.', rationale: 'Spring Security sets sensible defaults (`nosniff`, `X-Frame-Options: DENY`, HSTS on HTTPS, `Cache-Control: no-cache` for API responses)—add strong CSP and Referrer-Policy at BFF/CDN.' },
      { id: 'b', text: '`X-Powered-By: SpringBoot 3.2 Java 21` and `Server: Apache/2.4`.', rationale: 'Fingerprinting headers help attackers target known CVEs; suppress `Server` / `X-Powered-By` headers.' },
      { id: 'c', text: '`Access-Control-Allow-Origin: *` with `Allow-Credentials: true`.', rationale: 'Invalid and unsafe CORS pairing.' },
      { id: 'd', text: '`X-XSS-Protection: 1; mode=block` alone with no CSP.', rationale: 'Deprecated legacy IE header; modern browsers require strong `Content-Security-Policy`.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'HSTS, `nosniff`, CSP `frame-ancestors`, and hiding server banner headers.',
    explanation: 'Verify security headers automatically in CI/Dast (`OWASP ZAP`) so static CloudFront SPA origins emit the exact same hardened CSP/HSTS/nosniff headers as Spring Security.',
    referenceDoc: 'OWASP Secure Headers Project'
  },
  {
    id: 'qja1-38',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When designing **MFA Step-Up Authentication** before sensitive actions (changing wire-transfer IBANs or deleting a production tenant) inside an already-logged-in session, how does Spring/OAuth2 handle it cleanly?',
    options: [
      { id: 'a', text: 'Require recent strong authentication (`acr` / `amr` MFA claim + fresh `auth_time` within 5 minutes) on the step-up sensitive endpoint, triggering an OIDC `acr_values` / `max_age=300` re-challenge if stale.', rationale: 'Step-up auth keeps everyday browsing frictionless while demanding fresh MFA proof for irreversible high-risk mutations.' },
      { id: 'b', text: 'Re-check only whether a 12-hour-old session cookie exists.', rationale: 'Hijacked idle sessions could drain funds without fresh MFA.' },
      { id: 'c', text: 'Ask for the user’s DOB inside a GET query string.', rationale: 'Weak knowledge check and leaks PII into URL/access logs.' },
      { id: 'd', text: 'Force MFA on every pagination `GET` scroll click.', rationale: 'Destroys UX unnecessarily.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'OIDC `acr` (Authentication Context Class Reference) & `auth_time` freshness.',
    explanation: 'Inspecting `acr` and `auth_time` claims inside high-risk backend handlers prevents idle-session takeover from performing irreversible financial changes.',
    referenceDoc: 'OpenID Connect Core — Step-Up Auth (acr_values & max_age)'
  },
  {
    id: 'qja1-39',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What vulnerability happens if a Spring Boot password-reset feature generates reset tokens using `java.util.Random` (or base64 of `userId + timestamp`) rather than **`SecureRandom`** hashed in DB?',
    options: [
      { id: 'a', text: 'Predictable `java.util.Random` LCG seeds or timestamp hashes can be guessed by attackers to take over ANY user account—and storing raw reset tokens plaintext in DB leaks active tokens on read-only DB dumps; generate >=128-bit `SecureRandom` tokens, store only their **SHA-256 hash**, enforce short TTL (15m), and make them single-use!', rationale: 'Predictable tokens break password reset completely; hashing tokens at rest protects against SQLi/backup leaks.' },
      { id: 'b', text: '`SecureRandom` tokens expire automatically inside PostgreSQL.', rationale: 'Enforce explicit `expires_at` + single-use `used_at` columns in DB.' },
      { id: 'c', text: 'Timestamps never collide across seconds.', rationale: 'Easily brute-forced within a narrow window.' },
      { id: 'd', text: 'Passwords reset tokens must be 4 numeric digits with no rate limit.', rationale: '4 digits with no lockout cracks in <1 second.' }
    ],
    correctOptionIds: ['a'],
    nudge: '`SecureRandom` entropy + store SHA-256 hash in DB + short TTL + single-use.',
    explanation: 'Treat password reset links and API keys like passwords at rest: generate with `SecureRandom` (256 bits) and store `SHA-256(token)` in the database rather than plaintext.',
    referenceDoc: 'OWASP Forgot Password & API Key Storage Cheat Sheet'
  },
  {
    id: 'qja1-40',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-1',
    difficulty: 'Core',
    type: 'single',
    prompt: 'Why should an organization rotate **Database Credentials** and **JWT Signing Keys (`JWKS`)** cleanly without restarting or logging out active users abruptly?',
    options: [
      { id: 'a', text: 'Rotate **JWT keys** using overlapping multi-key **`JWKS`** (`kid` Key ID header selecting active/previous public keys until old tokens expire); rotate **DB credentials** using dual-user / alternating secrets (`AWS Secrets Manager` + reloadable datasource or short-lived IAM RDS DB tokens).', rationale: 'Dual/overlapping key windows make security rotation seamless with zero customer disruption.' },
      { id: 'b', text: 'Delete all old signing keys immediately so every active user session crashes cleanly at midnight.', rationale: 'Overlapping public keys in `JWKS` keep valid already-issued tokens working until natural expiry.' },
      { id: 'c', text: 'Never rotate production secrets after initial launch.', rationale: 'Compliance frameworks (SOC 2 / PCI-DSS) mandate periodic secret rotation.' },
      { id: 'd', text: 'Hardcode two passwords in `README.md`.', rationale: 'Never commit secrets.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Graceful zero-downtime key rotation (`JWKS kid` overlap + dual DB secret rotation).',
    explanation: 'Publish new public key into `JWKS` ahead of signing with it, and keep the old public key in `JWKS` until max JWT TTL elapses.',
    referenceDoc: 'Enterprise Secrets & JWKS Zero-Downtime Rotation'
  },
  {
    id: 'qja1-41',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d3',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'How does **Envelope Encryption** with Cloud KMS (AWS KMS / Azure Key Vault) encrypt 50GB customer documents or PII payloads fast without hitting KMS API payload limits (4KB)?',
    options: [
      { id: 'a', text: 'Generate a local random **Data Encryption Key (DEK)** via KMS `GenerateDataKey`, encrypt the large data locally in-memory using fast AES-256-GCM with that DEK, store the KMS-encrypted DEK blob alongside the ciphertext, and clear plaintext DEK bytes from memory.', rationale: 'Envelope encryption combines fast local AES-GCM throughput with centralized KMS root-key custody and audit trails.' },
      { id: 'b', text: 'Send 50GB files synchronously over HTTP to AWS KMS `Encrypt` byte-by-byte.', rationale: 'KMS `Encrypt` accepts max 4KB payloads directly!' },
      { id: 'c', text: 'Use Base64 instead of AES.', rationale: 'Base64 provides zero confidentiality.' },
      { id: 'd', text: 'Hardcode one global AES key in React `App.tsx`.', rationale: 'Leaks the encryption key to every browser visitor.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Local AES-GCM DEK wrapped by KMS KEK (`Envelope Encryption`).',
    explanation: 'Envelope Encryption (S3 SSE-KMS or application-level field encryption via Tink/AWS Encryption SDK) keeps root Key Encryption Keys (KEKs) inside hardware HSM/KMS cleanly.',
    referenceDoc: 'AWS KMS Docs — Envelope Encryption Pattern'
  },

  // ja-d4: Observability, Production Debugging & Testing Pyramid (10 Qs)
  {
    id: 'qja1-42',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-1',
    difficulty: 'Architectural',
    type: 'single',
    scenarioContext: 'A SRE team notices Prometheus server RAM exploding to 64GB and crashing after a Spring Boot release added custom Micrometer metrics.',
    prompt: 'Which code review line inside the new release caused the Prometheus **Cardinality Explosion**?',
    options: [
      { id: 'a', text: '`Counter.builder("orders.processed").tag("orderId", order.getId().toString()).tag("userId", user.getId())...` (unbounded high-cardinality IDs inside metric tags!).', rationale: 'Prometheus creates a separate time-series per unique tag combination—NEVER put unbounded IDs (`orderId`, `userId`, raw URL paths with UUIDs!) in metric tags; use traces/logs for high-cardinality IDs.' },
      { id: 'b', text: '`Counter.builder("orders.processed").tag("status", "PAID").tag("region", "US")`', rationale: 'Bounded low-cardinality tags (`status`, `region`, templated `uri="/api/orders/{id}"`) are healthy.' },
      { id: 'c', text: 'Adding `MDC.put("traceId", traceId)` to Logback.', rationale: 'Structured logs & OpenTelemetry traces handle high-cardinality `traceId`/`orderId` cleanly without exploding Prometheus!' },
      { id: 'd', text: 'Using `Timer` instead of `Counter`.', rationale: '`Timer` with low-cardinality tags is standard RED telemetry.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Metrics (`low cardinality`: route/status) vs Logs & Traces (`high cardinality`: userId/orderId/traceId).',
    explanation: 'Observability pillar rule: put unbounded IDs (`userId`, `orderId`, `traceId`) into **Logs** and **Traces**, and keep **Metric** labels strictly low-cardinality (note also: never bypass `uri` template tags with raw un-templated URLs containing UUIDs!).',
    referenceDoc: 'Prometheus & Micrometer — Avoiding Metric Cardinality Bombs'
  },
  {
    id: 'qja1-43',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In Spring Boot 3 Observability, what does **`micrometer-tracing-bridge-otel`** automatically inject into `RestClient`, `WebClient`, and `KafkaTemplate` messages so distributed traces span end-to-end?',
    options: [
      { id: 'a', text: 'W3C **`traceparent`** headers (carrying `traceId` and `parentSpanId`) plus automatic Logback MDC `traceId`/`spanId` population.', rationale: 'W3C Trace Context unifies traces seamlessly from React/Edge Gateway -> Spring MVC -> Kafka consumers -> downstream APIs.' },
      { id: 'b', text: 'Replaces JWT signatures inside Authorization headers.', rationale: 'Auth headers stay untouched.' },
      { id: 'c', text: 'Adds SQL query plans inside browser cookies.', rationale: 'Never leaks internal DB plans to client cookies.' },
      { id: 'd', text: 'Logs full credit card PAN numbers into Jaeger.', rationale: 'PII must always be excluded from span attributes.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'W3C `traceparent` + Micrometer Tracing + MDC correlation.',
    explanation: 'Configure `management.tracing.sampling.probability` thoughtfully (e.g., `1.0` in staging, tail-based sampling or `0.1` + 100% error/slow capture in high-QPS prod via OpenTelemetry Collector).',
    referenceDoc: 'Spring Boot 3 Docs — Micrometer Tracing & OpenTelemetry'
  },
  {
    id: 'qja1-44',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why are **P95 and P99 Latency Percentiles** (paired with **Histogram buckets**) dramatically more useful than **Average Latency** in API SLA alerts?',
    options: [
      { id: 'a', text: 'Averages hide severe tail-latency pain: 95% fast cached hits (10ms) + 5% hanging 8-second DB lock timeouts average a deceptive ~400ms while 1 in 20 checkouts fails!', rationale: 'Tracking P95/P99 histograms (and **Apdex / Error Budget Burn Rate** SLOs) exposes tail degradation immediately.' },
      { id: 'b', text: 'Prometheus averages cannot handle decimals.', rationale: 'Averages mathematically wash out tail spikes.' },
      { id: 'c', text: 'P99 measures CPU temperature.', rationale: 'Measures the 99th percentile fastest-to-slowest request duration.' },
      { id: 'd', text: 'Averages require distributed tracing.', rationale: 'Both compute from `Timer` metrics.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Remember also: never average pre-computed P99s across 10 pods—aggregate raw Prometheus `histogram_quantile(0.99, sum(rate(..._bucket[5m])) by (le))`!',
    explanation: 'Use PromQL `histogram_quantile` over summed `_bucket` series (with `management.metrics.distribution.percentiles-histogram.http.server.requests=true`) rather than averaging client-side percentiles across pods!',
    referenceDoc: 'SRE Observability — RED Metrics & Histogram Quantiles'
  },
  {
    id: 'qja1-45',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When troubleshooting a production **Slow Response / Thread Starvation** incident in Spring Boot, how do you tell from a `jcmd <pid> Thread.print` thread dump whether the bottleneck is **JVM CPU/GC**, **Java Synchronized Lock Contention**, or **Slow Downstream I/O / DB**?',
    options: [
      { id: 'a', text: 'Many Tomcat threads stuck in **`BLOCKED (on object monitor)`** point to a Java `synchronized` lock bottleneck; threads stuck in **`RUNNABLE` inside `SocketInputStream.read` / `PgStream.receive`** point to slow external DB/HTTP latency.', rationale: 'Reading thread states (`BLOCKED` vs `WAITING` on Hikari `getConnection` vs `RUNNABLE` on network socket reads) pinpoints root causes in 60 seconds.' },
      { id: 'b', text: 'Thread dumps show only React TypeScript stack frames.', rationale: 'Shows exact JVM Java method frames and lock owners.' },
      { id: 'c', text: '`WAITING` inside `HikariPool.getConnection` always means Java GC hung.', rationale: 'Waiting inside `HikariPool.getConnection` specifically shows DB connection pool exhaustion!' },
      { id: 'd', text: 'Thread dumps require restarting the pod first.', rationale: '`jcmd Thread.print` runs live in milliseconds.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Interpreting `BLOCKED` (lock) vs `WAITING on HikariPool` (DB exhaustion) vs socket `RUNNABLE` (slow I/O).',
    explanation: 'Taking 2–3 thread dumps 5 seconds apart reveals whether threads are frozen on the same monitor/socket or progressing cleanly.',
    referenceDoc: 'JVM Production Triage — Reading Thread Dumps'
  },
  {
    id: 'qja1-46',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'Why should **SLOs & Multi-Window Error Budget Burn Alerts** replace naive static `if (5xx > 1 for 10 seconds) -> PagerDuty` alerts for sustainable 24/7 consulting ops?',
    options: [
      { id: 'a', text: 'Eliminates 3 AM alert fatigue on harmless single-packet blips while paging immediately when sustained error/latency burn threatens the monthly **99.9% Error Budget**.', rationale: 'Google SRE Error Budget burn-rate alerting catches real customer-impacting degradations fast without burning out on-call engineers.' },
      { id: 'b', text: 'Disables monitoring completely on weekends.', rationale: 'Alerts still fire 24/7 when real SLO budget burns rapidly.' },
      { id: 'c', text: 'Allows 50% downtime under 99.9% SLA.', rationale: '99.9% allows only ~43 minutes/month total downtime budget.' },
      { id: 'd', text: 'Removes PagerDuty escalation chains.', rationale: 'Improves signal-to-noise ratio of PagerDuty escalations.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Alert on customer-visible symptoms & SLO burn rate, not noisy transient CPU/single-blip thresholds.',
    explanation: 'Pair actionable SLO burn-rate pages with crisp Runbooks linking directly to Kibana/Grafana dashboards filtered by route and `traceId`.',
    referenceDoc: 'Google SRE Workbook — Alerting on SLOs & Error Budgets'
  },
  {
    id: 'qja1-47',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-1',
    difficulty: 'Core',
    type: 'single',
    prompt: 'In the **Testing Pyramid / Testing Trophy** for Java + React full-stack delivery, what makes **Testcontainers** (`PostgreSQLContainer`, `KafkaContainer`) vastly more trustworthy than H2 in-memory DBs in CI?',
    options: [
      { id: 'a', text: 'Executes authentic Flyway migrations, PostgreSQL JSONB/locking/`SKIP LOCKED`/window queries, and real Kafka broker configs in ephemeral Docker containers—catching SQL dialect bugs before staging!', rationale: 'H2 passes broken PostgreSQL queries cleanly and fails on real Postgres syntax (`DISTINCT ON`, `ON CONFLICT`, `JSONB`).' },
      { id: 'b', text: 'Testcontainers mocks JDBC connections in memory without Docker.', rationale: 'Testcontainers runs real engine Docker images via Docker/Testcontainers Cloud.' },
      { id: 'c', text: 'H2 executes faster and tests exact PostgreSQL MVCC deadlock semantics.', rationale: 'H2 uses completely different locking and SQL parser semantics.' },
      { id: 'd', text: 'Testcontainers removes unit tests completely.', rationale: 'Complements ultra-fast JUnit 5 domain unit tests (`~60%`) and `@WebMvcTest` slices.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Authentic DB/Kafka parity in CI (`Testcontainers` + `@ServiceConnection`) vs fragile H2.',
    explanation: 'Share singleton Testcontainers across integration test classes (`AbstractIntegrationTest`) so container startup happens once (~2–4s) for the whole CI suite.',
    referenceDoc: 'Testcontainers + Spring Boot 3 Integration Testing'
  },
  {
    id: 'qja1-48',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When mocking external vendor HTTP APIs (Stripe/Twilio) in Spring Boot integration tests, what makes **WireMock** superior to mocking your `StripeRestClient` Java interface with `@MockitoBean` inside end-to-end tests?',
    options: [
      { id: 'a', text: 'WireMock runs a real local HTTP server verifying your actual `RestClient` URL paths, TLS/headers, Jackson serialization, timeouts, and Resilience4j CircuitBreaker behavior end-to-end.', rationale: 'Mockito stubs skip testing HTTP serialization, timeout configuration, and status-code error decoders!' },
      { id: 'b', text: 'WireMock makes live credit-card charges on production Stripe.', rationale: 'WireMock intercepts localhost stubs with zero external calls.' },
      { id: 'c', text: 'Mockito tests Jackson `@JsonProperty` formatting on real HTTP payloads.', rationale: 'Mocking at the Java method boundary bypasses HTTP encoding/headers completely.' },
      { id: 'd', text: 'WireMock converts Java into React JSX.', rationale: 'WireMock is an HTTP wire-level mock server.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Testing real HTTP serialization, timeouts, and Resilience4j circuit breaking over the wire.',
    explanation: 'Combine JUnit + Mockito for pure business rules, `@DataJpaTest` + Testcontainers for persistence, and WireMock (`@WireMockTest`) for outbound REST resilience/timeout suites.',
    referenceDoc: 'Spring Testing — WireMock for External HTTP Clients'
  },
  {
    id: 'qja1-49',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'In React end-to-end (**Playwright / Cypress**) CI pipelines, what eliminates 90% of **"Flaky E2E Test"** failures cleanly?',
    options: [
      { id: 'a', text: 'Replace arbitrary `sleep(2000)` waits with Playwright’s auto-waiting role/label locators (`getByRole`), test isolated seeded data per worker (no shared static test user collisions!), and keep E2E focused strictly on critical money/auth journeys while unit/RTL+MSW tests cover edge permutations.', rationale: 'Arbitrary sleeps, shared mutable DB test state, and bloated 500-case E2E suites create flaky slow CI bottlenecks.' },
      { id: 'b', text: 'Increase every `sleep()` to `15000ms` and re-run failing pipelines 5 times silently.', rationale: 'Masks race bugs and bloats CI to 45+ minutes.' },
      { id: 'c', text: 'Run 1,000 E2E Playwright tests against production live data.', rationale: 'Pollutes live production databases and causes outage noise.' },
      { id: 'd', text: 'Delete all RTL/Vitest component tests.', rationale: 'Fast Vitest + RTL + MSW tests handle 80% of UI edge cases deterministically in seconds.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Auto-waiting locators + isolated test state + lean E2E smoke scope.',
    explanation: 'Follow the Testing Trophy: TypeScript + ESLint static checks -> Unit + RTL/MSW component tests + Spring `@WebMvcTest`/Testcontainers -> thin deterministic Playwright critical-path E2E.',
    referenceDoc: 'Playwright Best Practices — Eliminating E2E Flakiness'
  },
  {
    id: 'qja1-50',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'What happens in JUnit 5 if a test relies on **execution order of methods** (`@Test a_create()` then `@Test b_update()`) sharing mutable static fields?',
    options: [
      { id: 'a', text: 'Creates brittle **Test Coupling**: running `b_update` individually in an IDE or parallel CI runner fails unpredictably; keep every unit/integration test 100% independent with clean setup (`@BeforeEach` / test builders).', rationale: 'Independent tests parallelize cleanly across CI cores and stay reliable when filtered individually.' },
      { id: 'b', text: 'JUnit 5 guarantees alphabetical execution always.', rationale: 'JUnit 5 intentionally uses deterministic-yet-non-alphabetical hashing unless overridden, specifically to expose coupled tests!' },
      { id: 'c', text: 'Static mutable state cleans up automatically between `@Test` methods.', rationale: 'Only per-method instances recreate by default (`PER_METHOD`); `static` fields persist across tests!' },
      { id: 'd', text: 'Parallel JUnit automatically synchronizes shared mutable database rows.', rationale: 'Parallel tests sharing static rows collide cleanly unless isolated.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Test Isolation principle (`FIRST`: Fast, Independent, Repeatable, Self-Validating, Timely).',
    explanation: 'Keep every test self-contained with its own factory fixtures so running any single test or parallelizing across workers succeeds reliably.',
    referenceDoc: 'Modern JUnit 5 — Test Independence & Isolation'
  },
  {
    id: 'qja1-51',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d4',
    paperId: 'paper-1',
    difficulty: 'Core',
    type: 'single',
    prompt: 'What does **JaCoCo / Vitest Coverage** tell you accurately—and what **trap** catches teams enforcing rigid `95% line coverage` targets without mutation/assertion quality reviews?',
    options: [
      { id: 'a', text: 'Coverage proves which lines *executed*, NOT whether meaningful assertions verified edge cases (100% coverage with zero `assertEquals` tests nothing!); pair reasonable coverage gates (~75–85% on core domain logic) with **PR assertion quality checks** and mutation testing (PITest) on critical financial engines.', rationale: 'Gaming high line-coverage metrics produces shallow tests skipping boundary assertions and error paths.' },
      { id: 'b', text: '95% coverage guarantees zero production bugs.', rationale: 'Tests without strong boundary assertions still miss null/race/concurrency bugs.' },
      { id: 'c', text: 'Coverage tracks Kubernetes pod memory.', rationale: 'Measures executed code lines/branches during test suites.' },
      { id: 'd', text: 'PITest deletes untested classes in prod.', rationale: 'PITest injects tiny test mutants (`>` -> `>=`) offline in CI to verify tests actually fail when logic breaks!' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Branch/line execution vs assertion strength (PITest mutation testing on critical logic).',
    explanation: 'Focus high test rigor on domain calculations, security/AuthZ guards, and state transitions rather than chasing meaningless coverage numbers on trivial Lombok/record getters.',
    referenceDoc: 'Clean Testing — Beyond Blind Coverage Targets'
  },

  // ja-d5: Deloitte Managerial, Agile & Consulting Rounds (9 Qs)
  {
    id: 'qja1-52',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    scenarioContext: 'In a Deloitte Managerial round, the interviewer asks: "Tell me about a time you disagreed with your Lead Architect or Client Stakeholder on a technical approach."',
    prompt: 'Which response structure demonstrates 5-YOE Senior Consultant maturity?',
    options: [
      { id: 'a', text: 'Use **STAR**: explain the specific trade-off objectively (e.g., Kafka vs simpler Postgres SKIP LOCKED queue for 5k/day jobs), build a quick spike/benchmark showing cost/complexity impact, align respectfully on shared business goals, and share the measurable outcome (even noting what you learned if their constraint prevailed!).', rationale: 'Consulting panels evaluate data-driven persuasion, ego-free collaboration, and commitment once a team decision is made ("disagree and commit").' },
      { id: 'b', text: 'Explain how you argued loudly that their idea was outdated garbage and ignored their decision in code.', rationale: 'Red flag for toxic collaboration and client delivery risk.' },
      { id: 'c', text: 'Say "I never disagree with senior folks—I just implement whatever Jira says silently."', rationale: 'At 5 YOE, Deloitte expects proactive technical judgment and risk flagging, not passive order-taking.' },
      { id: 'd', text: 'Give a vague 10-second answer saying "we talked about microservices and agreed".', rationale: 'Lacks concrete Situation, personal Action, technical trade-offs, and quantified Result.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Data-backed disagreement -> alignment -> "disagree and commit" + quantified result.',
    explanation: 'Frame technical disagreements around **evidence and client outcomes** (latency, cloud TCO, maintenance risk, schedule), never personal ego.',
    referenceDoc: 'Deloitte Senior Consultant Interview Playbook — STAR Conflict & Persuasion'
  },
  {
    id: 'qja1-53',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-1',
    difficulty: 'Architectural',
    type: 'single',
    scenarioContext: 'Two days before an enterprise UAT release, a client VP asks your squad to add a brand-new multi-currency tax rule engine across Checkout API + React UI without moving the UAT launch date.',
    prompt: 'How should a 5-YOE technical lead handle this late scope change cleanly with the Client & Engagement Manager?',
    options: [
      { id: 'a', text: 'Quantify the true effort & risk transparently (DB migration + tax edge-case QA + regression scope), propose delivering core UAT scope on-time safely while prioritizing multi-currency tax into Fast-Follow Sprint N+1 behind a feature flag (or adjusting UAT date/staffing explicitly).', rationale: 'Protecting quality gates while offering constructive phased options exemplifies consulting ownership.' },
      { id: 'b', text: 'Say "Yes, easy!" without estimating, skip unit/security tests, and work 36 hours straight hoping nothing breaks.', rationale: 'Creates Sev-1 UAT/production outages and erodes client trust.' },
      { id: 'c', text: 'Simply reject the client’s feature flatly saying "Not in the sprint, talk to PMO next quarter."', rationale: 'Overly rigid; consulting balances empathy with transparent impact trade-offs.' },
      { id: 'd', text: 'Add it only in React UI CSS without updating Spring Boot billing calculations.', rationale: 'Corrupts financial data.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Iron Triangle trade-offs (Scope / Time / Quality) — protect Quality, offer phased Feature-Flagged options.',
    explanation: 'Never silently absorb unestimated critical scope by cutting QA/security testing; present clear options, risks, and Phase-2 mitigation.',
    referenceDoc: 'Consulting Delivery — Managing Scope Creep & Quality Gates'
  },
  {
    id: 'qja1-54',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When interviewing for a **5-YOE Full Stack Lead** role at Deloitte, what separates **constructive senior code reviews** from nitpicky PR bottlenecks?',
    options: [
      { id: 'a', text: 'Automate style/formatting (`oxlint`/`Checkstyle`/`Prettier`) in CI so human reviews focus on correctness, concurrency/SQL N+1 traps, security/IDOR, error handling, and clear naming—distinguishing **blocking** issues from optional `[nit]` suggestions and explaining the *why*.', rationale: 'High-leverage code reviews elevate junior teammates’ engineering intuition while shipping features quickly.' },
      { id: 'b', text: 'Leave 40 nitpick comments about spacing while missing an `@Transactional` self-invocation bug and unindexed query.', rationale: 'Automation should catch spacing; senior engineers catch architectural/correctness hazards.' },
      { id: 'c', text: 'Approve every 2,000-line PR with `"LGTM"` in 3 seconds.', rationale: 'Rubber-stamping lets Sev-1 defects enter `main`.' },
      { id: 'd', text: 'Rewrite the teammate’s entire PR yourself silently without explaining what changed.', rationale: 'Prevents mentorship and team growth.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Automate bikeshedding -> focus human review on risk/correctness -> coach with clear rationale.',
    explanation: 'Share a concrete example in behavioral rounds: e.g., catching an N+1 / missing `@PreAuthorize` in PR review AND adding an automated Testcontainers/lint check so the team avoids it permanently.',
    referenceDoc: 'Google Engineering Practices — Code Review & Mentorship'
  },
  {
    id: 'qja1-55',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'During a **Blameless Postmortem** after a Sev-1 production outage caused by a missing Flyway index / bad feature rollout, what outcome makes Deloitte & SRE leadership confident in your ownership?',
    options: [
      { id: 'a', text: 'Document timeline objectively (detection -> mitigation/rollback -> root cause without blaming individuals), quantify customer impact, and ship **concrete systemic action items with owners & dates** (canary SLO rollback, automated `EXPLAIN`/query-count CI gate, runbook).', rationale: 'Blameless postmortems turn human slips into automated systemic guardrails.' },
      { id: 'b', text: 'Identify the single junior developer who ran `git push` and restrict their Git permissions.', rationale: 'Blaming individuals hides broken pipeline/review/canary safeguards.' },
      { id: 'c', text: 'Close the incident ticket once pods restart without investigating root cause.', rationale: 'Guarantees the exact outage recurs.' },
      { id: 'd', text: 'Hide outage metrics from the client engagement summary.', rationale: 'Transparency paired with concrete remediation builds lasting client trust.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Restore fast -> Blameless Root Cause -> Systemic automated prevention.',
    explanation: 'Be ready with your strongest real Sev-1 incident STAR story highlighting calm triage, fast mitigation (rollback/feature flag), root-cause analysis, and permanent safeguards.',
    referenceDoc: 'Google SRE — Blameless Postmortem Culture'
  },
  {
    id: 'qja1-56',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    scenarioContext: 'A non-technical Deloitte Client Director asks: *"Why should we spend 2 sprints refactoring tech debt on our Spring Boot checkout instead of shipping 4 new UI screens?"*',
    prompt: 'How should you respond as a 5-YOE technical lead so the business leader sees clear ROI?',
    options: [
      { id: 'a', text: 'Translate tech debt into **business KPIs**: explain how current N+1/Hikari bottlenecks cause ~8% checkout timeouts costing $X/month and slow every new UI screen down 2x, then propose **incremental Boy-Scout refactoring** + targeted 20% capacity alongside feature delivery.', rationale: 'Executives fund business outcomes (conversion, outage risk, future feature velocity), not abstract "code cleanliness".' },
      { id: 'b', text: 'Insist on stopping all product features for 6 months until 100% of legacy classes use Java 21.', rationale: 'Business stakeholders reject unmeasured zero-feature freezes.' },
      { id: 'c', text: 'Explain JPA `HibernateException` L1 session internals deeply without business framing.', rationale: 'Deep jargon loses non-technical client stakeholders.' },
      { id: 'd', text: 'Skip refactoring permanently until the database crashes completely.', rationale: 'Ignoring structural bottlenecks slows teams to a halt.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Speak business risk, conversion SLA, and delivery speed—not pure technical jargon.',
    explanation: 'Framing technical investments in terms of SLA reliability, cloud savings, and faster future sprint velocity is the hallmark of a consulting Senior Consultant / Lead.',
    referenceDoc: 'Staff / Consulting Communication — Quantifying Tech Debt to Business Stakeholders'
  },
  {
    id: 'qja1-57',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-1',
    difficulty: 'Core',
    type: 'single',
    prompt: 'How do **Architecture Decision Records (ADRs)** add high value on multi-squad Deloitte consulting engagements where contractors or client staff rotate every 6–12 months?',
    options: [
      { id: 'a', text: 'Capture lightweight 1-page markdown docs right in Git (`Context -> Decision -> Alternatives Rejected -> Consequences`) so future teams understand *why* Postgres Outbox or BFF cookies were chosen before undoing hard-won safeguards.', rationale: 'Versioned lightweight ADRs preserve architectural reasoning without 80-page stale Word docs.' },
      { id: 'b', text: 'Replace all automated integration tests.', rationale: 'Documentation complements automated tests cleanly.' },
      { id: 'c', text: 'Lock architecture permanently so no improvements can ever happen later.', rationale: 'ADRs can be explicitly `Superseded by ADR-012` cleanly as constraints evolve.' },
      { id: 'd', text: 'Generate REST controllers automatically from prose.', rationale: 'OpenAPI handles codegen; ADRs record architectural trade-offs.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Context + Decision + Alternatives Considered + Consequences stored alongside code.',
    explanation: 'Referencing ADRs naturally during System Design and Managerial interviews signals disciplined enterprise consulting practice.',
    referenceDoc: 'Michael Nygard — Architecture Decision Records (ADRs)'
  },
  {
    id: 'qja1-58',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'When onboarding onto a legacy unfamiliar codebase in a new Deloitte client engagement with tight deadlines and sparse docs, what structured first-week approach delivers fastest clarity safely?',
    options: [
      { id: 'a', text: 'Verify local build/test execution first, trace 2–3 core revenue APIs end-to-end (React route -> Controller -> Service -> DB schema/migrations -> CI pipeline), inspect recent incidents/PRs, and document an architecture map + quick-win improvements.', rationale: 'End-to-end vertical slicing plus CI/incident inspection beats passively reading 400 random files.' },
      { id: 'b', text: 'Immediately refactor the authentication module on Day 2 before reading tests.', rationale: 'Blind rewrites break undocumented production invariants.' },
      { id: 'c', text: 'Wait 3 weeks passively asking colleagues to explain every class line-by-line.', rationale: 'Self-driven vertical tracing respects senior teammates’ time while surfacing smart targeted questions.' },
      { id: 'd', text: 'Delete failing existing unit tests so the build turns green.', rationale: 'Never delete failing tests without diagnosing the invariant.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Vertical end-to-end path tracing + CI/schema/incident inspection.',
    explanation: 'Interviewers frequently ask *"How do you ramp up on a brand-new complex client system?"*—describe tracing critical flows end-to-end through tests, schemas, logs, and deploy pipelines.',
    referenceDoc: 'Consulting Engineering — Rapid System Discovery Playbook'
  },
  {
    id: 'qja1-59',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-1',
    difficulty: 'Applied',
    type: 'single',
    prompt: 'At 5 years of experience, how do you **estimate complex full-stack features** accurately during Sprint Grooming when external APIs or React edge states contain unknowns?',
    options: [
      { id: 'a', text: 'Break stories vertically into thin deliverable slices, isolate high-risk unknowns into a time-boxed **1–2 day Technical Spike** before locking dates, and explicitly factor API contract alignment, testing (Testcontainers/RTL), monitoring, and rollout flags.', rationale: 'Accounting for integration, observability, tests, and unknowns avoids classic "coding took 2 days, prod hardening took 8 days" misses.' },
      { id: 'b', text: 'Estimate strictly happy-path coding hours (`4 hours`) and ignore testing, migrations, and PR reviews.', rationale: 'Chronically underestimates real production readiness by 3x–4x.' },
      { id: 'c', text: 'Double every number silently without clarifying edge cases.', rationale: 'Blind padding hides real uncertainty; time-boxed spikes + crisp assumptions build trust.' },
      { id: 'd', text: 'Commit immediately to arbitrary deadlines before inspecting legacy schemas.', rationale: 'Always review existing constraints before firm commitments.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Vertical slicing + time-boxed Spikes + full Definition of Done (tests, migrations, telemetry).',
    explanation: 'Deloitte leads explicitly test whether your estimates include Expand-Contract DB migrations, security AuthZ, Testcontainers/RTL tests, and observability—not just happy-path code.',
    referenceDoc: 'Agile Engineering — Realistic Vertical Estimation & Spikes'
  },
  {
    id: 'qja1-60',
    trackId: 'JFS-ARCH',
    domainId: 'ja-d5',
    paperId: 'paper-1',
    difficulty: 'Core',
    type: 'single',
    prompt: 'When asked at the end of a Deloitte interview: *"What questions do you have for us?"*, which question signals genuine 5-YOE engineering & consulting caliber?',
    options: [
      { id: 'a', text: 'Ask about real engineering craft & client delivery: *"What is the biggest architectural bottleneck or legacy modernization challenge your Java/React teams are tackling this quarter, and how do engineers collaborate with client architects on trade-offs?"*', rationale: 'Shows proactive curiosity about architecture, delivery ownership, and team engineering culture.' },
      { id: 'b', text: '"No questions, everything is clear."', rationale: 'Signals low curiosity or low preparation.' },
      { id: 'c', text: '"How early can I leave on Fridays if my Jira tickets finish?"', rationale: 'Poor framing in technical/managerial assessment loops.' },
      { id: 'd', text: '"Do I have to write unit tests or review PRs?"', rationale: 'Implies reluctance toward standard engineering quality.' }
    ],
    correctOptionIds: ['a'],
    nudge: 'Show curiosity about real client architecture challenges, deployment cadence, and team autonomy.',
    explanation: 'Preparing 2–3 thoughtful questions on tech stack modernization, CI/CD release velocity, and engineering leadership closes every Deloitte panel on a strong senior note.',
    referenceDoc: 'Deloitte Interview Closing Strategy'
  }
];
