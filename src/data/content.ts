import { JFS_BLOGS, JFS_RESOURCES } from './contentJfs';
import type { BlogArticle, ResourceItem } from '../types/certification';

export const BLOGS: BlogArticle[] = [
  {
    id: 'blog-long-running-harnesses',
    title: 'Effective Harnesses for Long-Running Agents & Context Compaction',
    subtitle:
      'How Anthropic solves multi-session agent continuity across hours or days without "context anxiety" or lost progress.',
    trackId: 'BOTH',
    category: 'Recent Anthropic Engineering',
    readTimeMinutes: 7,
    publishedLabel: 'Anthropic Engineering Synthesis',
    keyPoints: [
      'Separate an Initializer Agent (sets up environment, test harness, progress artifacts) from incremental Worker sessions.',
      'Bridge discrete context windows via structured artifacts (`progress.json`, git commits, feature checklists) rather than raw logs.',
      'Prevent "context anxiety" (prematurely wrapping up tasks) via clean compaction and explicit progress tracking.',
    ],
    sections: [
      {
        heading: 'Solving the Multi-Session Blank-Slate Problem',
        paragraphs: [
          'Long-horizon coding or research jobs routinely outlive a single 200k-token window. When a new session boots, the model starts with zero memory of prior iterations unless the harness persists high-signal working artifacts.',
          'Anthropic’s engineering blueprint pairs an Initializer pass (creating a structured feature list and test script) with iterative Worker passes that pick one incomplete item, verify tests pass, commit cleanly, and update a structured progress file before handoff.',
        ],
      },
      {
        heading: 'Compaction vs. Context Clearing',
        paragraphs: [
          'Rather than waiting until context overflows and rushing conclusions, proactive compaction clears verbose historical `tool_result` dumps while preserving active plan state and exact canonical identifiers.',
        ],
      },
    ],
  },
  {
    id: 'blog-multi-agent-research',
    title: 'How Anthropic Built Its Multi-Agent Research System',
    subtitle:
      'Production lessons from orchestrator-worker topologies, parallel subagent exploration, token budgets, and coordination evals.',
    trackId: 'BOTH',
    category: 'Recent Anthropic Engineering',
    readTimeMinutes: 8,
    publishedLabel: 'Anthropic Engineering Synthesis',
    keyPoints: [
      'Lead orchestrator dynamically plans search paths and spawns parallel subagents with isolated contexts.',
      'Subagents act as intelligent compressors—filtering raw web/doc noise down to verified structured facts.',
      'Scale compute intentionally: simple queries use 1 agent; complex comparative research scales to parallel subagent fleets.',
    ],
    sections: [
      {
        heading: 'Why Parallel Subagents Outperform Single-Loop Search',
        paragraphs: [
          'Open-ended investigative tasks branch across unrelated domains. A single sequential loop quickly fills its window with stale web pages. Parallel subagents inspect separate facets simultaneously and return distilled claims with exact citations.',
        ],
      },
      {
        heading: 'Avoiding Coordination Failure Modes',
        paragraphs: [
          'Without clear task boundaries, subagents duplicate identical searches or spiral into redundant tool loops. Explicit role scopes, depth=1 recursion limits, and typed return schemas keep multi-agent spend predictable.',
        ],
      },
    ],
  },
  {
    id: 'blog-enforce-outside-model',
    title: 'Why Prompt-Only Guardrails Fail in Production (and How to Enforce Outside the Model)',
    subtitle:
      'The single most decisive architectural principle across both CCAR-F and CCAR-P: separating probabilistic reasoning from deterministic enforcement.',
    trackId: 'BOTH',
    category: 'Governance & Safety',
    readTimeMinutes: 6,
    publishedLabel: 'Architecture Core',
    keyPoints: [
      'System prompts guide behavior; deterministic code enforces security, spend caps, and access control.',
      'Treat retrieved RAG text, user messages, and web scrapes as untrusted inputs susceptible to indirect prompt injection.',
      'Verify user ownership and authorization inside every tool executor using out-of-band session claims.',
    ],
    sections: [
      {
        heading: 'The Probabilistic Boundary Trap',
        paragraphs: [
          'Teams new to LLM engineering often treat the system prompt like a firewall: "Never share PII," "Only issue refunds under $50," or "Only query records belonging to the logged-in user." Under adversarial traffic or indirect prompt injection, prose rules fail.',
        ],
      },
      {
        heading: 'Moving Enforcement to the Harness',
        paragraphs: [
          'In production Claude architectures, Claude proposes actions; your deterministic host runtime authorizes and executes them. Inject `user_id` or `tenant_id` directly from your verified JWT inside the tool runner rather than letting the model pass it as a chat string.',
        ],
        code: `// Production pattern: out-of-band auth + deterministic ceiling
async function issueRefund(sessionUser: AuthUser, input: { orderId: string; amount: number }) {
  const order = await db.orders.findUnique({ where: { id: input.orderId } });
  if (order.ownerId !== sessionUser.id) throw new ForbiddenError();
  if (input.amount > 75) return queueHumanApproval(order.id, input.amount);
  return stripe.refunds.create({ charge: order.chargeId, amount: input.amount });
}`,
      },
    ],
  },
  {
    id: 'blog-resilient-agent-loops',
    title: 'Designing Resilient Agentic Loops: stop_reason, max_tokens, and Context Compaction',
    subtitle:
      'Building production-grade tool loops with the Claude Messages API that never hang, silently truncate, or rot in long sessions.',
    trackId: 'CCAR-F',
    category: 'Agentic Engineering',
    readTimeMinutes: 7,
    publishedLabel: 'Foundations Deep Dive',
    keyPoints: [
      'Drive loop transitions strictly from response.stop_reason ("tool_use" vs "end_turn" vs "max_tokens").',
      'Bound every loop with explicit MAX_STEPS, wall-clock timeout, and token-budget circuit breakers.',
      'Compact verbose historical tool outputs without breaking assistant `tool_use` / user `tool_result` pairs.',
    ],
    sections: [
      {
        heading: 'Stop Reason as a Formal State Machine',
        paragraphs: [
          'Never parse free-form assistant text to decide whether an agent is finished. The Messages API exposes `stop_reason` specifically to govern control flow: `"tool_use"`, `"end_turn"`, `"max_tokens"`, and `"refusal"`.',
        ],
      },
      {
        heading: 'Defeating Quadratic Token Growth',
        paragraphs: [
          'Every turn of an agentic loop resends conversation history. Capping raw tool payloads at ingestion and compacting older resolved turns keeps cost linear and reasoning sharp.',
        ],
      },
    ],
  },
  {
    id: 'blog-mcp-vs-native',
    title: 'MCP vs. Custom Function Calling: Choosing the Right Integration Boundary',
    subtitle:
      'When to expose standardized Model Context Protocol servers versus lightweight in-process API tools.',
    trackId: 'BOTH',
    category: 'MCP & Integration',
    readTimeMinutes: 5,
    publishedLabel: 'Protocol Guide',
    keyPoints: [
      'Use direct Messages API tool definitions for single-app, ultra-low-latency internal functions.',
      'Use MCP when sharing integrations across multiple clients (Claude Code, Desktop, Slack, custom agents).',
      'Choose stdio transport for local CLI/dev workflows and Streamable HTTP + OAuth for remote enterprise services.',
    ],
    sections: [
      {
        heading: 'Avoid Protocol Overhead When One App Owns the Tool',
        paragraphs: [
          'If a single backend microservice computes domain-specific logic under tight latency, lightweight native tool schemas keep latency minimal and deployment simple.',
        ],
      },
      {
        heading: 'Where MCP Shines Across the Enterprise',
        paragraphs: [
          'When multiple teams and AI clients interact with Jira, Snowflake, or internal feature flags, shared remote MCP servers standardize Tools, Resources, Prompts, and OAuth delegation.',
        ],
      },
    ],
  },
  {
    id: 'blog-scaling-claude-code',
    title: 'Scaling Claude Code Across Engineering Teams with CLAUDE.md, Skills & Hooks',
    subtitle:
      'Moving from individual AI coding productivity to repeatable, safe team workflows and CI/CD automation.',
    trackId: 'BOTH',
    category: 'Developer Enablement',
    readTimeMinutes: 6,
    publishedLabel: 'Claude Code Playbook',
    keyPoints: [
      'Separate shared team invariants (CLAUDE.md), path-scoped rules (.claude/rules/), and personal settings (CLAUDE.local.md).',
      'Isolate heavy exploratory skills with `context: fork` in `SKILL.md` frontmatter.',
      'Use `PostToolUse` hooks for deterministic linting and lock down headless CI (`claude -p`) with read-only `--allowedTools`.',
    ],
    sections: [
      {
        heading: 'Keep CLAUDE.md Lean and Modular',
        paragraphs: [
          'Trim `CLAUDE.md` to build/test commands and invariants; offload specialized stack rules to `.claude/rules/*.md` with `paths:` globs.',
        ],
      },
      {
        heading: 'Deterministic Hooks Beat Prose Reminders',
        paragraphs: [
          'A `PostToolUse` hook wired to `Edit|Write` executes formatters and secret scanners deterministically 100% of the time.',
        ],
      },
    ],
  },
  {
    id: 'blog-ccarf-to-ccarp',
    title: 'From Foundations (CCAR-F) to Professional (CCAR-P): What Changes in the Exam Mindset',
    subtitle:
      'Bridging hands-on API & agent implementation with enterprise constraints, deployment surfaces, ADRs, and governance.',
    trackId: 'CCAR-P',
    category: 'Exam Strategy',
    readTimeMinutes: 5,
    publishedLabel: 'Career Track',
    keyPoints: [
      'CCAR-F tests hands-on implementation correctness across 60 questions in 4 case-study clusters.',
      'CCAR-P tests 70 standalone enterprise trade-off decisions across Integration (21%), Design (18%), Evals (17%), and Governance (16%).',
      'Hard numeric constraints (latency SLAs, residency, budget caps) eliminate 2–3 distractors immediately.',
    ],
    sections: [
      {
        heading: 'Reading Constraints as Filters',
        paragraphs: [
          'Both exams are scenario-heavy, but CCAR-P layers business, regulatory, and operational constraints together: sub-2s TTFT, AWS PrivateLink/Bedrock vs Direct API, HIPAA ZDR, or Shadow->Canary rollouts.',
        ],
      },
    ],
  },
  {
    id: 'blog-evals-without-vibes',
    title: 'Evaluating LLM Systems Without Vibes: Golden Datasets and Calibrated Judges',
    subtitle:
      'How senior architects build repeatable CI regression gates using deterministic assertions and bias-mitigated LLM judges.',
    trackId: 'CCAR-P',
    category: 'Evaluation & Observability',
    readTimeMinutes: 6,
    publishedLabel: 'Quality Engineering',
    keyPoints: [
      'Always layer fast deterministic code checks (schema, citations, tool calls) ahead of LLM-as-a-judge.',
      'Calibrate LLM judges against human labels (Cohen’s kappa) before gating CI releases.',
      'Mitigate position and verbosity bias using structured rubrics and bidirectional order swapping.',
    ],
    sections: [
      {
        heading: 'Three Tiers of Production Evals',
        paragraphs: [
          'Tier 1 (Code-Based): Fast checks verifying valid JSON, tool params, and cited IDs. Tier 2 (Model-Based): Calibrated rubric judges with swapped A/B ordering. Tier 3 (Human): Periodic blind calibration.',
        ],
      },
    ],
  },
  ...JFS_BLOGS,
];

