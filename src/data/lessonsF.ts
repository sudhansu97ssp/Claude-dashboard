import type { Lesson } from '../types/certification';

// 30 complete CCAR-F lessons distributed across 5 domains proportionally to official weights:
// D1 (27%): 8 lessons | D2 (20%): 6 lessons | D3 (20%): 6 lessons | D4 (18%): 5 lessons | D5 (15%): 5 lessons
export const CCAR_F_LESSONS: Record<string, Lesson[]> = {
  'f-d1': [
    {
      id: 'f-d1-l1',
      domainId: 'f-d1',
      title: '1.1 Agentic Loop State Machine & stop_reason Branching',
      durationMinutes: 14,
      summary:
        'Govern tool-calling agent loops deterministically through response.stop_reason rather than fragile text parsing.',
      keyTakeaways: [
        'Continue the loop only when stop_reason === "tool_use"; terminate cleanly on "end_turn".',
        'Handle "max_tokens" as truncated output—never execute partially streamed tool JSON.',
        'Always pair every assistant tool_use block with a matching tool_result in the next user turn.',
      ],
      deepDive: [
        'The Messages API hands execution control back to your runtime whenever Claude emits tool_use blocks and sets stop_reason to "tool_use".',
        'Parsing natural-language phrases like "FINAL_ANSWER:" fails whenever the model quotes that phrase mid-reasoning.',
      ],
      codeExample: {
        title: 'Deterministic Loop Termination (TypeScript)',
        language: 'typescript',
        code: `for (let step = 0; step < MAX_STEPS; step++) {
  const res = await anthropic.messages.create({ model, max_tokens: 4096, tools, messages });
  messages.push({ role: 'assistant', content: res.content });
  if (res.stop_reason === 'end_turn') return extractText(res.content);
  if (res.stop_reason === 'tool_use') {
    messages.push({ role: 'user', content: await runTools(res.content) });
    continue;
  }
  if (res.stop_reason === 'max_tokens') throw new TruncatedResponseError();
}`,
      },
      examTip: 'Always pair stop_reason branching with an external MAX_STEPS and token-budget guard.',
    },
    {
      id: 'f-d1-l2',
      domainId: 'f-d1',
      title: '1.2 Workflows vs. Autonomous Agents: Choosing the Right Complexity',
      durationMinutes: 12,
      summary:
        'Select fixed code-driven LLM workflows over open-ended agents whenever steps are predictable.',
      keyTakeaways: [
        'Workflows orchestrate LLMs along predefined code paths (chaining, routing, parallelization).',
        'Agents let Claude dynamically decide which tools and how many steps to run.',
        'Default to the simplest pattern that satisfies accuracy—avoid autonomous swarms for fixed pipelines.',
      ],
      deepDive: [
        'Anthropic’s Building Effective Agents guide emphasizes that unnecessary autonomy inflates latency, cost, and variance.',
        'Use routing workflows to classify incoming requests first, then dispatch to specialized prompts or fast model tiers.',
      ],
      examTip: 'When a scenario lists fixed sequential steps (OCR -> extract -> SQL check -> Slack), pick a deterministic workflow.',
    },
    {
      id: 'f-d1-l3',
      domainId: 'f-d1',
      title: '1.3 Hub-and-Spoke Multi-Agent Coordinator Topologies',
      durationMinutes: 15,
      summary:
        'Decompose broad open-ended problems into parallel worker subtasks aggregated by a central coordinator.',
      keyTakeaways: [
        'A Coordinator decomposes goals, spawns focused workers, and synthesizes final deliverables.',
        'Parallelize independent subtasks (e.g., 10 vendor audits) to cut wall-clock latency dramatically.',
        'Define clear output schemas for worker-to-coordinator handoffs.',
      ],
      deepDive: [
        'Hub-and-spoke avoids chaotic peer-to-peer agent chatter where workers loop endlessly debating one another.',
        'Cap recursion depth so worker subagents cannot spawn unbounded nested sub-workers.',
      ],
      examTip: 'Look for hub-and-spoke orchestration whenever tasks have independent parallel research/analysis branches.',
    },
    {
      id: 'f-d1-l4',
      domainId: 'f-d1',
      title: '1.4 Subagent Context Isolation & Task Delegation Payloads',
      durationMinutes: 14,
      summary:
        'Prevent noisy intermediate tool dumps from polluting the coordinator by isolating subagent context windows.',
      keyTakeaways: [
        'Subagents should start with a focused task brief—never inherit the coordinator’s full raw history blindly.',
        'Keep verbose web scrapes, file trees, and stack traces inside the disposable subagent context.',
        'Return compact structured summaries with exact provenance links upstream.',
      ],
      deepDive: [
        'If one agent scrapes 12 websites sequentially, raw HTML saturates its window by site #5. Delegating each site to an isolated subagent keeps the coordinator lean.',
      ],
      examTip: 'Never pass 50k tokens of raw subagent logs back to the parent coordinator.',
    },
    {
      id: 'f-d1-l5',
      domainId: 'f-d1',
      title: '1.5 Claude Agent SDK Architecture & Built-in Execution Loops',
      durationMinutes: 15,
      summary:
        'Embed Claude Code’s battle-tested agent loop, tools, and compaction primitives inside TypeScript/Python apps.',
      keyTakeaways: [
        'The Agent SDK manages tool execution loops, context compaction, and subagent spawning out of the box.',
        'Configure `allowedTools`, `disallowedTools`, `maxTurns`, and `maxBudgetUsd` on SDK options.',
        'Define custom in-process MCP tools alongside built-in Read/Edit/Bash capabilities.',
      ],
      deepDive: [
        'Instead of re-implementing loop retries and file-editing tools from scratch on the raw Messages API, the Agent SDK provides production-hardened orchestration.',
      ],
      examTip: 'Know `maxTurns`, `maxBudgetUsd`, and `allowedTools` as core Agent SDK safety boundaries.',
      versionDivergence:
        'Exam Guide v1.0 sometimes refers to the earlier "Claude Code SDK" naming; official docs now standardize on the "Claude Agent SDK".',
    },
    {
      id: 'f-d1-l6',
      domainId: 'f-d1',
      title: '1.6 Programmatic Tool Gates & Human-in-the-Loop (HITL) Approvals',
      durationMinutes: 14,
      summary:
        'Intercept irreversible or high-value mutations using `canUseTool` callbacks and `PreToolUse` hooks.',
      keyTakeaways: [
        'Enforce approval gates deterministically in host code before mutating external state.',
        'Pause execution cleanly via `canUseTool` or an async approval queue for refunds, deletions, or prod deploys.',
        'Never rely solely on prompting Claude "Please confirm with the user first."',
      ],
      deepDive: [
        'When a support agent proposes a $250 refund exceeding an automated $75 ceiling, the tool handler creates a pending approval ticket and returns an escalation payload rather than mutating Stripe.',
      ],
      examTip: 'Any option using only system-prompt wording to gate destructive actions is wrong.',
    },
    {
      id: 'f-d1-l7',
      domainId: 'f-d1',
      title: '1.7 Session Persistence, Forking & Resumption Across Turns',
      durationMinutes: 12,
      summary:
        'Persist session IDs across stateless web backends and fork sessions safely for speculative exploration.',
      keyTakeaways: [
        'Capture `session_id` from Agent SDK results to resume multi-turn workflows across separate HTTP requests.',
        'Use session forking (`forkSession`) to test alternative branches without mutating the primary thread.',
        'Store structured state externally so server restarts do not lose long-running task progress.',
      ],
      deepDive: [
        'Production web services are stateless across requests; persisting session IDs in Redis/Postgres lets users return hours later with full context continuity.',
      ],
      examTip: 'Use session resumption for multi-hour human workflows rather than holding open HTTP connections.',
    },
    {
      id: 'f-d1-l8',
      domainId: 'f-d1',
      title: '1.8 Evaluator-Optimizer Loops & Escalation Handoffs',
      durationMinutes: 13,
      summary:
        'Combine generator and evaluator calls for iterative refinement, plus structured escalation payloads for humans.',
      keyTakeaways: [
        'Evaluator-Optimizer loops work best when clear rubric criteria let a critic guide 1–3 targeted revisions.',
        'Always cap refinement loops (max 2–3 iterations) to prevent endless token burn.',
        'Emit structured handoff objects (customer ID, verified facts, reason code) when escalating to human specialists.',
      ],
      deepDive: [
        'Structured human handoffs stop customers from repeating themselves while giving support agents verified backend facts.',
      ],
      examTip: 'Cap evaluator loops and pair low-confidence escalations with structured context summaries.',
    },
  ],

  'f-d2': [
    {
      id: 'f-d2-l1',
      domainId: 'f-d2',
      title: '2.1 CLAUDE.md Memory Hierarchy & Precedence',
      durationMinutes: 13,
      summary:
        'Organize instructions across Enterprise Policy, User Global, Project Root, Subdirectory, and Local overrides.',
      keyTakeaways: [
        'Root `./CLAUDE.md` stores team-wide commands, architecture invariants, and conventions in Git.',
        '`./CLAUDE.local.md` (gitignored) stores personal machine paths, sandbox URLs, and individual preferences.',
        '`~/.claude/CLAUDE.md` applies across all repositories for a single developer.',
      ],
      deepDive: [
        'Nested subdirectory `CLAUDE.md` files load on demand when working inside monorepo packages, keeping unrelated stack instructions out of context.',
      ],
      examTip: 'Shared conventions go in `./CLAUDE.md`; personal local URLs/overrides go in `./CLAUDE.local.md`.',
    },
    {
      id: 'f-d2-l2',
      domainId: 'f-d2',
      title: '2.2 Modular Instructions with @import & .claude/rules/',
      durationMinutes: 12,
      summary:
        'Break bloated instruction files into focused path-scoped rules using `.claude/rules/` and `@import`.',
      keyTakeaways: [
        'Keep root `CLAUDE.md` concise; reference external docs cleanly with `@docs/architecture.md` syntax.',
        'Place domain-specific rules in `.claude/rules/*.md` with YAML `paths:` globs so SQL or CSS rules load only when touching matching files.',
        'Avoid duplicating lint/style rules that automated formatters already enforce.',
      ],
      deepDive: [
        'Path-scoped `.claude/rules/` files eliminate token waste in polyglot monorepos where frontend developers shouldn’t pay tokens for backend Go or Terraform rules.',
      ],
      examTip: 'Choose `.claude/rules/` with `paths:` globs when a scenario complains about unrelated stack instructions bloating monorepo sessions.',
    },
    {
      id: 'f-d2-l3',
      domainId: 'f-d2',
      title: '2.3 Custom Slash Commands & SKILL.md Configuration',
      durationMinutes: 13,
      summary:
        'Standardize repeatable team workflows via `.claude/commands/` and `SKILL.md` YAML frontmatter.',
      keyTakeaways: [
        'Commit team commands in `.claude/commands/` and keep personal ones in `~/.claude/commands/`.',
        'Use `$ARGUMENTS` placeholders to pass ticket IDs, branches, or target paths cleanly.',
        'Configure `SKILL.md` frontmatter (`description`, `allowed-tools`, `context: fork`) for progressive skill discovery.',
      ],
      deepDive: [
        'Skills load metadata lazily and pull full instructions only when relevant, saving baseline context.',
      ],
      examTip: 'Shared team slash commands live in `.claude/commands/` inside the repository.',
    },
    {
      id: 'f-d2-l4',
      domainId: 'f-d2',
      title: '2.4 Isolating Heavy Skills with `context: fork`',
      durationMinutes: 11,
      summary:
        'Run heavy dependency audits, test triages, or multi-file research inside forked sub-contexts.',
      keyTakeaways: [
        'Set `context: fork` in `SKILL.md` frontmatter to spawn an isolated subagent context.',
        'Prevents 30k+ tokens of file reads from crowding out the main development conversation.',
        'Combine with `allowed-tools` to lock a skill down to read-only inspection.',
      ],
      deepDive: [
        'Without `context: fork`, running `/audit-security` dumps dozens of read files into your active session history, degrading subsequent code edits.',
      ],
      examTip: 'Remember `context: fork` whenever a skill performs noisy exploration before returning a concise summary.',
    },
    {
      id: 'f-d2-l5',
      domainId: 'f-d2',
      title: '2.5 Permission Rules & Deterministic Pre/PostToolUse Hooks',
      durationMinutes: 15,
      summary:
        'Enforce least privilege via `.claude/settings.json` and run deterministic shell checks via Hooks.',
      keyTakeaways: [
        'Configure `allow` and `deny` rules in `.claude/settings.json` to block destructive bash or secret reads.',
        'Use `PreToolUse` hooks (non-zero exit blocks execution) for deterministic policy checks before edits/commands.',
        'Use `PostToolUse` hooks to guarantee formatters, linters, or tests run after every file edit.',
      ],
      deepDive: [
        'Hooks execute in the deterministic CLI harness—they never depend on Claude remembering an instruction in `CLAUDE.md`.',
      ],
      examTip: 'To *guarantee* linting or secret scanning on every edit, always pick a Hook rather than a `CLAUDE.md` rule.',
    },
    {
      id: 'f-d2-l6',
      domainId: 'f-d2',
      title: '2.6 Headless Claude Code in CI/CD Pipelines',
      durationMinutes: 14,
      summary:
        'Run automated PR reviews and triage safely with `claude -p`, JSON output, and strict tool allowlists.',
      keyTakeaways: [
        'Use `claude -p "<prompt>"` (print/headless mode) so CI never hangs waiting for interactive stdin.',
        'Add `--output-format json` and `--max-turns` for parseable, bounded pipeline execution.',
        'Lock down `--allowedTools Read,Grep,Glob` on untrusted PRs; never pass `--dangerously-skip-permissions`.',
      ],
      deepDive: [
        'Always isolate untrusted PR inspection (no deploy tokens, read-only tools) from the privileged CI step that posts GitHub annotations.',
      ],
      examTip: 'Headless CI requires `-p`, `--output-format json`, `--max-turns`, and read-only `--allowedTools`.',
    },
  ],

  'f-d3': [
    {
      id: 'f-d3-l1',
      domainId: 'f-d3',
      title: '3.1 System Prompt Architecture & XML Tag Delimiters',
      durationMinutes: 12,
      summary:
        'Separate system instructions, retrieved context, examples, and user queries cleanly using XML tags.',
      keyTakeaways: [
        'Put stable role, constraints, and output contract in `system`; keep dynamic inputs in `messages`.',
        'Wrap untrusted documents or code in explicit tags like `<document>` or `<pr_diff>` to resist prompt blending.',
        'Write concrete positive criteria ("Cite section numbers") rather than vague negatives.',
      ],
      deepDive: [
        'Clear XML framing makes multi-document prompts unambiguous and pairs naturally with Prompt Caching.',
      ],
      examTip: 'Use XML delimiters to separate untrusted retrieved documents from core instructions.',
    },
    {
      id: 'f-d3-l2',
      domainId: 'f-d3',
      title: '3.2 Few-Shot Calibration for Boundary & Edge Cases',
      durationMinutes: 12,
      summary:
        'Resolve subtle classification and formatting edge cases rapidly with targeted few-shot examples.',
      keyTakeaways: [
        'Include 3–5 diverse `<example>` blocks specifically targeting ambiguous boundary cases.',
        'Keep examples consistent with your exact target output schema.',
        'Prefer targeted few-shot anchors over bloating system prompts with dozens of prose exceptions.',
      ],
      deepDive: [
        'When a ticket classifier struggles on overlapping billing+login cases, 4 edge-case examples outperform rewriting 500 words of rules.',
      ],
      examTip: 'For subtle boundary errors in classification or tone, add targeted edge-case few-shot examples.',
    },
    {
      id: 'f-d3-l3',
      domainId: 'f-d3',
      title: '3.3 Schema-Enforced Structured Outputs & Escape Hatches',
      durationMinutes: 14,
      summary:
        'Eliminate JSON.parse() failures and forced field fabrication using JSON Schema outputs and nullable fields.',
      keyTakeaways: [
        'Use native Structured Outputs (`output_config` JSON schema) or strict `tool_use` schemas instead of regex stripping.',
        'Make uncertain fields `nullable` or include `"not_found"` / `"insufficient_evidence"` enums.',
        'Include an `evidence_quote` string field to anchor extracted values to source text.',
      ],
      deepDive: [
        'Required non-null fields force models to guess when source PDFs omit information. Nullable properties + explicit unknown enums stop forced fabrication.',
      ],
      examTip: 'Schema enforcement fixes syntax; nullable/unknown escape hatches + quotes curb hallucination.',
      versionDivergence:
        'Exam Guide v1.0 emphasizes strict `tool_use` forced tool choice for JSON extraction; newer Anthropic docs also provide native `output_config.format` JSON Schema Structured Outputs.',
    },
    {
      id: 'f-d3-l4',
      domainId: 'f-d3',
      title: '3.4 Semantic Post-Validation & Bounded Correction Loops',
      durationMinutes: 13,
      summary:
        'Validate cross-field business logic after JSON parsing and feed deterministic errors back for correction.',
      keyTakeaways: [
        'JSON Schema checks syntax/types, not business semantics (`end_date > start_date`, valid customer IDs).',
        'Run deterministic validators in host code immediately after parsing.',
        'On semantic violation, return the exact discrepancy to Claude with a cap of 2–3 retry turns.',
      ],
      deepDive: [
        'Treating schema-valid JSON as automatically business-valid causes silent data corruption in ERP and billing tables.',
      ],
      examTip: 'Always pair syntactic JSON Schema validation with code-level semantic business checks.',
    },
    {
      id: 'f-d3-l5',
      domainId: 'f-d3',
      title: '3.5 Prompt Caching Breakpoints & Exact Prefix Ordering',
      durationMinutes: 13,
      summary:
        'Structure static tool definitions and system instructions before dynamic variables to hit 90% cache discounts.',
      keyTakeaways: [
        'Prompt Caching requires exact byte/token prefix matches ordered `tools` -> `system` -> `messages`.',
        'Never place timestamps, request IDs, or user IDs before a `cache_control` breakpoint.',
        'Monitor `cache_read_input_tokens` and `cache_creation_input_tokens` in usage telemetry.',
      ],
      deepDive: [
        'Placing `Date.now()` at line 1 of `system` invalidates the entire cache prefix on every single request.',
      ],
      examTip: 'Move dynamic timestamps and user metadata to the end of the prompt after cached static prefixes.',
    },
    {
      id: 'f-d3-l6',
      domainId: 'f-d3',
      title: '3.6 Extended Thinking Budgets & Grounded Citations',
      durationMinutes: 12,
      summary:
        'Tune Extended Thinking `budget_tokens` to task complexity and require verbatim source quotes to prevent hallucinations.',
      keyTakeaways: [
        'Enable Extended Thinking for complex debugging, math, or multi-constraint synthesis—disable for low-latency routing.',
        'Remember that thinking tokens count toward latency before the first visible output token streams.',
        'Require verbatim quote extraction prior to synthesis to anchor claims in uploaded documents.',
      ],
      deepDive: [
        'High thinking budgets on simple extraction tasks inflate latency and cost without improving accuracy.',
      ],
      examTip: 'Match `budget_tokens` to reasoning depth; use verbatim quotes + "insufficient_evidence" to stop fabricated citations.',
    },
  ],

  'f-d4': [
    {
      id: 'f-d4-l1',
      domainId: 'f-d4',
      title: '4.1 Ergonomic Tool Design (ACI) & Endpoint Consolidation',
      durationMinutes: 14,
      summary:
        'Design unambiguous tool schemas and consolidate overlapping endpoints so Claude picks accurately on turn 1.',
      keyTakeaways: [
        'Merge redundant CRUD tools (`get_user`, `lookup_acct_v1`) into clear, task-oriented tools.',
        'Document *when* to use a tool, edge-case constraints, and exact parameter formats (ISO-8601, enums).',
        'Use JSON Schema `enum` and `pattern` constraints to prevent invalid inputs.',
      ],
      deepDive: [
        'Exposing 35+ raw microservice endpoints causes ~25–30% tool misselection and wastes prompt tokens.',
      ],
      examTip: 'Fix poor tool selection by consolidating overlapping tools and tightening docstrings/schemas—not raising temperature.',
    },
    {
      id: 'f-d4-l2',
      domainId: 'f-d4',
      title: '4.2 Structured Tool Errors (`is_error: true`) & Self-Correction',
      durationMinutes: 12,
      summary:
        'Return clear, actionable error payloads inside `tool_result` blocks so Claude can recover cleanly.',
      keyTakeaways: [
        'Always return a matching `tool_result` block for every `tool_use_id`, even on failure.',
        'Set `is_error: true` with a concise recovery hint (e.g., expected format, valid enum list, retryable flag).',
        'Never return `{}` with `is_error: false` or silently coerce invalid arguments.',
      ],
      deepDive: [
        'Actionable error text lets the agent fix malformed customer IDs or missing date filters on the very next turn.',
      ],
      examTip: 'Return `is_error: true` with actionable guidance—never drop `tool_result` or fake success `{}`.',
    },
    {
      id: 'f-d4-l3',
      domainId: 'f-d4',
      title: '4.3 MCP Architecture: Tools, Resources & Prompts',
      durationMinutes: 14,
      summary:
        'Understand Model Context Protocol Hosts, Clients, Servers, and when to expose Tools vs Resources vs Prompts.',
      keyTakeaways: [
        'Tools: model-invoked executable queries or mutations.',
        'Resources: app/user-selected passive read context (schemas, logs, config snapshots).',
        'Prompts: user-triggered reusable slash/template workflows.',
      ],
      deepDive: [
        'Separating passive context (Resources) from active actions (Tools) keeps tool lists concise and predictable.',
      ],
      examTip: 'Static schema/log attachments belong in MCP Resources; active SQL queries belong in MCP Tools.',
    },
    {
      id: 'f-d4-l4',
      domainId: 'f-d4',
      title: '4.4 Configuring `.mcp.json` & Choosing Transports (stdio vs HTTP)',
      durationMinutes: 13,
      summary:
        'Configure shared project MCP servers securely using environment interpolation and the right transport protocol.',
      keyTakeaways: [
        'Use `stdio` transport for local developer workstations (Claude Code / Desktop).',
        'Use `Streamable HTTP` with OAuth/bearer headers for shared remote enterprise MCP servers.',
        'Always use `${ENV_VAR}` interpolation in committed `.mcp.json`—never hardcode raw tokens.',
      ],
      deepDive: [
        'Committing `.mcp.json` with `${GITHUB_TOKEN}` gives teams uniform server setups while keeping secrets strictly in local env or CI vaults.',
      ],
      examTip: 'Choose Streamable HTTP over SSE/legacy transports for remote enterprise MCP servers.',
      versionDivergence:
        'Earlier MCP drafts emphasized HTTP+SSE; current MCP specification standardizes on Streamable HTTP alongside local stdio.',
    },
    {
      id: 'f-d4-l5',
      domainId: 'f-d4',
      title: '4.5 Managing Tool Scale & Context Degradation Thresholds',
      durationMinutes: 12,
      summary:
        'Prevent accuracy drop and token bloat when connecting multiple MCP servers.',
      keyTakeaways: [
        'Every enabled MCP tool injects its JSON schema into the system context on every turn.',
        'Connecting 50–80+ uncurated tools degrades selection accuracy and increases prefill latency.',
        'Scope/filter active MCP servers per agent role or workflow.',
      ],
      deepDive: [
        'Curating 8–15 focused tools per specialized agent keeps tool accuracy high and input token costs low.',
      ],
      examTip: 'When tool accuracy drops after adding several MCP servers, curate/scope tools per role.',
    },
  ],

  'f-d5': [
    {
      id: 'f-d5-l1',
      domainId: 'f-d5',
      title: '5.1 Context Rot & Preserving Exact Facts in Long Sessions',
      durationMinutes: 13,
      summary:
        'Counter context degradation while protecting exact IDs, amounts, and SKUs from lossy summarization.',
      keyTakeaways: [
        'Recall and rule adherence degrade ("context rot") as stale tool payloads accumulate.',
        'Keep exact canonical facts (order totals, SKUs, dates) in structured state before summarizing older prose.',
        'Cap raw tool response lengths at ingestion (e.g., line ranges or paginated cursors).',
      ],
      deepDive: [
        'Summarizing a `tool_result` blindly right after turn 1 risks losing exact identifiers needed at turn 6.',
      ],
      examTip: 'Extract exact canonical fields into structured state before pruning verbose raw logs.',
    },
    {
      id: 'f-d5-l2',
      domainId: 'f-d5',
      title: '5.2 Safe Compaction & tool_use / tool_result Pairing Integrity',
      durationMinutes: 13,
      summary:
        'Compact conversation history cleanly at turn boundaries without breaking API validation pairs.',
      keyTakeaways: [
        'Never delete individual messages arbitrarily inside tool loops—orphaned `tool_use` or `tool_result` blocks fail API validation.',
        'Summarize resolved milestones into a clean checkpoint and prune paired tool turns together.',
        'Use external progress files (`NOTES.md` / `progress.json`) across multi-hour agent runs.',
      ],
      deepDive: [
        'Messages API validation enforces strict alternation and matching IDs between assistant `tool_use` and user `tool_result`.',
      ],
      examTip: 'Always prune at complete turn pairs (`tool_use` + `tool_result` together).',
    },
    {
      id: 'f-d5-l3',
      domainId: 'f-d5',
      title: '5.3 API Retries, Exponential Backoff & Circuit Breakers',
      durationMinutes: 12,
      summary:
        'Handle HTTP 429 rate limits, 529 overloaded responses, and downstream tool timeouts gracefully.',
      keyTakeaways: [
        'Use bounded exponential backoff with full jitter on 429/529, honoring `Retry-After` headers.',
        'Never retry in a tight synchronous `while (true)` loop.',
        'Wrap external MCP/API tools in timeouts and circuit breakers to isolate downstream outages.',
      ],
      deepDive: [
        'Full jitter spreads concurrent retry spikes so recovering endpoints are not immediately re-saturated.',
      ],
      examTip: 'For 429/529 errors, always pick exponential backoff with jitter + Retry-After.',
    },
    {
      id: 'f-d5-l4',
      domainId: 'f-d5',
      title: '5.4 Provenance Preservation & Transparent Gap Disclosure',
      durationMinutes: 12,
      summary:
        'Preserve document citations through multi-step pipelines and report partial failures honestly.',
      keyTakeaways: [
        'Carry document IDs, URLs, and section numbers through every intermediate summary object.',
        'When one parallel subagent times out (503), disclose the unavailable source explicitly instead of fabricating.',
        'Log trace IDs linking final outputs back to retrieved chunks and tool calls.',
      ],
      deepDive: [
        'Silent gap-filling destroys user trust in enterprise intelligence and compliance tools.',
      ],
      examTip: 'Report unavailable upstream sources transparently rather than guessing missing fields.',
    },
    {
      id: 'f-d5-l5',
      domainId: 'f-d5',
      title: '5.5 Automated Regression Evals & Output Validation',
      durationMinutes: 13,
      summary:
        'Catch prompt and tool regressions automatically before shipping changes to production.',
      keyTakeaways: [
        'Maintain a golden test set covering happy paths, edge cases, and refusal boundaries.',
        'Run fast deterministic assertions (valid JSON, tool choice accuracy, citation presence) in CI.',
        'Test prompt edits against the full suite rather than spot-checking 2–3 manual examples.',
      ],
      deepDive: [
        'Fixing one prompt edge case often regresses another unless an automated regression suite guards every change.',
      ],
      examTip: 'Use golden regression suites in CI to validate prompt and tool schema updates.',
    },
  ],
};
