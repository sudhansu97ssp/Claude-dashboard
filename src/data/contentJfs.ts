import type { BlogArticle, ResourceItem } from '../types/certification';

export const JFS_BLOGS: BlogArticle[] = [
  {
    id: 'blog-jfs-deloitte-loop',
    title: 'Decoding the Deloitte 5-YOE Java Full Stack + React Interview Loop',
    subtitle:
      'What Big-4 consulting panels actually test across Coding/DSA, Spring Boot + JPA internals, React live coding, System Design, and Client Managerial rounds.',
    trackId: 'JFS_BOTH',
    category: 'Deloitte Interview Strategy',
    readTimeMinutes: 7,
    publishedLabel: '5-YOE Senior Prep Playbook',
    keyPoints: [
      'Round 1 screens practical Java 17/21, Stream collectors, SQL queries, and 1–2 medium array/map/sliding-window problems + core Spring Boot & React fundamentals.',
      'Round 2 dives deep into production war stories: `@Transactional` traps, JPA N+1 fixes, Kafka ordering/DLQ, React race conditions, and HLD/LLD trade-offs.',
      'Round 3 (Managerial / Client Fit) evaluates consulting communication, estimation under pressure, conflict resolution, and end-to-end ownership.',
    ],
    sections: [
      {
        heading: 'How 5 YOE Is Evaluated Differently from 2 YOE',
        paragraphs: [
          'At 2 years of experience, recalling annotations like `@RestController` or `useState` suffices. At 5 years of experience at Deloitte USI or enterprise consulting engagements, interviewers probe failure modes: what happens when Kafka redelivers a message twice, when Hibernate runs 500 queries in a loop, or when a React search component flashes stale results.',
          'Always anchor answers in three layers: (1) Mechanism ("how it works internally"), (2) Production Pitfall ("how it breaks at scale"), and (3) Verification ("how I monitor or test it in CI").',
        ],
      },
      {
        heading: 'Balancing Speed, Simplicity & Enterprise Governance',
        paragraphs: [
          'Big-4 enterprise architects are skeptical of buzzword-driven over-engineering. Defend a clean Modular Monolith or Postgres-backed queue when team size and load don’t justify 14 microservices, and bring out Kafka + Outbox + Redis Lua rate limiters precisely when concurrency, durability, and decoupled teams demand them.',
        ],
      },
    ],
  },
  {
    id: 'blog-jfs-spring-jpa-traps',
    title: 'Spring Boot 3 & JPA Traps That Separate Seniors in Live Code Reviews',
    subtitle:
      'Proxy self-invocation, OSIV connection exhaustion, Pageable + JOIN FETCH OOMs, and checked-exception rollback surprises.',
    trackId: 'JFS-CORE',
    category: 'Backend Deep Dive',
    readTimeMinutes: 8,
    publishedLabel: 'Java Backend Architecture',
    keyPoints: [
      'Never call a `@Transactional`, `@Async`, or `@Cacheable` method via `this.` inside the same class—extract a collaborator bean.',
      'Disable `spring.jpa.open-in-view=false` so lazy-loading failures fail fast in staging rather than starving HikariCP in prod.',
      'Separate Pageable ID queries (`Page<UUID>`) from `@EntityGraph` / `@BatchSize` child hydration.',
    ],
    sections: [
      {
        heading: 'Understanding AOP Proxy Boundaries',
        paragraphs: [
          'Spring wraps beans in CGLIB subclasses or JDK dynamic proxies. External callers hit the proxy first, starting transactions or thread pools. Once execution enters the raw bean instance, internal `this.helper()` jumps straight to the method body without touching the proxy.',
        ],
        code: `// Anti-pattern: self-invocation ignores REQUIRES_NEW
public void processOrder(Order o) {
  this.saveAuditLog(o.getId()); // proxy bypassed!
}

// Fix: call injected collaborator bean
public void processOrder(Order o) {
  auditService.saveAuditLog(o.getId()); // proxy honored!
}`,
      },
      {
        heading: 'Sizing HikariCP & Keeping Transactions Short',
        paragraphs: [
          'Never hold a database transaction open across REST, email, or Kafka synchronous calls. Perform external I/O beforehand or emit an Outbox record inside the local ACID transaction so connection checkout durations remain single-digit milliseconds.',
        ],
      },
    ],
  },
  {
    id: 'blog-jfs-react-5yoe',
    title: 'Modern React 18/19 Mental Models: Beyond useState & useEffect',
    subtitle:
      'Eliminating race conditions, over-fetching, stale closures, and unnecessary re-renders in enterprise dashboards.',
    trackId: 'JFS-CORE',
    category: 'Frontend Architecture',
    readTimeMinutes: 7,
    publishedLabel: 'React 18/19 Engineering',
    keyPoints: [
      'Separate Server Cache (TanStack Query / RTK Query) from local/workflow UI State.',
      'Abort superseded requests via `AbortController` and kill redundant derived-state `useEffect` hooks.',
      'Store OAuth tokens inside a confidential BFF (`HttpOnly`, `SameSite` cookies), never `localStorage`.',
    ],
    sections: [
      {
        heading: 'Why Derived State in useEffect Hurts UX',
        paragraphs: [
          'Storing `filteredRows` in separate `useState` updated inside `useEffect` triggers a wasted intermediate render frame with stale rows before painting the filtered output. Computing `const filteredRows = useMemo(...)` inline eliminates the flicker cleanly.',
        ],
      },
      {
        heading: 'Scaling Large Enterprise Grids',
        paragraphs: [
          'Combine `useTransition` (keeping search inputs responsive during heavy re-renders) with `@tanstack/react-virtual` row virtualization and route-level `React.lazy` splits wrapped in `ErrorBoundary`.',
        ],
      },
    ],
  },
  {
    id: 'blog-jfs-kafka-outbox',
    title: 'Zero-Loss Microservices: Kafka Partitioning, Outbox & Idempotency',
    subtitle:
      'How to prevent dual-write corruption, poison-pill partition stalls, and double billing under at-least-once delivery.',
    trackId: 'JFS_BOTH',
    category: 'Distributed Systems',
    readTimeMinutes: 8,
    publishedLabel: 'Event-Driven Systems',
    keyPoints: [
      'Kafka orders strictly within one partition; choose stable partition keys (`orderId` / `accountId`).',
      'Atomic Outbox table + Debezium CDC guarantees DB writes and events stay 100% consistent.',
      'Idempotent consumers deduplicate re-delivered events via `processed_events` unique keys.',
    ],
    sections: [
      {
        heading: 'Surviving Poison Pills Without Halting Healthy Traffic',
        paragraphs: [
          'If message #42 triggers a schema deserialization failure and the consumer endlessly retries in place, healthy messages #43–#9,000 behind it stall completely. Spring Kafka `@RetryableTopic` moves transient errors cleanly to backoff retry topics and permanent failures into `.DLT` alerts.',
        ],
      },
    ],
  },
  {
    id: 'blog-jfs-star-managerial',
    title: 'Mastering Deloitte Managerial & System Design Trade-Off Discussions',
    subtitle:
      'Structuring 5-YOE STAR answers, handling scope creep gracefully, and walking panels through HLD bottlenecks.',
    trackId: 'JFS-ARCH',
    category: 'Deloitte Leadership',
    readTimeMinutes: 6,
    publishedLabel: 'Consulting & Leadership',
    keyPoints: [
      'Open every System Design with 3 clarifying questions: QPS/burst scale, consistency vs latency SLA, and compliance/budget constraints.',
      'In STAR stories, state YOUR specific diagnostic/architectural action and close with measurable impact + systemic guardrails.',
      'Defend incremental Strangler-Fig delivery over high-risk big-bang rewrites.',
    ],
    sections: [
      {
        heading: 'The 4-Step HLD Blueprint for 45-Minute Interviews',
        paragraphs: [
          'Spend 5 minutes clarifying functional + non-functional requirements (read/write ratio, p99 target, RPO/RTO). Spend 10 minutes on high-level boxes & API contracts. Spend 20 minutes deep-diving into the core bottleneck (DB locking, Redis Lua, Kafka Outbox, React BFF security). Spend the last 10 minutes on observability, K8s scaling, and failure recovery.',
        ],
      },
    ],
  },
  {
    id: 'blog-jfs-6',
    title: 'Spring AI 1.0 in Enterprise Java: ChatClient, Multi-Tenant RAG & Safe Tool Calling',
    subtitle:
      'Adding production Generative AI to Spring Boot 3 microservices with vendor portability, pgvector RAG, @Tool beans, and guardrails.',
    trackId: 'JFS_BOTH',
    category: 'Spring AI Architecture',
    readTimeMinutes: 9,
    publishedLabel: 'Spring AI + Java Production Guide',
    keyPoints: [
      'Use `ChatClient` and `.entity(MyRecord.class)` (`BeanOutputConverter`) for type-safe JSON extraction portable across OpenAI, Claude, Gemini & Ollama.',
      'Enforce `QuestionAnswerAdvisor.FILTER_EXPRESSION` tenant isolation sourced from verified JWT claims on shared `VectorStore` RAG collections.',
      'Combine `SafeGuardAdvisor`, `MessageChatMemoryAdvisor`, Micrometer `gen_ai` telemetry, and Java ownership verification inside every `@Tool` method.',
    ],
    sections: [
      {
        heading: 'Why Enterprise Java Teams Adopt Spring AI Over Ad-Hoc Python Glue',
        paragraphs: [
          'Enterprise Deloitte platforms already rely on Spring Boot, Spring Security, PostgreSQL, OpenTelemetry, and Spring Data JPA. Rewriting customer auth, tenant isolation, and transactional lookups inside a separate Python microservice doubles infrastructure overhead. Spring AI brings unified `ChatClient`, `EmbeddingModel`, `VectorStore`, and `@Tool` calling straight into your Spring ApplicationContext.',
          'Crucially, `ChatClient` keeps your business services decoupled from OpenAI, Anthropic Claude, Google Gemini, Azure OpenAI, or Ollama—switching providers requires changing only starter dependencies and `spring.ai.*` configuration.',
        ],
      },
      {
        heading: 'Non-Negotiable Production Rules: Advisors, Tenant Isolation & Guardrails',
        paragraphs: [
          'Model prompts through composable Advisors: `SafeGuardAdvisor` (policy filters) -> `MessageChatMemoryAdvisor` (bounded JDBC/Redis chat history by `conversationId`) -> `QuestionAnswerAdvisor` (`PgVectorStore` retrieval scoped strictly by `FILTER_EXPRESSION` `"tenantId == ..."` derived from JWT claims).',
          'Finally, extract deterministic JSON outputs via `.entity(MyRecord.class)` (`BeanOutputConverter`) and guard every `@Tool` invocation with real Java authorization & database ownership checks—never prompt-only trust.',
        ],
      },
    ],
  },
];