export const RESOURCES: ResourceItem[] = [
  // Official Docs
  {
    id: 'res-claude-docs',
    title: 'Anthropic Claude Platform Documentation',
    provider: 'Anthropic',
    category: 'Official Docs',
    trackId: 'BOTH',
    url: 'https://docs.anthropic.com/en/docs/welcome',
    description:
      'Canonical reference for Messages API, stop_reason handling, Prompt Caching, Message Batches, Structured Outputs, and Extended Thinking.',
    isOfficial: true,
  },
  {
    id: 'res-prompt-eng',
    title: 'Prompt Engineering & XML Structuring Guide',
    provider: 'Anthropic',
    category: 'Official Docs',
    trackId: 'BOTH',
    url: 'https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview',
    description:
      'Official techniques for system prompt clarity, few-shot calibration, XML tags, chain-of-thought, and hallucination reduction.',
    isOfficial: true,
  },
  {
    id: 'res-claude-code',
    title: 'Claude Code Documentation (CLAUDE.md, Skills, Hooks & CI)',
    provider: 'Anthropic',
    category: 'Official Docs',
    trackId: 'BOTH',
    url: 'https://claude-code.mintlify.site/docs',
    description:
      'Deep guide on CLAUDE.md hierarchies, .claude/rules/, SKILL.md context: fork, Pre/PostToolUse hooks, and headless CI runs.',
    isOfficial: true,
  },
  {
    id: 'res-managed-agents',
    title: 'Claude Managed Agents Overview',
    provider: 'Anthropic',
    category: 'Official Docs',
    trackId: 'CCAR-P',
    url: 'https://platform.claude.com/docs/en/managed-agents/overview',
    description:
      'Documentation for hosted sandboxed autonomous agent execution, session lifecycle, and enterprise deployment surfaces.',
    isOfficial: true,
  },

  // Recent Anthropic Engineering Blogs
  {
    id: 'res-effective-agents',
    title: 'Building Effective Agents (Anthropic Engineering)',
    provider: 'Anthropic Engineering',
    category: 'Engineering Blogs',
    trackId: 'BOTH',
    url: 'https://www.anthropic.com/engineering/building-effective-agents',
    description:
      'Foundational patterns: Workflows vs Agents, Routing, Parallelization, Orchestrator-Workers, Evaluator-Optimizer, and ACI design.',
    isOfficial: true,
  },
  {
    id: 'res-context-engineering',
    title: 'Effective Context Engineering for AI Agents',
    provider: 'Anthropic Engineering',
    category: 'Engineering Blogs',
    trackId: 'BOTH',
    url: 'https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents',
    description:
      'Preventing context rot via compaction, structured note-taking, just-in-time retrieval, and high-signal tool design.',
    isOfficial: true,
  },
  {
    id: 'res-multi-agent-blog',
    title: 'How We Built Our Multi-Agent Research System',
    provider: 'Anthropic Engineering',
    category: 'Engineering Blogs',
    trackId: 'BOTH',
    url: 'https://www.anthropic.com/engineering/multi-agent-research-system',
    description:
      'Production case study on orchestrator-subagent fleets, parallel search compression, token budgets, and coordination evals.',
    isOfficial: true,
  },
  {
    id: 'res-writing-tools',
    title: 'Writing Effective Tools for AI Agents',
    provider: 'Anthropic Engineering',
    category: 'Engineering Blogs',
    trackId: 'CCAR-F',
    url: 'https://www.anthropic.com/engineering/writing-tools-for-agents',
    description:
      'Tool namespacing, token-efficient responses, error classification, and automated tool-selection evaluation.',
    isOfficial: true,
  },
  {
    id: 'res-long-running-agents',
    title: 'Effective Harnesses for Long-Running Agents',
    provider: 'Anthropic Engineering',
    category: 'Engineering Blogs',
    trackId: 'CCAR-P',
    url: 'https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents',
    description:
      'Initializer + Worker session architectures, bridging discrete context windows, and preventing context anxiety.',
    isOfficial: true,
  },
  {
    id: 'res-contextual-retrieval',
    title: 'Contextual Retrieval & Hybrid RAG Architecture',
    provider: 'Anthropic Engineering',
    category: 'Engineering Blogs',
    trackId: 'CCAR-P',
    url: 'https://www.anthropic.com/news/contextual-retrieval',
    description:
      'Combining contextual chunk prepending, BM25 + dense embeddings, and reranking to slash RAG retrieval failure rates.',
    isOfficial: true,
  },

  // SDK & Protocol
  {
    id: 'res-agent-sdk',
    title: 'Claude Agent SDK Overview (TypeScript & Python)',
    provider: 'Anthropic',
    category: 'SDK & Protocol',
    trackId: 'BOTH',
    url: 'https://platform.claude.com/docs/en/agent-sdk/overview',
    description:
      'Official SDK guide for embedding Claude Code’s agent loop, subagents, permission callbacks, and compaction into apps.',
    isOfficial: true,
  },
  {
    id: 'res-mcp',
    title: 'Model Context Protocol (MCP) Open Specification',
    provider: 'Anthropic / Open Standard',
    category: 'SDK & Protocol',
    trackId: 'BOTH',
    url: 'https://modelcontextprotocol.io/',
    description:
      'Protocol architecture for Hosts, Clients, Servers, Tools, Resources, Prompts, stdio, and Streamable HTTP transports.',
    isOfficial: true,
  },

  // Best YouTube Video Courses & Walkthroughs
  {
    id: 'res-yt-freecodecamp-ccaf',
    title: 'Claude Certified Architect – Foundations (CCA-F) Full Course (freeCodeCamp / ExamPro)',
    provider: 'YouTube · freeCodeCamp & ExamPro (Andrew Brown)',
    category: 'YouTube Courses',
    trackId: 'CCAR-F',
    url: 'https://www.youtube.com/results?search_query=Claude+Certified+Architect+Foundations+freeCodeCamp+ExamPro',
    description:
      'Comprehensive multi-hour video course mapped to all 5 CCAR-F domains: agentic loops, Agent SDK, Claude Code, prompts, and MCP.',
    isOfficial: false,
  },
  {
    id: 'res-yt-anthropic-agents',
    title: 'Building More Effective AI Agents (Anthropic Engineering Talk)',
    provider: 'YouTube · Anthropic Official Channel',
    category: 'YouTube Courses',
    trackId: 'BOTH',
    url: 'https://www.youtube.com/results?search_query=Building+More+Effective+AI+Agents+Anthropic',
    description:
      'Official Anthropic engineering walkthrough explaining workflows vs autonomous agents, orchestrator-workers, and tool design.',
    isOfficial: true,
  },
  {
    id: 'res-yt-claude-code',
    title: 'Claude Code Full Course & Crash Course (freeCodeCamp / Traversy Media)',
    provider: 'YouTube · freeCodeCamp & Traversy Media',
    category: 'YouTube Courses',
    trackId: 'BOTH',
    url: 'https://www.youtube.com/results?search_query=Claude+Code+Full+Course+freeCodeCamp+Traversy+Media',
    description:
      'Hands-on developer walkthroughs covering CLAUDE.md setup, Plan Mode, custom skills, hooks, and MCP integration.',
    isOfficial: false,
  },
  {
    id: 'res-yt-mcp-course',
    title: 'Model Context Protocol (MCP) Full Course & Labs (KodeKloud / Community)',
    provider: 'YouTube · KodeKloud & Technical Educators',
    category: 'YouTube Courses',
    trackId: 'BOTH',
    url: 'https://www.youtube.com/results?search_query=Model+Context+Protocol+MCP+Full+Course+KodeKloud',
    description:
      'Step-by-step tutorials covering stdio vs Streamable HTTP transports, custom Python/TS MCP servers, and Docker deployment.',
    isOfficial: false,
  },

  // Previous Question Sets & GitHub Practice Repos
  {
    id: 'res-gh-exampro',
    title: 'ExamProCo/Claude-Architect-Examples (GitHub Code & Scenarios)',
    provider: 'GitHub · ExamProCo',
    category: 'Question Sets & Repos',
    trackId: 'BOTH',
    url: 'https://github.com/ExamProCo/Claude-Architect-Examples',
    description:
      'Sample architectural code, Agent SDK patterns, and hands-on certification reference implementations by ExamPro.',
    isOfficial: false,
  },
  {
    id: 'res-gh-hamza',
    title: 'hamzafarooq/claude-certified-architect (Study Sheets & Practice Exam)',
    provider: 'GitHub · Community',
    category: 'Question Sets & Repos',
    trackId: 'CCAR-F',
    url: 'https://github.com/hamzafarooq/claude-certified-architect',
    description:
      'Open-source domain cheat sheets, blueprint notes, and standalone practice-exam question references.',
    isOfficial: false,
  },
  {
    id: 'res-gh-govinda',
    title: 'GovindaPaliwal/Anthropic-Claude-Certified-Architect-Guide',
    provider: 'GitHub · Community',
    category: 'Question Sets & Repos',
    trackId: 'BOTH',
    url: 'https://github.com/GovindaPaliwal/Anthropic-Claude-Certified-Architect-Guide',
    description:
      'Structured study guide pairing technical deep dives with scenario-based exam practice questions.',
    isOfficial: false,
  },

  // Study Portals & Exam Logistics
  {
    id: 'res-aicertguides',
    title: 'AI Cert Guides — Dashboard, Lessons & CCAR-P Exercises',
    provider: 'AI Cert Guides',
    category: 'Practice & Study',
    trackId: 'BOTH',
    url: 'https://aicertguides.com/ccar-p/exercises',
    description:
      'Interactive lessons, 5-paper mock exams, diagnostic tests, and hands-on CCAR-P architecture build exercises.',
    isOfficial: false,
  },
  {
    id: 'res-aicertguides-learn',
    title: 'AI Cert Guides — Full Learning Curriculum (/learn)',
    provider: 'AI Cert Guides',
    category: 'Practice & Study',
    trackId: 'BOTH',
    url: 'https://aicertguides.com/learn',
    description:
      'Structured 30-lesson CCAR-F and 39-lesson CCAR-P curriculum breakdown with blueprint version notes.',
    isOfficial: false,
  },
  {
    id: 'res-pearson-vue',
    title: 'Anthropic Certification Exam Booking & Policies (Pearson VUE)',
    provider: 'Pearson VUE / Anthropic',
    category: 'Exam Logistics',
    trackId: 'BOTH',
    url: 'https://www.pearsonvue.com/us/en/anthropic.html',
    description:
      'Official exam scheduling, online proctoring requirements, ID rules, and scoring policies for CCAR-F and CCAR-P.',
    isOfficial: true,
  },
  ...JFS_RESOURCES,
];
