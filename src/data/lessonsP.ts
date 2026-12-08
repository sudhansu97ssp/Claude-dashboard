import type { Lesson } from '../types/certification';

// 39 complete CCAR-P lessons aligned to Exam Guide v1.1 weights across 7 domains:
// p-d1 Integration (21%): 8 | p-d2 Solution Design (18%): 7 | p-d3 Evaluation (17%): 7
// p-d4 Governance (16%): 6 | p-d5 Models & Context (13%): 5 | p-d6 Dev Enablement (8%): 3 | p-d7 Stakeholder/ADR (7%): 3
export const CCAR_P_LESSONS: Record<string, Lesson[]> = {
  'p-d1': [
    {
      id: 'p-d1-l1',
      domainId: 'p-d1',
      title: '1.1 Connection Protocol Selection: MCP vs. Native API vs. CLI',
      durationMinutes: 15,
      summary:
        'Choose between Model Context Protocol servers, direct in-process API tools, and CLI wrappers based on client diversity and latency.',
      keyTakeaways: [
        'Use direct Messages API tool functions when a single service owns low-latency bespoke logic.',
        'Use shared remote MCP servers (Streamable HTTP) when multiple clients (IDE, Slack, Web) share standardized enterprise connectors.',
        'Use CLI/bash tools selectively inside sandboxed coding agents—avoid exposing unrestricted shells in customer-facing apps.',
      ],
      deepDive: [
        'Protocol proliferation increases maintenance cost. Standardize shared SaaS connectors (Jira, ServiceNow, Confluence) behind versioned MCP gateways.',
      ],
      examTip: 'Choose shared remote MCP servers when multiple AI clients duplicate connectors or auth logic.',
    },
    {
      id: 'p-d1-l2',
      domainId: 'p-d1',
      title: '1.2 Enterprise Hybrid RAG (BM25 + Dense + Reranking)',
      durationMinutes: 16,
      summary:
        'Design retrieval pipelines that capture exact SKUs, clause IDs, and semantic intent simultaneously.',
      keyTakeaways: [
        'Combine dense vector search with BM25 lexical search via Reciprocal Rank Fusion (RRF).',
        'Pass top-40 hybrid candidates through a cross-encoder reranker to select top-8 high-precision chunks.',
        'Pure dense embeddings routinely miss exact alphanumeric identifiers like `XR-9042-B` or `CPT-99214`.',
      ],
      deepDive: [
        'Enterprise technical manuals and legal contracts depend heavily on exact codes alongside conceptual phrasing.',
      ],
      examTip: 'Whenever a RAG scenario fails on part numbers, error codes, or policy numbers, pick Hybrid Search + Reranking.',
    },
    {
      id: 'p-d1-l3',
      domainId: 'p-d1',
      title: '1.3 Contextual Retrieval & Structure-Aware Chunking',
      durationMinutes: 15,
      summary:
        'Preserve document hierarchy, tables, and surrounding context before embedding chunks.',
      keyTakeaways: [
        'Chunk along natural boundaries (headings, clauses, markdown tables) rather than blind fixed character splits.',
        'Use Contextual Retrieval: prepend a concise LLM-generated document/section summary to each chunk prior to indexing.',
        'Include parent section headers and page/clause metadata on every chunk for accurate citations.',
      ],
      deepDive: [
        'An isolated chunk saying "Revenue rose 12% in Q3" is useless unless contextualized with the company name, fiscal year, and report section.',
      ],
      examTip: 'Contextual Retrieval + structure-aware chunking eliminates orphaned pronouns and split legal tables.',
    },
    {
      id: 'p-d1-l4',
      domainId: 'p-d1',
      title: '1.4 Zero-Trust Document ACLs & Multi-Tenant Isolation',
      durationMinutes: 16,
      summary:
        'Enforce user permissions inside the search index query layer before any chunk reaches Claude.',
      keyTakeaways: [
        'Never query indexes with a shared admin service account and filter confidential chunks in the prompt.',
        'Pass verified IdP caller claims (`tenant_id`, `role_groups`) as mandatory metadata filters in every retrieval call.',
        'Maintain separate physical namespaces or strict index partitioning for regulated multi-tenant customers.',
      ],
      deepDive: [
        'Once an unauthorized chunk enters the context window, prompt injection or model slip-ups can leak it in generated prose.',
      ],
      examTip: 'Reject any option enforcing document visibility post-retrieval inside prompts or frontend UI.',
    },
    {
      id: 'p-d1-l5',
      domainId: 'p-d1',
      title: '1.5 Cached Full-Context Injection vs. Vector RAG Trade-offs',
      durationMinutes: 14,
      summary:
        'Evaluate when direct full-document context injection with Prompt Caching outperforms chunked RAG.',
      keyTakeaways: [
        'If a static corpus fits comfortably within Claude’s window (<150k tokens) and updates infrequently, direct injection preserves cross-chapter links.',
        'Pair direct injection with Prompt Caching to cut cached input costs by ~90% and eliminate retrieval infra.',
        'Use RAG when corpora exceed context limits, update continuously, or require fine-grained per-doc ACL filtering.',
      ],
      deepDive: [
        'A 65k-token quarterly compliance handbook often performs dramatically better via cached full-context injection than brittle top-k vector chunking.',
      ],
      examTip: 'Do not force vector RAG onto small, mostly static corpora where cross-references matter.',
    },
    {
      id: 'p-d1-l6',
      domainId: 'p-d1',
      title: '1.6 Enterprise OAuth Delegation & Identity Propagation',
      durationMinutes: 15,
      summary:
        'Propagate verified end-user OAuth tokens cleanly across remote MCP servers and downstream APIs.',
      keyTakeaways: [
        'Use OAuth 2.1 user-delegated token exchange so MCP tools act strictly with the caller’s permissions.',
        'Never embed omnipotent shared service keys inside MCP server configs for interactive user workflows.',
        'Validate token scopes and resource ownership deterministically at every API boundary.',
      ],
      deepDive: [
        'User-delegated OAuth preserves downstream audit logs (Jira/ServiceNow sees *who* triggered the mutation) and enforces least privilege automatically.',
      ],
      examTip: 'Favor per-user OAuth delegation over shared admin service tokens in enterprise MCP meshes.',
    },
    {
      id: 'p-d1-l7',
      domainId: 'p-d1',
      title: '1.7 Idempotent Tool Contracts, Ingestion Pipelines & Freshness',
      durationMinutes: 14,
      summary:
        'Keep RAG indexes fresh incrementally and guarantee safe retries on mutating enterprise integrations.',
      keyTakeaways: [
        'Require deterministic `idempotency_key` parameters on mutating MCP/API tools so 5xx retries never duplicate records.',
        'Use event-driven incremental document ingestion (webhooks/CDC) with tombstones for deleted/revoked docs.',
        'Version document embeddings so index re-builds roll out zero-downtime via alias swaps.',
      ],
      deepDive: [
        'Stale permissions or deleted HR policies lingering in vector stores represent a silent compliance hazard—implement deletion propagation.',
      ],
      examTip: 'Add idempotency keys for mutating retries and incremental CDC/deletion sync for RAG freshness.',
    },
    {
      id: 'p-d1-l8',
      domainId: 'p-d1',
      title: '1.8 Enterprise Observability & OpenTelemetry Integration',
      durationMinutes: 14,
      summary:
        'Trace distributed AI workflows end-to-end across gateways, RAG retrievers, MCP servers, and Claude calls.',
      keyTakeaways: [
        'Propagate W3C `traceparent` / correlation IDs from ingress API through retrieval, MCP tools, and model turns.',
        'Emit structured spans for `ttft_ms`, `input_tokens`, `cache_read_tokens`, `stop_reason`, and tool latency.',
        'Redact raw PII/PHI from observability spans before exporting to APM dashboards.',
      ],
      deepDive: [
        'Without unified distributed tracing, diagnosing whether a 6s spike came from vector retrieval, MCP Auth, or model prefill is guesswork.',
      ],
      examTip: 'Instrument end-to-end correlation IDs while scrubbing PII before telemetry export.',
    },
  ],

  'p-d2': [
    {
      id: 'p-d2-l1',
      domainId: 'p-d2',
      title: '2.1 Evaluating Deployment Surfaces: Direct API vs. Bedrock vs. Vertex vs. Managed Agents',
      durationMinutes: 16,
      summary:
        'Select the right hosting surface based on cloud residency, VPC isolation, billing consolidation, and operational ownership.',
      keyTakeaways: [
        'Anthropic Direct API: fastest access to newest features/betas, Prompt Caching, Message Batches, and Managed Agents.',
        'AWS Bedrock / GCP Vertex AI: ideal when enterprises mandate existing cloud IAM, VPC PrivateLink, KMS keys, or regional residency inside AWS/GCP.',
        'Claude Managed Agents / Agent SDK: choose Managed Agents for hosted cloud sandboxes vs Agent SDK when self-hosting inside your own VPC.',
      ],
      deepDive: [
        'An enterprise already standardized on AWS PrivateLink, IAM roles, and consolidated AWS billing often selects Claude on Amazon Bedrock, whereas teams wanting zero-infra cloud sandboxes adopt Managed Agents.',
      ],
      examTip: 'Match deployment surface to hard constraints: VPC/IAM/cloud billing -> Bedrock/Vertex; latest native features -> Direct API; hosted sandbox -> Managed Agents.',
    },
    {
      id: 'p-d2-l2',
      domainId: 'p-d2',
      title: '2.2 Scope Definition: Claude Automation vs. Human Workflows',
      durationMinutes: 14,
      summary:
        'Decompose enterprise processes cleanly between deterministic code, Claude reasoning, and human judgment.',
      keyTakeaways: [
        'Keep deterministic calculations, tax formulas, and exact lookups in traditional code—never ask an LLM to do arithmetic it doesn’t need to do.',
        'Assign Claude ambiguous language synthesis, unstructured extraction, and tool planning.',
        'Reserve human experts for subjective policy exceptions, high-financial-impact sign-offs, and accountability.',
      ],
      deepDive: [
        'Great architects shrink AI blast radius by offloading exact math, RBAC, and schema checks to deterministic services.',
      ],
      examTip: 'Do not use Claude for deterministic math, sorting, or SQL joins when code/DB queries can run directly.',
    },
    {
      id: 'p-d2-l3',
      domainId: 'p-d2',
      title: '2.3 Constraint-Driven Architecture Selection (SLAs & Cost Caps)',
      durationMinutes: 15,
      summary:
        'Let non-negotiable latency, throughput, residency, and budget boundaries filter candidate topologies fast.',
      keyTakeaways: [
        'Sub-2s TTFT SLAs require SSE streaming, cached static prefixes, fast model tiers, and minimal sequential hops.',
        'Hard data-residency mandates require regional cloud endpoints enforced at the API gateway.',
        'Tight budget caps require tiered routing, caching, and batching.',
      ],
      deepDive: [
        'The technically "fanciest" 4-agent debate pattern is always wrong when a scenario specifies a 1.8s interactive latency cap.',
      ],
      examTip: 'Read numeric constraints in the final two sentences first; eliminate any option violating a hard SLA.',
    },
    {
      id: 'p-d2-l4',
      domainId: 'p-d2',
      title: '2.4 Message Batches API vs. Real-Time SSE Streaming',
      durationMinutes: 13,
      summary:
        'Split asynchronous bulk processing from interactive low-latency user experiences.',
      keyTakeaways: [
        'Message Batches API: 50% token cost savings, asynchronous 24h completion window, avoids synchronous 429 concurrency churn.',
        'SSE Streaming: delivers tokens progressively for interactive chat/copilots to minimize perceived wait.',
        'Never route live user chat through Batches, and never run 80k overnight PDFs through synchronous Opus streams.',
      ],
      deepDive: [
        'Separating offline batch workloads from interactive tiers protects live customer SLAs from nightly batch rate-limit contention.',
      ],
      examTip: 'Overnight bulk + budget constraint = Message Batches API.',
    },
    {
      id: 'p-d2-l5',
      domainId: 'p-d2',
      title: '2.5 Orchestrator-Worker Decomposition & Context Budgets',
      durationMinutes: 15,
      summary:
        'Architect multi-agent systems with strict step caps, parallel fan-out, and bounded worker payloads.',
      keyTakeaways: [
        'Decompose orthogonal sub-tasks across parallel workers to meet tight wall-clock SLAs.',
        'Enforce per-agent token budgets and recursion-depth limits to prevent runaway loops.',
        'Require workers to return typed schemas rather than verbose prose dumps.',
      ],
      deepDive: [
        'Bounded parallel orchestration gives frontier quality on multi-source synthesis while staying predictable.',
      ],
      examTip: 'Always pair multi-agent designs with per-step budgets, depth caps, and compact structured worker returns.',
    },
    {
      id: 'p-d2-l6',
      domainId: 'p-d2',
      title: '2.6 Durable State Persistence & Async Event Resumption',
      durationMinutes: 14,
      summary:
        'Build fault-tolerant workflows spanning webhooks, pod restarts, and multi-hour human approvals.',
      keyTakeaways: [
        'Persist workflow state and serialized message checkpoints externally in durable DBs/queues.',
        'Key execution state by idempotent correlation IDs so webhook callbacks resume cleanly.',
        'Avoid long-lived open synchronous HTTP connections for workflows waiting on humans or external jobs.',
      ],
      deepDive: [
        'Durable state machines ensure zero lost progress across container autoscaling or regional failovers.',
      ],
      examTip: 'Multi-hour waits require external durable checkpoint persistence, never open sockets or client browser state.',
    },
    {
      id: 'p-d2-l7',
      domainId: 'p-d2',
      title: '2.7 Closed-Loop Telemetry & Continuous Improvement Loops',
      durationMinutes: 13,
      summary:
        'Feed production edits, user overrides, and escalation logs back into evaluation datasets.',
      keyTakeaways: [
        'Log user acceptance vs. manual edits on AI drafts as high-signal implicit quality metrics.',
        'Route failed/escalated traces into weekly golden-dataset curation workflows.',
        'Never retrain or auto-mutate production prompts without gated CI evaluation.',
      ],
      deepDive: [
        'Production telemetry turns real edge cases into permanent regression protection.',
      ],
      examTip: 'Connect production overrides/escalations back to golden dataset curation—never auto-edit live prompts unvalidated.',
    },
  ],

  'p-d3': [
    {
      id: 'p-d3-l1',
      domainId: 'p-d3',
      title: '3.1 Defining Business-Aligned Evaluation Metrics',
      durationMinutes: 14,
      summary:
        'Connect offline precision/recall metrics directly to unit economics and business failure costs.',
      keyTakeaways: [
        'Measure asymmetric error costs (e.g., false-negative compliance miss vs false-positive human review).',
        'Track task completion rate, escalation rate, cost-per-resolved-ticket, and p95 latency together.',
        'Avoid optimizing a single vanity metric like raw token output length.',
      ],
      deepDive: [
        'A model saving $0.01/call that raises human escalation by 15% loses money overall.',
      ],
      examTip: 'Evaluate systems on end-to-end business resolution cost and error asymmetry.',
    },
    {
      id: 'p-d3-l2',
      domainId: 'p-d3',
      title: '3.2 Curating Stratified Golden Datasets & CI Gates',
      durationMinutes: 15,
      summary:
        'Build representative test suites covering core paths, rare edge cases, and adversarial inputs.',
      keyTakeaways: [
        'Stratify golden sets across real production traffic distributions plus high-risk edge cases.',
        'Run golden suites automatically in CI on every prompt, tool schema, or model snapshot change.',
        'Version-control golden datasets alongside code and prevent test leakage.',
      ],
      deepDive: [
        'Manual spot-checking of 10 examples cannot detect 5% regressions across subtle policy categories.',
      ],
      examTip: 'Make automated CI golden-dataset evals a mandatory gate before production promotion.',
    },
    {
      id: 'p-d3-l3',
      domainId: 'p-d3',
      title: '3.3 Multi-Tier Graders: Code Assertions + Calibrated LLM Judges',
      durationMinutes: 16,
      summary:
        'Layer fast deterministic checks ahead of rubric-based LLM-as-a-judge evaluators.',
      keyTakeaways: [
        'Tier 1 (Code): zero-cost deterministic checks (JSON schema, regex, cited doc existence, tool args).',
        'Tier 2 (Model): LLM-as-a-judge scoring explicit binary/rubric criteria.',
        'Tier 3 (Human): periodic expert labeling to calibrate judge alignment (Cohen’s kappa).',
      ],
      deepDive: [
        'Running deterministic assertions first catches structural failures instantly without paying judge token overhead.',
      ],
      examTip: 'Never trust uncalibrated 1–10 scalar LLM judges without periodic human agreement audits.',
    },
    {
      id: 'p-d3-l4',
      domainId: 'p-d3',
      title: '3.4 Mitigating LLM-Judge Biases (Position & Verbosity)',
      durationMinutes: 14,
      summary:
        'Eliminate systematic skew in pairwise and rubric model evaluations.',
      keyTakeaways: [
        'Neutralize position bias by evaluating pairwise comparisons in swapped orders (A/B and B/A).',
        'Counter verbosity bias via explicit conciseness penalties and criterion-by-criterion rubrics.',
        'Use deterministic temperatures (0.0) for judge reproducibility.',
      ],
      deepDive: [
        'If a judge picks Option A 68% of the time even on identical pairs, A/B prompt promotion decisions are invalid.',
      ],
      examTip: 'Bidirectional order swapping (A/B + B/A) is the canonical fix for pairwise judge position bias.',
    },
    {
      id: 'p-d3-l5',
      domainId: 'p-d3',
      title: '3.5 A/B Experimentation & Shadow Traffic Benchmarking',
      durationMinutes: 14,
      summary:
        'Compare candidate prompts, retrievers, and model tiers statistically on live distributions.',
      keyTakeaways: [
        'Use shadow traffic replay or randomized user-bucket A/B tests with clear sample-size power.',
        'Monitor guardrail metrics (error rate, latency p95, escalation rate) alongside quality lift.',
        'Verify statistical significance before declaring a winner.',
      ],
      deepDive: [
        'A/B testing with sticky user-session assignment prevents jarring tone shifts mid-conversation.',
      ],
      examTip: 'Always benchmark cost-saving changes against golden evals and live A/B or shadow metrics.',
    },
    {
      id: 'p-d3-l6',
      domainId: 'p-d3',
      title: '3.6 Diagnosing Quadratic Token Bloat & Latency Bottlenecks',
      durationMinutes: 15,
      summary:
        'Pinpoint why multi-turn agent spend explodes and how prefill vs decode affects SLAs.',
      keyTakeaways: [
        'Unpruned raw tool payloads resend on every turn, driving quadratic input token growth.',
        'Cap tool payload size at ingestion and compact older resolved turns.',
        'Optimize TTFT via Prompt Caching, compact prefixes, and appropriate thinking budgets.',
      ],
      deepDive: [
        'Telemetry showing 95k input tokens at turn 8 almost always traces back to uncompacted tool dumps.',
      ],
      examTip: 'Fix quadratic turn-over-turn token inflation by truncating/compacting historical tool_result payloads.',
    },
    {
      id: 'p-d3-l7',
      domainId: 'p-d3',
      title: '3.7 Production Drift Detection & Continuous Regression Alerts',
      durationMinutes: 13,
      summary:
        'Detect silent quality degradation caused by upstream doc changes, user shift, or API regressions.',
      keyTakeaways: [
        'Alert on rising schema retries, `max_tokens` hits, refusal spikes, and cache-hit drops.',
        'Sample live production traffic weekly for continuous rubric grading.',
        'Trigger automated rollback playbooks when canary KPIs breach thresholds.',
      ],
      deepDive: [
        'A subtle drop in cache hit ratio from 85% to 5% can double latency and triple spend overnight.',
      ],
      examTip: 'Monitor cache hit ratio, stop_reason distribution, and escalation spikes continuously.',
    },
  ],

  'p-d4': [
    {
      id: 'p-d4-l1',
      domainId: 'p-d4',
      title: '4.1 Defense-in-Depth: Enforce Outside the Model',
      durationMinutes: 15,
      summary:
        'Implement deterministic policy engines, spend ceilings, and ownership checks in code.',
      keyTakeaways: [
        'System prompts are guidance; deterministic backend code enforces security and spend caps.',
        'Inject authenticated user/tenant IDs from verified JWTs—never accept them from chat inputs.',
        'Use pre-execution policy checks and post-execution output validators.',
      ],
      deepDive: [
        'If an agent can issue refunds, enforce the $75 ceiling inside the refund service itself.',
      ],
      examTip: 'Golden CCAR-P rule: never trust prompt-only rules for authorization or financial limits.',
    },
    {
      id: 'p-d4-l2',
      domainId: 'p-d4',
      title: '4.2 Defending Against Indirect Prompt Injection',
      durationMinutes: 16,
      summary:
        'Protect agents reading untrusted emails, web pages, PR diffs, or retrieved documents.',
      keyTakeaways: [
        'Wrap untrusted content in strict XML delimiters (`<untrusted_email>`).',
        'Apply least-privilege tool scoping: strip or gate high-blast-radius mutating tools when processing external text.',
        'Require mandatory out-of-band MFA/HITL approval before executing sensitive transfers or deletions.',
      ],
      deepDive: [
        'Hidden adversarial instructions inside vendor emails or PR comments cannot trigger wire transfers if mutating tools require deterministic HITL approval.',
      ],
      examTip: 'Combine delimiter isolation with strict tool least-privilege and HITL confirmation.',
    },
    {
      id: 'p-d4-l3',
      domainId: 'p-d4',
      title: '4.3 Failure-Mode Tracking & High-Risk HITL Escalation Gates',
      durationMinutes: 14,
      summary:
        'Catalog AI failure modes and enforce human sign-off on irreversible or regulated actions.',
      keyTakeaways: [
        'Maintain a living FMEA (Failure Modes & Effects Analysis) covering hallucination, tool misuse, and data leaks.',
        'Define deterministic confidence and impact thresholds triggering human review.',
        'Require explicit human sign-off in clinical, legal, lending, and high-value financial mutations.',
      ],
      deepDive: [
        'High-risk domains pair AI speed (drafting, summarizing) with human accountability (review and commit).',
      ],
      examTip: 'Auto-executing clinical prescriptions or large wires without human sign-off is always wrong.',
    },
    {
      id: 'p-d4-l4',
      domainId: 'p-d4',
      title: '4.4 Regulatory Compliance (HIPAA, GDPR, SOC2, FedRAMP) & ZDR',
      durationMinutes: 15,
      summary:
        'Satisfy regional residency, zero-training retention, and contractual compliance mandates.',
      keyTakeaways: [
        'Use enterprise endpoints covered by a BAA and Zero Data Retention (ZDR) for sensitive workloads.',
        'Enforce EU/regional data residency via regional Bedrock/Vertex/Enterprise endpoints at the gateway.',
        'Support GDPR deletion requests across vector stores and audit retention policies.',
      ],
      deepDive: [
        'Prompt wording ("Please comply with GDPR") has zero legal or network-residency effect.',
      ],
      examTip: 'Residency and ZDR are infrastructure/contractual controls, not prompt instructions.',
    },
    {
      id: 'p-d4-l5',
      domainId: 'p-d4',
      title: '4.5 Pre-Model PII Redaction & Tokenization Pipelines',
      durationMinutes: 14,
      summary:
        'Minimize sensitive data exposure by scrubbing or tokenizing direct identifiers before inference.',
      keyTakeaways: [
        'Run deterministic PII scrubbers/tokenizers (SSN, card numbers, phone, MRN) before sending prompts to Claude.',
        'Re-hydrate reversible tokens only inside trusted internal boundaries if needed.',
        'Never log unmasked PHI/PII into external analytics or tracing vendors.',
      ],
      deepDive: [
        'Data minimization reduces breach impact and speeds up enterprise InfoSec sign-off.',
      ],
      examTip: 'Scrub PII pre-model and mask observability logs before exporting.',
    },
    {
      id: 'p-d4-l6',
      domainId: 'p-d4',
      title: '4.6 Immutable Audit Trails & Regulatory Reconstructability',
      durationMinutes: 13,
      summary:
        'Guarantee every AI-assisted decision can be reconstructed months later for auditors.',
      keyTakeaways: [
        'Persist immutable logs keyed by correlation ID: prompt version hash, retrieved doc IDs, tool args/results, model ID, and human approver.',
        'Never rely on ephemeral Kubernetes pod stdout logs for compliance records.',
        'Store logs in WORM / tamper-evident audit storage matching retention regulations.',
      ],
      deepDive: [
        'Auditors ask *why* a decision occurred months ago—only versioned provenance logging provides that answer.',
      ],
      examTip: 'Record prompt version + retrieved doc IDs + tool trace + human sign-off in immutable audit storage.',
    },
  ],

  'p-d5': [
    {
      id: 'p-d5-l1',
      domainId: 'p-d5',
      title: '5.1 Strategic Model Tiering (Haiku vs. Sonnet vs. Opus)',
      durationMinutes: 14,
      summary:
        'Match workload latency, throughput, and reasoning depth to the right Claude family tier.',
      keyTakeaways: [
        'Haiku: sub-second classification, intent routing, guardrail checks, simple extraction at massive throughput.',
        'Sonnet: optimal balance for coding agents, RAG synthesis, and daily enterprise workflows.',
        'Opus: deep architectural synthesis, multi-document M&A analysis, and hard debugging.',
      ],
      deepDive: [
        'Running 400 req/s of intent routing on Opus destroys both latency SLAs and unit economics.',
      ],
      examTip: 'Always assign each sub-workload to the smallest tier that passes your golden eval threshold.',
    },
    {
      id: 'p-d5-l2',
      domainId: 'p-d5',
      title: '5.2 Cascading Model Routers & Confidence Escalation',
      durationMinutes: 14,
      summary:
        'Cut inference spend 50–70% by resolving easy queries on fast tiers and escalating hard ones.',
      keyTakeaways: [
        'Attempt initial triage/resolution with Haiku or Sonnet; escalate to Opus only on low-confidence or complex flags.',
        'Benchmark escalation thresholds against golden datasets to verify accuracy parity.',
        'Monitor escalation rates in production as an early-warning signal for drift.',
      ],
      deepDive: [
        'Cascading routers capture frontier quality on the hardest 15% of traffic while paying fast-tier rates on the easiest 85%.',
      ],
      examTip: 'Combine a fast-tier attempt with deterministic complexity/confidence escalation triggers.',
    },
    {
      id: 'p-d5-l3',
      domainId: 'p-d5',
      title: '5.3 Extended Thinking Budgeting & Latency Trade-offs',
      durationMinutes: 13,
      summary:
        'Apply `thinking` budgets selectively so reasoning quality improves without blowing live SLAs.',
      keyTakeaways: [
        'Extended Thinking increases pre-answer latency proportionally to `budget_tokens`.',
        'Disable or minimize thinking on <2s TTFT interactive routing/Q&A; reserve large budgets for async/complex analysis.',
        'Account for thinking tokens in total cost and `max_tokens` headroom.',
      ],
      deepDive: [
        'Maxing out Extended Thinking across live chat pipelines is a classic CCAR-P latency anti-pattern.',
      ],
      examTip: 'Cap or disable Extended Thinking on latency-critical interactive chat paths.',
    },
    {
      id: 'p-d5-l4',
      domainId: 'p-d5',
      title: '5.4 Versioned Prompt Registries & Model Snapshot Pinning',
      durationMinutes: 14,
      summary:
        'Govern prompts and model snapshots with GitOps discipline, CI evals, and instant rollbacks.',
      keyTakeaways: [
        'Store prompts in Git / a Versioned Prompt Registry—never edit live prompt strings unvalidated in production config.',
        'Pin explicit dated model snapshots in production; test newer snapshots against golden evals before Canary promotion.',
        'Tag releases so regressions roll back in seconds.',
      ],
      deepDive: [
        'Unpinned floating aliases or ad-hoc prompt edits cause silent formatting and latency breakages.',
      ],
      examTip: 'Pin exact model snapshots and gate prompt/model promotions with automated CI evals.',
    },
    {
      id: 'p-d5-l5',
      domainId: 'p-d5',
      title: '5.5 Enterprise Context Engineering & Multi-Turn Guardrails',
      durationMinutes: 13,
      summary:
        'Design high-signal context pipelines combining caching, compaction, and structural boundaries.',
      keyTakeaways: [
        'Structure context cleanly: static instructions/tools cached first, retrieved ACL-filtered chunks next, dynamic turn state last.',
        'Prune stale tool outputs deterministically before hitting window degradation.',
        'Combine structural XML delimiters with schema-enforced outputs.',
      ],
      deepDive: [
        'Context engineering treats the context window as scarce, structured working memory rather than an append-only dumping ground.',
      ],
      examTip: 'Order context for cache hits and compact stale payloads to preserve accuracy.',
    },
  ],

  'p-d6': [
    {
      id: 'p-d6-l1',
      domainId: 'p-d6',
      title: '6.1 Enterprise Claude Code Policies & Internal MCP Catalogs',
      durationMinutes: 14,
      summary:
        'Eliminate shadow AI risk by packaging vetted MCP connectors and managed Claude Code policies.',
      keyTakeaways: [
        'Distribute org-wide allow/deny rules and approved MCP registries via enterprise managed settings.',
        'Publish vetted internal MCP connectors behind corporate OAuth/API gateways.',
        'Provide standardized `CLAUDE.md` and `.claude/rules/` starter templates per tech stack.',
      ],
      deepDive: [
        'Banning AI without providing a safe paved road drives engineers toward unvetted personal keys and third-party tools.',
      ],
      examTip: 'Build a paved road (approved MCP catalog + managed policies + gateway) instead of blanket bans.',
    },
    {
      id: 'p-d6-l2',
      domainId: 'p-d6',
      title: '6.2 Packaging Agent SDK Workflows & Automated CI Quality Gates',
      durationMinutes: 14,
      summary:
        'Prevent AI-accelerated PR volume from overwhelming senior code reviewers.',
      keyTakeaways: [
        'Couple AI coding adoption with strict automated CI gates (tests, typechecks, SAST, coverage, PR size checks).',
        'Shift mechanical verification onto CI bots and `PostToolUse` hooks so human reviewers focus on architecture.',
        'Package shared Agent SDK scaffolds with built-in telemetry, retries, and budget caps.',
      ],
      deepDive: [
        'If AI doubles PR output without automated CI filtering, senior reviewer burnout and bug rates spike together.',
      ],
      examTip: 'Resolve AI-PR review bottlenecks via automated CI gates and standardized `CLAUDE.md`/hook templates.',
    },
    {
      id: 'p-d6-l3',
      domainId: 'p-d6',
      title: '6.3 Developer Enablement, Runbooks & Incident Debugging',
      durationMinutes: 12,
      summary:
        'Equip platform and product teams with operational playbooks for rate limits, context bloat, and auth drift.',
      keyTakeaways: [
        'Publish clear runbooks for 429/529 spikes, cache-miss regressions, MCP OAuth expiration, and prompt rollbacks.',
        'Run internal office hours and curate real architectural postmortems.',
        'Track developer adoption alongside quality metrics (change failure rate, MTTR), not just lines generated.',
      ],
      deepDive: [
        'DORA metrics (deployment frequency, change failure rate, MTTR) keep AI productivity honest.',
      ],
      examTip: 'Measure enablement by quality-adjusted velocity (DORA/defect rate), not raw lines of code.',
    },
  ],

  'p-d7': [
    {
      id: 'p-d7-l1',
      domainId: 'p-d7',
      title: '7.1 Technical Discovery, Feasibility & Build-vs-Buy Assessment',
      durationMinutes: 14,
      summary:
        'Uncover regulatory constraints, latency SLAs, and baseline human metrics before committing to code.',
      keyTakeaways: [
        'Surface hard constraints (residency, HIPAA/GDPR, HITL laws, latency SLAs) during initial discovery.',
        'Quantify current human baseline error rates, processing time, and unit cost for ROI benchmarking.',
        'Evaluate whether native SaaS/Managed Agents or custom Agent SDK pipelines fit organizational maturity.',
      ],
      deepDive: [
        'Starting architecture design before confirming data residency or legal sign-off requirements causes costly rework.',
      ],
      examTip: 'Discovery must lock down hard compliance/SLA constraints and baseline human KPIs first.',
    },
    {
      id: 'p-d7-l2',
      domainId: 'p-d7',
      title: '7.2 Architecture Decision Records (ADRs) & Executive Trade-offs',
      durationMinutes: 14,
      summary:
        'Document model, RAG, hosting, and safety decisions transparently in ADRs for governance and stakeholders.',
      keyTakeaways: [
        'Record context, hard constraints, considered alternatives, chosen architecture, and quantified trade-offs in formal ADRs.',
        'Translate probabilistic accuracy into business terms (confidence bands, HITL staffing cost, false-positive impact).',
        'Review ADRs jointly with Security, Legal, Product, and Platform Engineering before production sign-off.',
      ],
      deepDive: [
        'ADRs prevent future teams from undoing critical choices (like why cached full-context beat vector RAG or why Bedrock EU was mandated).',
      ],
      examTip: 'Use ADRs to record constraint-driven trade-offs and align technical + non-technical stakeholders.',
    },
    {
      id: 'p-d7-l3',
      domainId: 'p-d7',
      title: '7.3 Phased Rollout (Shadow -> Canary -> GA) & Operational Handover',
      durationMinutes: 14,
      summary:
        'Transition AI systems safely from pilot to BAU operations with runbooks, SLOs, and rollback triggers.',
      keyTakeaways: [
        'Follow Shadow Mode -> Canary (5–10%) -> Progressive GA with automated rollback triggers on SLA/error breaches.',
        'Deliver a complete operational handover package: SLO dashboards, alert thresholds, escalation trees, and model-migration playbooks.',
        'Never execute an unmonitored big-bang cutover on customer-facing or regulated workflows.',
      ],
      deepDive: [
        'Operational teams inherit the system for years—handover requires clear SLO ownership, prompt rollback steps, and cost alerts.',
      ],
      examTip: 'Always favor Shadow -> Canary -> GA with documented rollback triggers and ops handover runbooks.',
    },
  ],
};
