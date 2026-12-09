import { CCAR_F_LESSONS } from './lessonsF';
import { JFS_ARCH_LESSONS } from './lessonsJfsArch';
import { JFS_CORE_LESSONS } from './lessonsJfsCore';
import { CCAR_P_LESSONS } from './lessonsP';
import type { TrackId, TrackMetadata } from '../types/certification';

export const TRACKS: Record<TrackId, TrackMetadata> = {
  'CCAR-F': {
    id: 'CCAR-F',
    shortName: 'Foundations Architect',
    fullName: 'Claude Certified Architect — Foundations',
    subtitle:
      'Complete 30-lesson curriculum across all 5 weighted exam domains (v1.0): Agentic Architecture, Claude Code Workflows, Prompt & Structured Output, Tool/MCP Integration, and Context Reliability.',
    examCode: 'CCAR-F',
    questionCount: 60,
    durationMinutes: 120,
    passingScore: 720,
    maxScore: 1000,
    feeUsd: 125,
    delivery: 'Pearson VUE (Online Proctored or Test Center)',
    targetAudience:
      'Solution architects, technical leads, and senior engineers with 6+ months building production systems with the Claude API, Agent SDK, Claude Code, and MCP.',
    domains: [
      {
        id: 'f-d1',
        trackId: 'CCAR-F',
        code: 'D1',
        name: 'Agentic Architecture & Orchestration',
        weight: 27,
        description:
          'Agentic execution loops (`stop_reason`), workflows vs agents, hub-and-spoke multi-agent topologies, subagent isolation, Claude Agent SDK, and HITL gates.',
        keyTopics: [
          'Messages API agentic loop (tool_use vs end_turn)',
          'Workflows vs autonomous agents & orchestrator-workers',
          'Subagent context isolation & parallel fan-out',
          'Claude Agent SDK, session persistence & HITL gates',
        ],
        lessons: CCAR_F_LESSONS['f-d1'],
      },
      {
        id: 'f-d2',
        trackId: 'CCAR-F',
        code: 'D2',
        name: 'Claude Code Configuration & Workflows',
        weight: 20,
        description:
          '`CLAUDE.md` hierarchies, `@import` & `.claude/rules/`, custom commands & `SKILL.md` (`context: fork`), `Pre/PostToolUse` hooks, and headless CI/CD.',
        keyTopics: [
          'CLAUDE.md hierarchy & CLAUDE.local.md',
          '@import modularity & path-scoped .claude/rules/',
          'SKILL.md frontmatter & context: fork isolation',
          'Permission rules, hooks & headless CI (claude -p)',
        ],
        lessons: CCAR_F_LESSONS['f-d2'],
      },
      {
        id: 'f-d3',
        trackId: 'CCAR-F',
        code: 'D3',
        name: 'Prompt Engineering & Structured Output',
        weight: 20,
        description:
          'XML-delimited system prompts, edge-case few-shot calibration, strict JSON Schema outputs, semantic post-validation, Prompt Caching, and Extended Thinking.',
        keyTopics: [
          'System prompt framing & XML delimiters',
          'Few-shot boundary calibration',
          'Structured Outputs + semantic retry loops',
          'Prompt Caching prefixes & Extended Thinking',
        ],
        lessons: CCAR_F_LESSONS['f-d3'],
      },
      {
        id: 'f-d4',
        trackId: 'CCAR-F',
        code: 'D4',
        name: 'Tool Design & MCP Integration',
        weight: 18,
        description:
          'Ergonomic ACI tool consolidation, structured `is_error: true` tool recovery, MCP Tools/Resources/Prompts, `.mcp.json`, transports, and scale thresholds.',
        keyTopics: [
          'ACI tool consolidation & pokayoke schemas',
          'Structured tool errors (is_error: true)',
          'MCP Tools vs Resources vs Prompts',
          '.mcp.json env interpolation, stdio vs HTTP & scale limits',
        ],
        lessons: CCAR_F_LESSONS['f-d4'],
      },
      {
        id: 'f-d5',
        trackId: 'CCAR-F',
        code: 'D5',
        name: 'Context Management & Reliability',
        weight: 15,
        description:
          'Countering context rot, preserving `tool_use`/`tool_result` pair integrity during compaction, 429/529 backoff retries, provenance, and regression evals.',
        keyTopics: [
          'Context rot & preserving canonical facts',
          'Safe compaction & tool_use/tool_result pairing',
          'Exponential backoff (429/529) & circuit breakers',
          'Provenance disclosure & CI regression evals',
        ],
        lessons: CCAR_F_LESSONS['f-d5'],
      },
    ],
  },

  'CCAR-P': {
    id: 'CCAR-P',
    shortName: 'Professional Architect',
    fullName: 'Claude Certified Architect — Professional',
    subtitle:
      'Complete 39-lesson enterprise curriculum across all 7 v1.1 domains: Integration (21%), Solution Design (18%), Evaluation (17%), Governance (16%), Models & Context (13%), Dev Enablement (8%), and Stakeholder/ADR Lifecycle (7%).',
    examCode: 'CCAR-P',
    questionCount: 70,
    durationMinutes: 120,
    passingScore: 720,
    maxScore: 1000,
    feeUsd: 175,
    delivery: 'Pearson VUE (Online Proctored or Test Center)',
    targetAudience:
      'Senior enterprise architects, technical directors, and AI platform leads with 3+ years designing distributed systems and owning production Claude deployments end-to-end.',
    domains: [
      {
        id: 'p-d1',
        trackId: 'CCAR-P',
        code: 'D1',
        name: 'Integration (Enterprise Tools, MCP & RAG)',
        weight: 21,
        description:
          'Enterprise protocol selection, Hybrid RAG (BM25 + dense + reranking), Contextual Retrieval, zero-trust document ACLs, OAuth delegation, idempotency, and OTel tracing.',
        keyTopics: [
          'MCP vs Native API vs CLI boundaries',
          'Hybrid RAG, Contextual Retrieval & cached full-context',
          'Zero-trust query-layer document ACLs',
          'OAuth delegation, idempotency & OpenTelemetry',
        ],
        lessons: CCAR_P_LESSONS['p-d1'],
      },
      {
        id: 'p-d2',
        trackId: 'CCAR-P',
        code: 'D2',
        name: 'Solution Design & Architecture',
        weight: 18,
        description:
          'Evaluating hosting surfaces (Direct API, Bedrock, Vertex, Managed Agents), constraint-driven design, Message Batches vs SSE streaming, durable checkpoints, and feedback loops.',
        keyTopics: [
          'Deployment surfaces (Direct API / Bedrock / Vertex / Managed)',
          'Claude vs deterministic code vs human scope',
          'Message Batches (50% savings) vs SSE Streaming',
          'Durable state orchestration & closed-loop telemetry',
        ],
        lessons: CCAR_P_LESSONS['p-d2'],
      },
      {
        id: 'p-d3',
        trackId: 'CCAR-P',
        code: 'D3',
        name: 'Evaluation, Testing & Optimization',
        weight: 17,
        description:
          'Business-aligned metrics, stratified golden datasets in CI, multi-tier graders, debiasing LLM judges, A/B shadow benchmarking, quadratic token diagnostics, and drift alerts.',
        keyTopics: [
          'Business error asymmetry & unit economics',
          'Golden datasets & CI promotion gates',
          'Deterministic checks + calibrated & debiased LLM judges',
          'Quadratic token bloat & production drift alerts',
        ],
        lessons: CCAR_P_LESSONS['p-d3'],
      },
      {
        id: 'p-d4',
        trackId: 'CCAR-P',
        code: 'D4',
        name: 'Governance, Safety & Risk Management',
        weight: 16,
        description:
          'Enforcing safety outside the model, indirect prompt injection defense, FMEA & HITL gates, HIPAA/GDPR/SOC2 & ZDR compliance, PII tokenization, and immutable audit trails.',
        keyTopics: [
          'Enforce outside the model (deterministic RBAC & caps)',
          'Indirect prompt injection defense',
          'ZDR, BAA, regional residency & PII tokenization',
          'Immutable audit provenance & HITL sign-off',
        ],
        lessons: CCAR_P_LESSONS['p-d4'],
      },
      {
        id: 'p-d5',
        trackId: 'CCAR-P',
        code: 'D5',
        name: 'Claude Models, Prompting & Context Engineering',
        weight: 13,
        description:
          'Strategic model tiering (Haiku, Sonnet, Opus), cascading confidence routers, Extended Thinking latency budgets, versioned prompt registries, and context guardrails.',
        keyTopics: [
          'Haiku vs Sonnet vs Opus workload mapping',
          'Cascading routers & confidence escalation',
          'Extended Thinking token budgets vs TTFT',
          'Versioned prompt registries & snapshot pinning',
        ],
        lessons: CCAR_P_LESSONS['p-d5'],
      },
      {
        id: 'p-d6',
        trackId: 'CCAR-P',
        code: 'D6',
        name: 'Developer Productivity & Operational Enablement',
        weight: 8,
        description:
          'Managed enterprise Claude Code policies, vetted internal MCP catalogs, automated CI quality gates preventing PR review bottlenecks, and operational incident runbooks.',
        keyTopics: [
          'Managed Claude Code policies & MCP catalogs',
          'Automated CI gates for AI PR velocity',
          'Incident runbooks & DORA quality metrics',
        ],
        lessons: CCAR_P_LESSONS['p-d6'],
      },
      {
        id: 'p-d7',
        trackId: 'CCAR-P',
        code: 'D7',
        name: 'Stakeholder Communication & Lifecycle Management',
        weight: 7,
        description:
          'Structured technical discovery, Architecture Decision Records (ADRs), executive SLA alignment, Shadow -> Canary -> GA rollouts, and operational handover.',
        keyTopics: [
          'Technical discovery & baseline human KPIs',
          'Architecture Decision Records (ADRs)',
          'Shadow -> Canary -> GA & operational handover',
        ],
        lessons: CCAR_P_LESSONS['p-d7'],
      },
    ],
  },
  'JFS-CORE': {
    id: 'JFS-CORE',
    shortName: 'Java + React Core',
    fullName: 'Java Full Stack & React Core (5 YOE)',
    subtitle: 'Core Java 8–21, Collections, Concurrency, Spring Boot/JPA/Security, Spring AI & React 18/19',
    examCode: 'JFS-CORE',
    questionCount: 60,
    durationMinutes: 90,
    passingScore: 720,
    maxScore: 1000,
    feeUsd: 0,
    delivery: 'Deloitte Technical Rounds 1 & 2 (Live Coding + Deep Dive)',
    targetAudience:
      '5-YOE Senior Software Engineers / Consultants preparing for Java Backend + React frontend interviews at Deloitte & Big-4 engineering practices.',
    domains: [
      {
        id: 'j-d1',
        trackId: 'JFS-CORE',
        code: 'D1',
        name: 'Core Java 8–21, Collections, Streams & Concurrency',
        weight: 24,
        description:
          'Progressive mastery from JVM runtime, Exceptions & SOLID/Generics through HashMap/ConcurrentHashMap internals, Java 8 Functional Interfaces/Optional/Streams, JMM Multithreading, CompletableFuture & Virtual Threads.',
        keyTopics: [
          'JVM memory, immutability, Exceptions (TWR) & SOLID + Generics (PECS)',
          'Collection Framework (HashMap treeification, ConcurrentHashMap, BlockingQueue)',
          'Java 8 Functional Interfaces, Optional traps, Streams Collectors & Records/Sealed',
          'Multithreading (JMM/volatile/ReentrantLock), ThreadPoolExecutor, CompletableFuture & Loom',
        ],
        lessons: JFS_CORE_LESSONS['j-d1'],
      },
      {
        id: 'j-d2',
        trackId: 'JFS-CORE',
        code: 'D2',
        name: 'Spring Framework, Boot 3, JPA, Security 6 & Spring AI',
        weight: 26,
        description:
          'Spring IoC/Bean Lifecycle & AOP proxies, Spring Boot Auto-Config & ProblemDetail errors, Spring Data JPA Entity Lifecycle/@Transactional/N+1/Locking, Spring Security 6 JWT/OAuth2 & Spring AI (ChatClient, RAG, @Tool, Guardrails).',
        keyTopics: [
          'Spring IoC Bean Lifecycle, BeanPostProcessor, AOP proxies & Boot 3 Auto-Configuration',
          'REST Validation, @RestControllerAdvice ProblemDetail & HikariCP tuning',
          'JPA Entity Lifecycle, @Transactional, N+1 fixes, @Version locking & open-in-view=false',
          'Spring Security 6 FilterChain/JWT/IDOR & Spring AI (ChatClient, VectorStore RAG, @Tool)',
        ],
        lessons: JFS_CORE_LESSONS['j-d2'],
      },
      {
        id: 'j-d3',
        trackId: 'JFS-CORE',
        code: 'D3',
        name: 'Microservices, REST & Event-Driven Kafka',
        weight: 20,
        description:
          'Resilience4j circuit breakers & retries, Kafka partitions/DLQ, Transactional Outbox + Idempotency, Saga orchestration vs choreography, and BFF APIs.',
        keyTopics: [
          'Resilience4j CircuitBreaker, Retry & Bulkhead isolation',
          'Kafka ordering, Consumer Groups & @RetryableTopic DLQ',
          'Transactional Outbox + Debezium CDC & Idempotency-Key',
          'Saga orchestration vs choreography & BFF gateways',
        ],
        lessons: JFS_CORE_LESSONS['j-d3'],
      },
      {
        id: 'j-d4',
        trackId: 'JFS-CORE',
        code: 'D4',
        name: 'React 18/19, TypeScript & Frontend Architecture',
        weight: 18,
        description:
          'Fiber reconciliation & keys, Hooks stale closures & AbortController cleanup, TanStack Query vs Redux Toolkit, virtualization & XSS/CSRF hardening.',
        keyTopics: [
          'Reconciliation, key={index} corruption & Context splits',
          'useEffect AbortController race fixes & stale closures',
          'Server state (TanStack Query) vs client state (RTK)',
          'useTransition, virtualization & HttpOnly BFF security',
        ],
        lessons: JFS_CORE_LESSONS['j-d4'],
      },
      {
        id: 'j-d5',
        trackId: 'JFS-CORE',
        code: 'D5',
        name: 'SQL, Indexing, Redis Caching & Performance',
        weight: 12,
        description:
          'B-Tree composite indexes & Keyset pagination, ACID isolation & deadlock ordering, and Cache-Aside Redis stampede prevention.',
        keyTopics: [
          'Leftmost prefix rule & keyset cursor pagination',
          'MVCC isolation levels & canonical lock ordering',
          'Redis Cache-Aside, TTL jitter & afterCommit eviction',
        ],
        lessons: JFS_CORE_LESSONS['j-d5'],
      },
    ],
  },
  'JFS-ARCH': {
    id: 'JFS-ARCH',
    shortName: 'System Design & Deloitte',
    fullName: 'Enterprise System Design & Deloitte Rounds (5 YOE)',
    subtitle: 'High-Scale Architecture, Cloud/K8s, Security, OTel & Client Managerial Rounds',
    examCode: 'JFS-ARCH',
    questionCount: 60,
    durationMinutes: 90,
    passingScore: 720,
    maxScore: 1000,
    feeUsd: 0,
    delivery: 'Deloitte Solution Design, Cloud/DevOps & Managerial/Client Rounds',
    targetAudience:
      '5-YOE Full Stack Leads / Senior Consultants preparing for HLD/LLD whiteboarding, AWS/Azure Kubernetes ops, and Deloitte client/managerial loops.',
    domains: [
      {
        id: 'ja-d1',
        trackId: 'JFS-ARCH',
        code: 'D1',
        name: 'High-Scale Distributed System Design',
        weight: 28,
        description:
          'Redis Lua rate limiters, double-entry payment ledgers, multi-tenant RLS/silo isolation, and CQRS read replicas with lag handling.',
        keyTopics: [
          'Token Bucket + Redis Lua global rate limiters',
          'Double-entry ledger & conditional atomic balance updates',
          'PostgreSQL RLS multi-tenancy vs dedicated DB tiers',
          'CQRS read replicas & read-your-own-writes stickiness',
        ],
        lessons: JFS_ARCH_LESSONS['ja-d1'],
      },
      {
        id: 'ja-d2',
        trackId: 'JFS-ARCH',
        code: 'D2',
        name: 'Cloud, Docker, Kubernetes & CI/CD',
        weight: 22,
        description:
          'Multi-stage container builds & JVM MaxRAMPercentage, K8s Liveness vs Readiness probes, SIGTERM graceful shutdown, and Expand-Contract DB migrations.',
        keyTopics: [
          'MaxRAMPercentage vs cgroup OOMKill (Exit 137)',
          'Readiness vs Liveness probe isolation & preStop drains',
          'Expand-Contract Flyway/Liquibase zero-downtime migrations',
        ],
        lessons: JFS_ARCH_LESSONS['ja-d2'],
      },
      {
        id: 'ja-d3',
        trackId: 'JFS-ARCH',
        code: 'D3',
        name: 'Enterprise Security, OAuth2/OIDC & Compliance',
        weight: 18,
        description:
          'OAuth 2.1 PKCE + BFF HttpOnly cookie flows, BOLA/IDOR authorization enforcement, SSRF mitigation, and Vault/Secrets Manager rotation.',
        keyTopics: [
          'OAuth 2.1 Authorization Code + PKCE & BFF pattern',
          'BOLA/IDOR ownership enforcement & SSRF metadata blocks',
          'Secrets Manager rotation & PII log masking',
        ],
        lessons: JFS_ARCH_LESSONS['ja-d3'],
      },
      {
        id: 'ja-d4',
        trackId: 'JFS-ARCH',
        code: 'D4',
        name: 'Observability, Debugging & Testing Pyramid',
        weight: 16,
        description:
          'OpenTelemetry W3C traceparent propagation, high-cardinality metric safeguards, and Testcontainers Postgres/Kafka integration pipelines.',
        keyTopics: [
          'W3C traceparent & MDC JSON structured log correlation',
          'Avoiding high-cardinality labels in Prometheus/Micrometer',
          'Testcontainers vs H2 illusions & @WebMvcTest slices',
        ],
        lessons: JFS_ARCH_LESSONS['ja-d4'],
      },
      {
        id: 'ja-d5',
        trackId: 'JFS-ARCH',
        code: 'D5',
        name: 'Deloitte Managerial, Agile & Consulting Rounds',
        weight: 16,
        description:
          'Structured 5-YOE STAR leadership stories, Strangler Fig legacy carving, client scope negotiation, and production Sev-1 postmortems.',
        keyTopics: [
          'STAR stories with quantified impact & systemic safeguards',
          'Strangler Fig incremental modernization vs big-bang rewrites',
          'Client trade-off framing, estimation & Sev-1 postmortems',
        ],
        lessons: JFS_ARCH_LESSONS['ja-d5'],
      },
    ],
  },
};
