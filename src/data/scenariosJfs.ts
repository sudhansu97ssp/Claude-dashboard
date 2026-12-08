import type { ArchitectureScenario } from '../types/certification';

export const JFS_SCENARIOS: ArchitectureScenario[] = [
  {
    id: 'sc-jfs-flashsale',
    trackId: 'JFS-CORE',
    domainTag: 'Concurrency, Kafka Outbox & React UX',
    title: 'High-Concurrency Flash-Sale Checkout (50,000 RPM Peak)',
    industry: 'Enterprise E-Commerce / Retail Consulting',
    constraints: [
      'Zero overselling on limited-stock SKUs',
      'P95 checkout API < 250ms',
      'No duplicate charges on double-click / mobile retries',
      'UI shows live optimistic stock reservation countdown',
    ],
    problemStatement:
      'Design a full-stack flash-sale checkout flow serving 50,000 RPM across React 18/19 clients and horizontally scaled Spring Boot 3 microservices backed by PostgreSQL, Redis, and Kafka.',
    flowSteps: [
      {
        step: '01',
        actor: 'React 18/19 Checkout',
        detail: 'Generate UUIDv4 `Idempotency-Key` per logical checkout attempt, disable button state cleanly, and use TanStack Query mutations.',
      },
      {
        step: '02',
        actor: 'API Gateway + Rate Limiter',
        detail: 'Enforce Redis Lua token-bucket rate limit per user/IP and reject unauthenticated bursts before hitting DB.',
      },
      {
        step: '03',
        actor: 'Order Service (Spring Boot 3)',
        detail: 'Check atomic idempotency record, execute conditional stock decrement (`WHERE stock >= :qty`) or Redis Lua reservation + `@Version`, and insert Outbox row inside ONE transaction.',
      },
      {
        step: '04',
        actor: 'Kafka + Payment Worker',
        detail: 'Debezium CDC publishes `OrderReserved` keyed by `orderId`; idempotent Payment & Fulfillment workers process asynchronously without holding DB locks.',
      },
    ],
    recommendedPattern: [
      'Atomic conditional SQL update (`UPDATE inventory SET available = available - :qty WHERE sku = :sku AND available >= :qty`) prevents overselling without long deadlocking locks.',
      'Transactional Outbox + Debezium eliminates dual-write phantom events.',
      'Idempotency-Key deduplication returns the original receipt safely on client timeout retries.',
    ],
    antiPatterns: [
      'Reading `stock` into Java memory, checking `if (stock >= qty)`, and saving back without `@Version` or conditional SQL update.',
      'Wrapping third-party Stripe/PayPal HTTP calls inside an open PostgreSQL `@Transactional` boundary.',
      'Storing checkout idempotency solely in browser `localStorage` without server enforcement.',
    ],
    checkpoints: [
      {
        id: 'cp-jfs-fs-1',
        prompt: 'A payment provider call inside `@Transactional` adds 2.5s latency under Black Friday spike, causing HikariCP timeouts on unrelated routes. What fixes it immediately?',
        options: [
          {
            id: 'a',
            label: 'Move the external payment HTTP call OUTSIDE `@Transactional` and drive Order -> Payment -> Inventory transitions via Saga/Outbox pending states.',
            isRecommended: true,
            feedback: 'Correct! Keeping external I/O outside DB transactions frees Hikari connections and row locks in milliseconds.',
          },
          {
            id: 'b',
            label: 'Increase Hikari `maximum-pool-size` from 20 to 500 per pod across 20 pods.',
            isRecommended: false,
            feedback: '10,000 connections will overwhelm PostgreSQL CPU/memory with context-switching thrash.',
          },
        ],
      },
    ],
  },
  {
    id: 'sc-jfs-strangler',
    trackId: 'JFS-ARCH',
    domainTag: 'Legacy Modernization & Deloitte Delivery',
    title: 'Strangler-Fig Migration: Monolithic Insurance ERP to Cloud-Native Java + React',
    industry: 'BFSI / Insurance Modernization',
    constraints: [
      'Zero downtime for 2M daily policy holders',
      'Compliance requires dual-audit parity during rollout',
      'Incremental value delivery every 2-week sprint',
      'Legacy mainframe/Oracle DB cannot be replaced on Day 1',
    ],
    problemStatement:
      'A Fortune-500 Deloitte insurance client runs a 12-year-old JSP/Servlet monolith backed by a massive Oracle schema. Stakeholders demand modern React micro-frontends and Spring Boot 3 microservices without risking a 18-month big-bang freeze.',
    flowSteps: [
      {
        step: '01',
        actor: 'Edge Routing (API Gateway + Reverse Proxy)',
        detail: 'Route all traffic through an intelligent proxy/BFF so individual paths (`/claims/**`, `/quotes/**`) shift seamlessly between Legacy Monolith and new React/Spring apps.',
      },
      {
        step: '02',
        actor: 'Carve Clean Bounded Context First',
        detail: 'Extract high-churn low-coupling domain (e.g., Claims Intake) into standalone Spring Boot 3 service + React module.',
      },
      {
        step: '03',
        actor: 'CDC Sync + Shadow Parity Validation',
        detail: 'Stream legacy Oracle changes via Debezium/GoldenGate CDC to new service DB and run Shadow Comparison before flipping live writes.',
      },
      {
        step: '04',
        actor: 'Canary Traffic Shift & Monolith Sunset',
        detail: 'Shift 5% -> 25% -> 100% of `/claims` traffic via Feature Flags / Gateway weights, then decommission legacy endpoints module-by-module.',
      },
    ],
    recommendedPattern: [
      'Strangler Fig incremental slice-by-slice migration anchored by an API Gateway routing table.',
      'Shared SSO (OIDC/OAuth2 BFF) so React shell and legacy JSP routes share seamless user login during transition.',
      'Anti-Corruption Layer (ACL) translating messy legacy Oracle codes cleanly into modern domain records.',
    ],
    antiPatterns: [
      'Halting all business features for an 18-month "big-bang rewrite" from scratch.',
      'Having new microservices read and write directly into 40 undocumented monolith database tables simultaneously.',
    ],
    checkpoints: [
      {
        id: 'cp-jfs-str-1',
        prompt: 'Mid-migration, the client VP demands cutting over ALL remaining 9 monolith modules in one single weekend release instead of phased waves. How do you advise?',
        options: [
          {
            id: 'a',
            label: 'Present quantized risk analysis (rollout blast radius, rollback complexity, parity defect rate) and propose accelerating 2 parallel independent waves behind feature-flagged canary gates.',
            isRecommended: true,
            feedback: 'Strong consulting leadership: data-backed risk framing paired with a constructive accelerated-wave alternative.',
          },
          {
            id: 'b',
            label: 'Agree silently to the weekend cutover without writing a rollback plan.',
            isRecommended: false,
            feedback: 'Unmitigated big-bang cutovers routinely fail high-visibility consulting launches.',
          },
        ],
      },
    ],
  },
  {
    id: 'sc-jfs-sev1-oom',
    trackId: 'JFS-CORE',
    domainTag: 'JVM Diagnostics, HikariCP & Production Triage',
    title: 'Sev-1 Production Incident: Pods Crashing (Exit Code 137) & DB Pool Exhaustion',
    industry: 'FinTech SaaS Operations',
    constraints: [
      'Restore checkout availability in < 15 minutes',
      'Kubernetes pods restarting every 20 minutes with Exit Code 137',
      'Alerts firing: `HikariPool-1 - Connection is not available, request timed out after 30000ms`',
    ],
    problemStatement:
      'After deploying an invoice PDF export feature, Kubernetes pods crash intermittently with Exit Code 137 while healthy REST endpoints hang on HikariCP connection timeouts.',
    flowSteps: [
      {
        step: '01',
        actor: 'Immediate Mitigation',
        detail: 'Capture thread dump (`jcmd <pid> Thread.print`) & heap summary on one degraded pod, then roll back/disable the invoice export canary flag.',
      },
      {
        step: '02',
        actor: 'Root Cause #1: Cgroup Memory Sizing',
        detail: 'Pod limit was `2Gi` with `-Xmx1800m`; adding Metaspace + PDF native buffers + Netty off-heap pushed RSS over 2Gi -> Kernel cgroup OOMKill (137). Switch to `-XX:MaxRAMPercentage=70.0`.',
      },
      {
        step: '03',
        actor: 'Root Cause #2: Open-In-View + Streaming Export',
        detail: '`spring.jpa.open-in-view=true` kept DB connections checked out while streaming slow 20MB PDFs to mobile users; disabling OSIV + separating DTO query from PDF streaming freed Hikari immediately.',
      },
      {
        step: '04',
        actor: 'Systemic Safeguards',
        detail: 'Add Hikari active/pending Prometheus alerts, `leak-detection-threshold`, load tests with PDF exports, and JVM memory headroom rules.',
      },
    ],
    recommendedPattern: [
      'Always correlate Exit Code 137 to Linux cgroup OOMKill (total pod RSS vs container memory limit), not necessarily `-Xmx` heap exhaustion alone.',
      'Set `spring.jpa.open-in-view=false` so transactions close immediately after DB fetch before HTTP response serialization.',
      'Stream large exports asynchronously or from S3 pre-signed URLs instead of pinning servlet + DB threads.',
    ],
    antiPatterns: [
      'Setting `-Xmx` equal to 95% of Kubernetes pod memory limit.',
      'Restarting pods blindly on a cron job without capturing heap/thread dumps or disabling OSIV.',
    ],
    checkpoints: [
      {
        id: 'cp-jfs-sev-1',
        prompt: 'Why did `spring.jpa.open-in-view=true` worsen Hikari connection exhaustion during slow client downloads?',
        options: [
          {
            id: 'a',
            label: 'It binds the EntityManager and DB connection for the entire HTTP controller + view/serialization lifecycle until the slow client finishes reading bytes.',
            isRecommended: true,
            feedback: 'Exact! OSIV silently holds precious Hikari connections across slow network I/O.',
          },
          {
            id: 'b',
            label: 'It disables SQL query caching in PostgreSQL.',
            isRecommended: false,
            feedback: 'OSIV governs EntityManager/connection lifespan across the web request, not PostgreSQL plan caching.',
          },
        ],
      },
    ],
  },
  {
    id: 'sc-jfs-bff-sso',
    trackId: 'JFS-ARCH',
    domainTag: 'Enterprise Security, React SPA & OAuth 2.1 BFF',
    title: 'Multi-Tenant Healthcare Portal: React + Spring Cloud Gateway BFF Security',
    industry: 'Healthcare & Life Sciences',
    constraints: [
      'HIPAA compliance: zero OAuth access/refresh tokens readable by browser JS',
      'Tenant isolation across 300 hospital networks',
      'Seamless Okta / Azure Entra ID SSO integration',
    ],
    problemStatement:
      'Architect authentication and tenant isolation for a React 19 clinician dashboard calling 6 Spring Boot 3 domain microservices.',
    flowSteps: [
      {
        step: '01',
        actor: 'React SPA -> Spring Cloud Gateway (BFF)',
        detail: 'React communicates exclusively with same-origin BFF using `HttpOnly`, `Secure`, `SameSite=Lax` session cookie + `X-XSRF-TOKEN` CSRF protection.',
      },
      {
        step: '02',
        actor: 'BFF OAuth 2.1 Authorization Code + PKCE',
        detail: 'Spring Security OAuth2 Client on BFF completes PKCE login with Entra ID/Okta and stores access + refresh tokens securely in Redis session state.',
      },
      {
        step: '03',
        actor: 'Token Relay to Downstream Resource Servers',
        detail: 'BFF attaches short-lived signed JWT (`sub`, `tenant_id`, `roles`) via `TokenRelay` filter to internal Spring Boot microservices.',
      },
      {
        step: '04',
        actor: 'PostgreSQL Row-Level Security + Audit',
        detail: 'Every microservice validates JWT claims and sets PostgreSQL `app.tenant_id` session context + writes HIPAA read audit trail.',
      },
    ],
    recommendedPattern: [
      'Confidential Backend-for-Frontend (BFF) eliminates XSS token exfiltration from `localStorage`.',
      'Always enable CSRF token protection whenever authentication relies on cookies.',
      'Enforce `tenant_id` inside JWT claims + DB queries/RLS—never accept `tenantId` solely from client URLs.',
    ],
    antiPatterns: [
      'Storing OAuth refresh tokens or raw JWTs inside `localStorage` in a healthcare portal.',
      'Trusting unverified client HTTP headers like `X-Tenant-Id: 123` on downstream microservices.',
    ],
    checkpoints: [
      {
        id: 'cp-jfs-bff-1',
        prompt: 'Why must CSRF protection remain ENABLED on the BFF routes when React authenticates via HttpOnly session cookies?',
        options: [
          {
            id: 'a',
            label: 'Browsers automatically attach cookies on cross-site form/fetch submissions unless guarded by SameSite + CSRF token verification.',
            isRecommended: true,
            feedback: 'Correct! Cookies travel automatically; CSRF tokens prove the request originated intentionally from your SPA.',
          },
          {
            id: 'b',
            label: 'Spring Security 6 forbids HttpOnly cookies unless CSRF is disabled.',
            isRecommended: false,
            feedback: 'CSRF protection is specifically designed to work alongside cookie-backed sessions.',
          },
        ],
      },
    ],
  },
];
