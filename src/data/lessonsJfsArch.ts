import type { Lesson } from '../types/certification';

export const JFS_ARCH_LESSONS: Record<string, Lesson[]> = {
  'ja-d1': [
    {
      id: 'ja-d1-l1',
      domainId: 'ja-d1',
      moduleStep: 1,
      stageLabel: 'Stage 1 · High-Scale Distributed System Design',
      title: 'Distributed Rate Limiter Architecture (Token Bucket + Redis Lua)',
      durationMinutes: 20,
      summary:
        'Building an atomic, low-latency global API rate limiter across stateless Spring Boot pods.',
      keyTakeaways: [
        'Local in-memory Bucket4j buckets fail once traffic load-balances across multiple Kubernetes pods—shared state needs Redis.',
        'Execute token refill + decrement inside an atomic Redis Lua script (`EVALSHA`) so concurrent pods never suffer check-then-act races.',
        'Emit standard `X-RateLimit-Remaining` and `429 Retry-After` headers, and choose fail-open vs fail-closed intentionally if Redis blips.',
      ],
      deepDive: [
        'Compare Fixed Window (suffers 2x boundary bursts), Sliding Window Log (accurate, high memory), and Token Bucket (smooth burst allowance, O(1) memory per tenant). For B2B enterprise APIs, Token Bucket or Sliding Window Counter in Redis is standard.',
      ],
      examTip:
        'Explicitly state fail-open (availability-first login/browse) vs fail-closed (payment/OTP protection) when Redis is unreachable.',
    },
    {
      id: 'ja-d1-l2',
      domainId: 'ja-d1',
      moduleStep: 2,
      stageLabel: 'Stage 1 · High-Scale Distributed System Design',
      prerequisites: ['ja-d1-l1'],
      title: 'High-Scale Payment Ledger & Double-Entry Idempotency Design',
      durationMinutes: 22,
      summary:
        'Guaranteeing financial correctness under network retries, partial bank failures, and concurrent balance debits.',
      keyTakeaways: [
        'Model balances via append-only double-entry ledger lines (`DEBIT`/`CREDIT` sum = 0 per journal) rather than mutating raw numeric balance floats (`BigDecimal` only, smallest currency minor units).',
        'Enforce database uniqueness on `(merchant_id, idempotency_key)` and pessimistic/atomic conditional `UPDATE accounts SET balance = balance - :amt WHERE id = :id AND balance >= :amt`.',
        'Reconcile asynchronously against settlement files / bank webhooks using Transactional Outbox.',
      ],
      deepDive: [
        'In Deloitte BFSI system design rounds, using `double` for money or updating balance without `balance >= amt` / optimistic version checks is an immediate red flag.',
      ],
      examTip:
        'Mention minor-unit `long` or `BigDecimal(19,4)`, immutable ledger entries, and reconciliation jobs.',
    },
    {
      id: 'ja-d1-l3',
      domainId: 'ja-d1',
      moduleStep: 3,
      stageLabel: 'Stage 1 · High-Scale Distributed System Design',
      prerequisites: ['ja-d1-l2'],
      title: 'Multi-Tenant SaaS Isolation: Shared DB vs Schema vs Database-Per-Tenant',
      durationMinutes: 18,
      summary:
        'Balancing cost efficiency, noisy-neighbor SLAs, and regulatory isolation across enterprise tenants.',
      keyTakeaways: [
        'Shared DB + `tenant_id` discriminator + PostgreSQL Row-Level Security (RLS) minimizes cost and migration overhead for hundreds of tenants.',
        'Database-per-tenant satisfies strict HIPAA/sovereign enterprise contracts and simplifies per-tenant backup/restore at higher operational cost.',
        'Prevent noisy neighbors with per-tenant rate limits, Kafka partition fairness, and shard placement.',
      ],
      deepDive: [
        'Even with Hibernate `@Filter`, developers forget filters on native queries—backing shared multi-tenant schemas with PostgreSQL Row-Level Security (`current_setting(\'app.tenant_id\')`) enforces defense-in-depth at the DB engine.',
      ],
      examTip:
        'Propose Hybrid Tiering: pooled RLS multi-tenancy for standard tiers + dedicated DB/VPC silos for regulated Platinum clients.',
    },
    {
      id: 'ja-d1-l4',
      domainId: 'ja-d1',
      moduleStep: 4,
      stageLabel: 'Stage 1 · High-Scale Distributed System Design',
      prerequisites: ['ja-d1-l3'],
      title: 'CQRS, Read Replicas & Replication Lag Handling in React/Spring',
      durationMinutes: 18,
      summary:
        'Scaling heavy analytics dashboards cleanly without breaking read-your-own-writes UX after mutations.',
      keyTakeaways: [
        'Route heavy reporting queries to PostgreSQL read replicas or ElasticSearch/OpenSearch indices synced via CDC.',
        'Replication lag (50–500ms) causes newly created orders to "disappear" on immediate React redirect unless handled cleanly.',
        'Solve read-your-own-writes via short-lived primary sticky routing (`afterWrite` cookie/header) or optimistic client cache seeding.',
      ],
      deepDive: [
        'Use Spring `AbstractRoutingDataSource` inspecting a read-only `@Transactional(readOnly = true)` flag PLUS a short post-mutation primary-stickiness token so users always see what they just saved.',
      ],
      examTip:
        'Explicitly call out replication lag when proposing Read Replicas or ElasticSearch projections.',
    },
  ],
  'ja-d2': [
    {
      id: 'ja-d2-l1',
      domainId: 'ja-d2',
      moduleStep: 5,
      stageLabel: 'Stage 2 · Containers, Kubernetes & Spring Cloud',
      prerequisites: ['ja-d1-l1'],
      title: 'Containerizing Spring Boot & React: Multi-Stage Builds & JVM Sizing',
      durationMinutes: 16,
      summary:
        'Building lean distroless containers and sizing Heap vs Metaspace vs Native off-heap safely inside Kubernetes limits.',
      keyTakeaways: [
        'Use multi-stage Dockerfiles (Maven/Gradle + Node build stage -> minimal JRE / Nginx runtime image) without shipping compilers or `.git` to prod.',
        'Avoid setting Docker memory limit equal to `-Xmx`: JVM needs 20–30% headroom for Metaspace, thread stacks, code cache, and Direct buffers (`-XX:MaxRAMPercentage=75`).',
        'Run containers as non-root UID and bake Spring Boot layered JARs for fast CI layer caching.',
      ],
      deepDive: [
        'Kubernetes OOMKills (`Exit Code 137`) commonly happen when developers set `-Xmx2g` inside a `2Gi` container limit—Metaspace + Netty direct memory push RSS past 2Gi.',
      ],
      examTip:
        'Remember Exit Code 137 = SIGKILL / cgroup OOMKill, distinct from internal JVM OutOfMemoryError.',
    },
    {
      id: 'ja-d2-l2',
      domainId: 'ja-d2',
      moduleStep: 6,
      stageLabel: 'Stage 2 · Containers, Kubernetes & Spring Cloud',
      prerequisites: ['ja-d2-l1'],
      title: 'Kubernetes Probes, Graceful Shutdown & Zero-Downtime Rollouts',
      durationMinutes: 18,
      summary:
        'Eliminating HTTP 502 spikes during deployments via Readiness/Liveness separation and SIGTERM draining.',
      keyTakeaways: [
        'Separate `/actuator/health/liveness` (never check external DB/Kafka—avoid cascading pod restarts!) from `/actuator/health/readiness`.',
        'Configure `server.shutdown=graceful` and `preStop: sleep 5-10s` so kube-proxy removes the pod endpoint before Tomcat stops accepting requests.',
        'Use `startupProbe` for slow-booting Spring Boot microservices so Kubernetes does not kill warming pods.',
      ],
      deepDive: [
        'Putting a Redis or downstream HTTP health check inside a K8s `livenessProbe` causes Kubernetes to restart every healthy Spring pod whenever Redis experiences a brief hiccup.',
      ],
      examTip:
        'Never link external dependencies to K8s liveness probes—keep external dependency health strictly in readiness!',
    },
    {
      id: 'ja-d2-l3',
      domainId: 'ja-d2',
      moduleStep: 7,
      stageLabel: 'Stage 2 · Containers, Kubernetes & Spring Cloud',
      prerequisites: ['ja-d2-l2'],
      title: 'Cloud Architecture (AWS/Azure), Blue-Green vs Canary & CI/CD Gates',
      durationMinutes: 16,
      summary:
        'Designing enterprise pipelines with SAST/SCA scans, Liquibase/Flyway expand-contract DB migrations, and automated rollback.',
      keyTakeaways: [
        'Use Expand-and-Contract (Backward-Compatible) Flyway/Liquibase migrations so old N-1 pods and new N pods run safely side-by-side during rolling/canary deploys.',
        'Never drop or rename a live column in the same deploy that stops reading it—split across two releases.',
        'Enforce SonarQube quality gates, OWASP/Trivy image scans, and Testcontainers suites in GitHub Actions/Jenkins.',
      ],
      deepDive: [
        'Deloitte enterprise clients run strict change-control boards; demonstrating Expand-Contract database migrations guarantees zero downtime during rolling Kubernetes updates.',
      ],
      examTip:
        'Explain why Flyway migrations must remain backward-compatible during Blue-Green and Rolling deployments.',
    },
    {
      id: 'ja-d2-l4',
      domainId: 'ja-d2',
      moduleStep: 8,
      stageLabel: 'Stage 2 · Containers, Kubernetes & Spring Cloud',
      prerequisites: ['ja-d2-l2'],
      title: 'Spring Cloud Patterns: Config Server, Gateway & Discovery vs K8s DNS',
      durationMinutes: 16,
      summary:
        'Understanding where Spring Cloud Gateway, Config Server, and Resilience4j add value vs native Kubernetes ConfigMaps & Service DNS.',
      keyTakeaways: [
        'In modern Kubernetes (EKS/AKS), native **K8s Services DNS + Ingress** replace standalone Netflix Eureka/Ribbon client-side discovery seamlessly with less Java ops overhead.',
        'Keep **Spring Cloud Gateway** cleanly for centralized OAuth2 BFF TokenRelay, Redis Lua rate limiting, correlation headers, and Strangler-Fig routing.',
        'Choose between **Spring Cloud Config Server** (dynamic `@RefreshScope` Git/Vault multi-service config) vs native **K8s ConfigMaps + External Secrets + rolling checksum restarts** based on deployment topology.',
      ],
      deepDive: [
        'Deloitte enterprise platforms often blend legacy Spring Cloud Netflix/Config stacks on VMs with modern EKS Kubernetes migrations. Knowing what to retire cleanly (`Eureka`, `Zuul`, `Hystrix`) vs what to adopt (`Spring Cloud Gateway` + `Resilience4j` + K8s native discovery) demonstrates mature architectural modernization judgment.',
      ],
      examTip:
        'Contrast legacy Spring Cloud Netflix (Hystrix/Zuul/Ribbon — retired) with modern Spring Cloud Gateway + Resilience4j + Kubernetes DNS.',
    },
  ],
  'ja-d3': [
    {
      id: 'ja-d3-l1',
      domainId: 'ja-d3',
      moduleStep: 9,
      stageLabel: 'Stage 3 · Enterprise Auth, OAuth 2.1/PKCE & OWASP',
      prerequisites: ['ja-d2-l4'],
      title: 'OAuth 2.1, OIDC Authorization Code + PKCE & BFF Security for React',
      durationMinutes: 20,
      summary:
        'Securing React SPAs against CSRF, XSS token theft, and confused-deputy service-to-service access.',
      keyTakeaways: [
        'Implicit Flow (`response_type=token`) is deprecated/insecure; always use Authorization Code + PKCE (`S256`).',
        'For sensitive financial/healthcare React SPAs, place the OAuth confidential client inside a Backend-for-Frontend (BFF) exchanging HttpOnly SameSite cookies.',
        'Verify token `iss`, `aud`, signature (JWKS), and expiration—never decode JWTs without cryptographic verification.',
      ],
      deepDive: [
        'Distinguish OAuth2 (delegated authorization via Access Tokens) from OpenID Connect (authentication identity via ID Token + `/userinfo`).',
      ],
      examTip:
        'Know why PKCE prevents authorization code interception attacks on public clients.',
    },
    {
      id: 'ja-d3-l2',
      domainId: 'ja-d3',
      moduleStep: 10,
      stageLabel: 'Stage 3 · Enterprise Auth, OAuth 2.1/PKCE & OWASP',
      prerequisites: ['ja-d3-l1'],
      title: 'OWASP Top 10 Defense, Secrets Rotation & PII Compliance',
      durationMinutes: 18,
      summary:
        'Preventing SQLi, BOLA/IDOR, SSRF, and accidental PII leaks across Spring logs and cloud environments.',
      keyTakeaways: [
        'BOLA / IDOR (Broken Object Level Authorization) is API #1 risk—authorize record ownership using authenticated JWT `sub`/`tenant_id` in queries.',
        'Prevent SSRF when fetching user-supplied webhook URLs by allowlisting schemes/domains and blocking RFC1918 + `169.254.169.254` metadata IPs.',
        'Store secrets in AWS Secrets Manager / Azure Key Vault / HashiCorp Vault with automated rotation—never in `application.yml` or Git.',
      ],
      deepDive: [
        'Encrypt sensitive PII fields at rest, strip credentials/PANs via Logback masking converters, and use parameterized JPA/JDBC queries exclusively.',
      ],
      examTip:
        'Always pair "Role Check (@PreAuthorize)" with "Resource Ownership Check (IDOR prevention)".',
    },
  ],
  'ja-d4': [
    {
      id: 'ja-d4-l1',
      domainId: 'ja-d4',
      moduleStep: 11,
      stageLabel: 'Stage 4 · Observability & Enterprise Testing Pyramid',
      prerequisites: ['ja-d2-l2'],
      title: 'OpenTelemetry Distributed Tracing, MDC Logging & Micrometer Metrics',
      durationMinutes: 18,
      summary:
        'Tracing requests seamlessly from React -> API Gateway -> Spring Boot -> Kafka -> PostgreSQL.',
      keyTakeaways: [
        'Propagate W3C `traceparent` headers across HTTP (`RestClient`/`WebClient`) and Kafka message headers via Micrometer Tracing / OpenTelemetry.',
        'Include `traceId`, `spanId`, `tenantId`, and structured JSON fields in every log line so Kibana/Splunk/Datadog correlates incidents in seconds.',
        'Track RED metrics (Rate, Errors, Duration percentiles P95/P99) rather than misleading averages.',
      ],
      deepDive: [
        'Beware high-cardinality Prometheus tags (never put `userId` or `orderId` as a metric label—it explodes TSDB cardinality and crashes Prometheus; put high-cardinality IDs in traces and logs instead).',
      ],
      examTip:
        'Calling out "avoid high-cardinality labels like userId in Prometheus metrics" is an instant senior observability signal.',
    },
    {
      id: 'ja-d4-l2',
      domainId: 'ja-d4',
      moduleStep: 12,
      stageLabel: 'Stage 4 · Observability & Enterprise Testing Pyramid',
      prerequisites: ['ja-d4-l1'],
      title: 'Testing Pyramid: JUnit 5, Mockito, Testcontainers & React Integration Tests',
      durationMinutes: 18,
      summary:
        'Replacing brittle H2 in-memory database illusions with real Postgres/Kafka Testcontainers and clean test slices.',
      keyTakeaways: [
        'Do NOT rely solely on H2 in PostgreSQL compatibility mode—JSONB, locking, and window SQL diverge; run real PostgreSQL & Kafka via Testcontainers.',
        'Use `@WebMvcTest` for fast controller serialization/validation/security slices and `@DataJpaTest` for repository queries.',
        'Avoid mocking value objects or internal private methods; test observable state transitions and API contracts.',
      ],
      deepDive: [
        'Balance fast JUnit 5 unit tests (domain rules), `@WebMvcTest` + Testcontainers integration tests, and Pact/OpenAPI contract tests + targeted Playwright E2E smoke tests.',
      ],
      examTip:
        'Explain why `@SpringBootTest` everywhere slows CI to a crawl vs targeted `@WebMvcTest` + reusable Testcontainers.',
    },
  ],
  'ja-d5': [
    {
      id: 'ja-d5-l1',
      domainId: 'ja-d5',
      moduleStep: 13,
      stageLabel: 'Stage 5 · Deloitte Consulting & Managerial Rounds',
      prerequisites: ['ja-d1-l3', 'ja-d4-l2'],
      title: 'Deloitte 5-YOE STAR Behavioral Framework & Technical Leadership',
      durationMinutes: 18,
      summary:
        'Structuring high-impact Situation-Task-Action-Result answers for Senior Consultant / Lead Developer managerial rounds.',
      keyTakeaways: [
        'Use "I" instead of vague "we" for the Action block—highlight YOUR architectural analysis, trade-offs, and concrete code/process fixes.',
        'Quantify every Result: "cut P99 latency from 1.8s to 180ms", "eliminated 95% of Sev-2 checkout timeouts", "reduced AWS RDS spend 35%".',
        'Prepare 5 core stories: Sev-1 Production Incident, Architectural Disagreement, Legacy Modernization, Mentoring Juniors, and Tight Deadline Trade-off.',
      ],
      deepDive: [
        'At 5 YOE, Deloitte expects ownership beyond writing tickets: proactive risk surfacing with Product/Client stakeholders, pragmatic technical debt reduction, and unblocking junior teammates cleanly via constructive PR reviews.',
      ],
      examTip:
        'Always close STAR stories with what systemic safeguard (CI lint, alert, ADR, runbook) you added so the issue never recurred.',
    },
    {
      id: 'ja-d5-l2',
      domainId: 'ja-d5',
      moduleStep: 14,
      stageLabel: 'Stage 5 · Deloitte Consulting & Managerial Rounds',
      prerequisites: ['ja-d5-l1'],
      title: 'Client Consulting Scenarios: Strangler Fig Modernization & Scope Negotiation',
      durationMinutes: 18,
      summary:
        'Handling legacy monolith carve-outs, realistic estimates, and client architecture trade-offs without big-bang rewrites.',
      keyTakeaways: [
        'Reject risky "big-bang 18-month rewrite with zero releases"—propose Strangler Fig incremental extraction behind an API Gateway.',
        'Always clarify client constraints upfront: compliance (PCI/HIPAA/GDPR), team skills, target RTO/RPO, and budget before picking Kafka vs simpler Postgres queues.',
        'When facing late client scope creep before Go-Live, present transparent options: timeline shift, phased Day-2 backlog, or parallel capacity with explicit risk visibility.',
      ],
      deepDive: [
        'Consulting interviewers evaluate poise under pushback: defend simplicity ("modular monolith first if team is 5 devs") against resume-driven microservices bloat.',
      ],
      examTip:
        'Lead every trade-off answer with business risk, team velocity, and operational cost—not just tech buzzwords.',
    },
  ],
};