export const JFS_RESOURCES: ResourceItem[] = [
  // Official Docs
  {
    id: 'res-jfs-spring-ai',
    title: 'Spring AI Reference Documentation (ChatClient, RAG, @Tool & Advisors)',
    provider: 'Broadcom / Spring',
    category: 'Official Docs',
    trackId: 'JFS_BOTH',
    url: 'https://docs.spring.io/spring-ai/reference/index.html',
    description:
      'Official guide to Spring AI 1.0: model portability (OpenAI/Claude/Gemini/Ollama), VectorStore RAG, Structured Output BeanOutputConverter, @Tool calling, ChatMemory & Evaluators.',
    isOfficial: true,
  },
  {
    id: 'res-jfs-spring-framework',
    title: 'Spring Framework Core, IoC, AOP & Transaction Reference',
    provider: 'Broadcom / Spring',
    category: 'Official Docs',
    trackId: 'JFS-CORE',
    url: 'https://docs.spring.io/spring-framework/reference/core.html',
    description:
      'Deep authoritative reference for ApplicationContext, BeanPostProcessor lifecycle, CGLIB vs JDK AOP proxies, SpEL, and @Transactional semantics.',
    isOfficial: true,
  },
  {
    id: 'res-jfs-spring-docs',
    title: 'Spring Boot 3 & Spring Framework Reference Docs',
    provider: 'Broadcom / Spring',
    category: 'Official Docs',
    trackId: 'JFS_BOTH',
    url: 'https://docs.spring.io/spring-boot/reference/',
    description:
      'Authoritative reference for Spring Boot 3 auto-configuration, WebMvc/Virtual Threads, Actuator probes, Graceful Shutdown, and Observability.',
    isOfficial: true,
  },
  {
    id: 'res-jfs-spring-security',
    title: 'Spring Security 6 Architecture & OAuth2 Reference',
    provider: 'Spring Security',
    category: 'Official Docs',
    trackId: 'JFS_BOTH',
    url: 'https://docs.spring.io/spring-security/reference/index.html',
    description:
      'Complete guide to lambda SecurityFilterChain, stateless JWT resource servers, OAuth 2.1 PKCE, CSRF, and method security.',
    isOfficial: true,
  },
  {
    id: 'res-jfs-react-docs',
    title: 'React Official Documentation (Hooks, Effects & Escape Hatches)',
    provider: 'React Team',
    category: 'Official Docs',
    trackId: 'JFS-CORE',
    url: 'https://react.dev/learn/you-might-not-need-an-effect',
    description:
      'Must-read official React 18/19 guides covering rendering purity, "You Might Not Need an Effect", transitions, and key reconciliation.',
    isOfficial: true,
  },
  {
    id: 'res-jfs-oracle-java21',
    title: 'Oracle Java 21 Platform & Virtual Threads Guide',
    provider: 'Oracle / OpenJDK',
    category: 'Official Docs',
    trackId: 'JFS-CORE',
    url: 'https://docs.oracle.com/en/java/javase/21/core/virtual-threads.html',
    description:
      'Official JEP 444 documentation on Virtual Threads, carrier-thread pinning rules, and concurrency best practices.',
    isOfficial: true,
  },

  // Engineering Blogs
  {
    id: 'res-jfs-vlad-mihalcea',
    title: 'Vlad Mihalcea — High-Performance Java Persistence & JPA',
    provider: 'Vlad Mihalcea',
    category: 'Engineering Blogs',
    trackId: 'JFS_BOTH',
    url: 'https://vladmihalcea.com/tutorials/hibernate/',
    description:
      'Gold-standard deep dives on fixing N+1 queries, Hibernate pagination bugs, optimistic/pessimistic locking, and HikariCP tuning.',
    isOfficial: false,
  },
  {
    id: 'res-jfs-baeldung',
    title: 'Baeldung — Java, Spring Boot & Concurrency Guides',
    provider: 'Baeldung',
    category: 'Engineering Blogs',
    trackId: 'JFS-CORE',
    url: 'https://www.baeldung.com/spring-boot',
    description:
      'Practical tutorials covering @Transactional propagation, CompletableFuture, Resilience4j, and Spring Data JPA.',
    isOfficial: false,
  },
  {
    id: 'res-jfs-tanstack',
    title: 'TanStack Query (React Query) Production Guides',
    provider: 'TanStack / TkDodo',
    category: 'Engineering Blogs',
    trackId: 'JFS-CORE',
    url: 'https://tanstack.com/query/latest/docs/framework/react/overview',
    description:
      'Server-state synchronization patterns, query key factories, optimistic updates, and AbortController signal cancellation.',
    isOfficial: true,
  },
  {
    id: 'res-jfs-martinfowler',
    title: 'Martin Fowler — Microservices, Outbox & Strangler Fig',
    provider: 'martinfowler.com',
    category: 'Engineering Blogs',
    trackId: 'JFS-ARCH',
    url: 'https://martinfowler.com/architecture/',
    description:
      'Authoritative enterprise architecture essays on Strangler Fig Application, CQRS, Event-Driven patterns, and Modular Monoliths.',
    isOfficial: false,
  },

  // YouTube Courses
  {
    id: 'res-jfs-yt-danvega',
    title: 'Dan Vega — Spring Boot 3, Virtual Threads & Spring Security 6',
    provider: 'YouTube · Dan Vega',
    category: 'YouTube Courses',
    trackId: 'JFS_BOTH',
    url: 'https://www.youtube.com/@danvega',
    description:
      'Clear production-focused walkthroughs of modern Spring Boot 3 REST APIs, Security FilterChains, ProblemDetail, and Actuator.',
    isOfficial: false,
  },
  {
    id: 'res-jfs-yt-laurspilca',
    title: 'Laur Spilca — Spring Security & Spring Transactions Deep Dive',
    provider: 'YouTube · Laur Spilca',
    category: 'YouTube Courses',
    trackId: 'JFS-CORE',
    url: 'https://www.youtube.com/@laurspilca',
    description:
      'Unmatched visual breakdown of Spring Security OAuth2/JWT filter flows and `@Transactional` proxy propagation internals.',
    isOfficial: false,
  },
  {
    id: 'res-jfs-yt-bytebytego',
    title: 'ByteByteGo / Gaurav Sen — High-Scale System Design',
    provider: 'YouTube · System Design',
    category: 'YouTube Courses',
    trackId: 'JFS-ARCH',
    url: 'https://www.youtube.com/@ByteByteGo',
    description:
      'Visual HLD architecture breakdowns for rate limiters, Kafka outbox payment pipelines, Redis caching, and database sharding.',
    isOfficial: false,
  },
  {
    id: 'res-jfs-yt-jackherrington',
    title: 'Jack Herrington — Senior React 18/19, TypeScript & State Architecture',
    provider: 'YouTube · Jack Herrington',
    category: 'YouTube Courses',
    trackId: 'JFS-CORE',
    url: 'https://www.youtube.com/@jherr',
    description:
      'Pragmatic senior React patterns: Hooks pitfalls, Zustand/TanStack Query, performance profiling, and micro-frontends.',
    isOfficial: false,
  },

  // Question Sets & Repos
  {
    id: 'res-jfs-sysdesign-primer',
    title: 'System Design Primer (GitHub)',
    provider: 'GitHub · donnemartin',
    category: 'Question Sets & Repos',
    trackId: 'JFS-ARCH',
    url: 'https://github.com/donnemartin/system-design-primer',
    description:
      'Classic open-source system design reference covering load balancers, caching, database replication, CAP theorem, and tradeoffs.',
    isOfficial: false,
  },
  {
    id: 'res-jfs-neetcode',
    title: 'NeetCode 150 — Curated Coding Interview Patterns',
    provider: 'NeetCode',
    category: 'Question Sets & Repos',
    trackId: 'JFS-CORE',
    url: 'https://neetcode.io/practice',
    description:
      'Targeted DSA patterns (HashMap, Two Pointers, Sliding Window, Stack, Trees/Graphs) matching Deloitte Round 1 live coding.',
    isOfficial: false,
  },
  {
    id: 'res-jfs-kafka-docs',
    title: 'Apache Kafka & Confluent Architecture Documentation',
    provider: 'Apache / Confluent',
    category: 'SDK & Protocol',
    trackId: 'JFS_BOTH',
    url: 'https://kafka.apache.org/documentation/',
    description:
      'Canonical mechanics on partition ordering, consumer group rebalancing, `acks=all`, idempotent producers, and transactions.',
    isOfficial: true,
  },
  {
    id: 'res-jfs-k8s-probes',
    title: 'Kubernetes Configure Liveness, Readiness & Startup Probes',
    provider: 'Kubernetes CNCF',
    category: 'Official Docs',
    trackId: 'JFS-ARCH',
    url: 'https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/',
    description:
      'Official K8s probe configuration, `preStop` lifecycle hooks, and zero-downtime deployment patterns.',
    isOfficial: true,
  },
  {
    id: 'res-jfs-refactoring-guru',
    title: 'Refactoring.Guru — Design Patterns & Code Smells (Java)',
    provider: 'Refactoring.Guru',
    category: 'Practice & Study',
    trackId: 'JFS-CORE',
    url: 'https://refactoring.guru/design-patterns/java',
    description:
      'Visual Java examples of SOLID refactoring, code smells, and Strategy/Decorator/Factory/Observer/Builder patterns.',
    isOfficial: false,
  },
  {
    id: 'res-jfs-spring-cloud',
    title: 'Spring Cloud Reference (Gateway, Config & CircuitBreaker)',
    provider: 'Broadcom / Spring',
    category: 'Official Docs',
    trackId: 'JFS_BOTH',
    url: 'https://docs.spring.io/spring-cloud/reference/index.html',
    description:
      'Official docs for Spring Cloud Gateway, Spring Cloud Config Server, and Resilience4j circuit breaking.',
    isOfficial: true,
  },
  {
    id: 'res-jfs-junit-testcontainers',
    title: 'JUnit 5 User Guide & Testcontainers for Java',
    provider: 'JUnit / AtomicJar',
    category: 'Official Docs',
    trackId: 'JFS_BOTH',
    url: 'https://java.testcontainers.org/modules/databases/postgres/',
    description:
      'Official guides for JUnit 5 parameterized tests, `@ServiceConnection`, PostgreSQLContainer, and KafkaContainer.',
    isOfficial: true,
  },
  {
    id: 'res-jfs-use-the-index',
    title: 'Use The Index, Luke — SQL Indexing, Joins & Pagination',
    provider: 'Markus Winand',
    category: 'Engineering Blogs',
    trackId: 'JFS_BOTH',
    url: 'https://use-the-index-luke.com/',
    description:
      'Essential developer guide to B-Tree composite indexes, execution plans, keyset cursor pagination, and slow SQL tuning.',
    isOfficial: false,
  },
  {
    id: 'res-jfs-nosql-modeling',
    title: 'MongoDB Data Modeling & AWS DynamoDB Single-Table Design',
    provider: 'MongoDB / AWS',
    category: 'Official Docs',
    trackId: 'JFS_BOTH',
    url: 'https://www.mongodb.com/docs/manual/data-modeling/',
    description:
      'NoSQL schema patterns: embedding vs referencing, avoiding 16MB unbounded arrays, and DynamoDB access-pattern keys.',
    isOfficial: true,
  },
  {
    id: 'res-jfs-leetcode-sql50',
    title: 'LeetCode SQL 50 & Java Collections/DSA Practice',
    provider: 'LeetCode',
    category: 'Question Sets & Repos',
    trackId: 'JFS-CORE',
    url: 'https://leetcode.com/studyplan/top-sql-50/',
    description:
      'Hands-on SQL window functions, LEFT JOIN null traps, and medium array/map/sliding-window problems matching Round 1.',
    isOfficial: false,
  },
  {
    id: 'res-jfs-exercism',
    title: 'Exercism — Java & TypeScript Practice Tracks',
    provider: 'Exercism',
    category: 'Practice & Study',
    trackId: 'JFS-CORE',
    url: 'https://exercism.org/tracks/java',
    description:
      'Clean OOP, Collections, Streams, and TypeScript exercises with mentor-style refactoring feedback.',
    isOfficial: false,
  },
  {
    id: 'res-jfs-mdn-css-a11y',
    title: 'MDN Web Docs — Responsive CSS Grid, Flexbox & ARIA Accessibility',
    provider: 'MDN / Mozilla',
    category: 'Official Docs',
    trackId: 'JFS-CORE',
    url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Accessibility',
    description:
      'Authoritative UI engineering reference covering semantic HTML5, WCAG keyboard navigation, Grid/Flexbox, and cross-browser support.',
    isOfficial: true,
  },
  {
    id: 'res-jfs-rtl-playwright',
    title: 'Testing Library (React) & Playwright E2E Docs',
    provider: 'Testing Library / Microsoft',
    category: 'Official Docs',
    trackId: 'JFS_BOTH',
    url: 'https://testing-library.com/docs/react-testing-library/intro/',
    description:
      'User-centric async UI queries (`findByRole`, `userEvent`), MSW network mocking, and flake-free Playwright E2E testing.',
    isOfficial: true,
  },
  {
    id: 'res-jfs-patterns-dev',
    title: 'Patterns.dev — Modern React Component & Performance Patterns',
    provider: 'Patterns.dev',
    category: 'Engineering Blogs',
    trackId: 'JFS-CORE',
    url: 'https://www.patterns.dev/react',
    description:
      'Deep guides on Compound Components, Hooks patterns, dynamic import code splitting, and virtualization.',
    isOfficial: false,
  },
  {
    id: 'res-jfs-vite-openapi',
    title: 'Vite Guide & OpenAPI TypeScript Contract Codegen',
    provider: 'Vite / OpenAPI Tools',
    category: 'SDK & Protocol',
    trackId: 'JFS_BOTH',
    url: 'https://vite.dev/guide/build.html',
    description:
      'Production bundler chunk optimization, immutable asset caching, and contract-driven OpenAPI -> TypeScript/Java client codegen.',
    isOfficial: true,
  },
  {
    id: 'res-jfs-interview-handbook',
    title: 'Tech Interview Handbook & HelloInterview System Design',
    provider: 'GitHub / HelloInterview',
    category: 'Question Sets & Repos',
    trackId: 'JFS-ARCH',
    url: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/introduction',
    description:
      'Structured 45-minute HLD frameworks covering rate limiters, payment ledgers, caching, and tradeoff communication.',
    isOfficial: false,
  },
];
