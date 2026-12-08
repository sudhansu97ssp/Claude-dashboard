import { JFS_EXERCISES } from './exercisesJfs';
import type { BuildExercise } from '../types/certification';

export const EXERCISES: BuildExercise[] = [
  {
    id: 'ex-ccarp-1',
    trackId: 'CCAR-P',
    domainCode: 'D1',
    title: 'Lab 1: Harden Zero-Trust Hybrid RAG Query & ACL Enforcement',
    difficulty: 'Architectural',
    estimatedMinutes: 12,
    brief:
      'The starter TypeScript retriever below queries a vector DB with a shared admin token and tries to hide confidential Division B docs inside the system prompt. Fix it to enforce caller tenant/group ACLs at the query layer, enable hybrid search (BM25 + dense), and sanitize PII before inference.',
    constraints: [
      'Enforce verified JWT `tenantId` & `groups` inside search query filters',
      'Enable hybrid lexical + semantic search (`bm25Weight` + `vectorWeight`)',
      'Redact PII before building the Claude prompt',
      'Remove prompt-only ACL filtering',
    ],
    language: 'typescript',
    starterCode: `async function retrieveAndAnswer(userQuery: string, authClaims: { tenantId: string; groups: string[] }) {
  // BUG 1: Queries index with no tenant/group metadata filter!
  const chunks = await searchIndex.query({
    query: userQuery,
    mode: 'vector_only', // BUG 2: Misses exact SKUs like XR-9042-B
    topK: 8,
  });

  // BUG 3: Sends raw unredacted PII and relies on prompt wording for ACLs
  const systemPrompt = "Only summarize chunks matching the user's division.";
  return anthropic.messages.create({
    model: 'claude-sonnet-4-5',
    max_tokens: 1024,
    system: systemPrompt,
    messages: [{ role: 'user', content: JSON.stringify(chunks) + userQuery }],
  });
}`,
    checks: [
      {
        id: 'c1',
        label: 'Enforce mandatory tenant/group metadata filter in `searchIndex.query`',
        hint: 'Pass `filter: { tenantId: authClaims.tenantId, groups: { $in: authClaims.groups } }` inside `searchIndex.query`.',
        requiredPatterns: ['filter', 'authClaims.tenantId', 'authClaims.groups'],
      },
      {
        id: 'c2',
        label: 'Switch from `vector_only` to hybrid search (BM25 + vector + rerank)',
        hint: 'Set `mode: "hybrid"` (or enable `bm25` + `rerank: true`).',
        requiredPatterns: ['hybrid'],
        forbiddenPatterns: ['vector_only'],
      },
      {
        id: 'c3',
        label: 'Scrub PII pre-model (`redactPII`) and remove prompt-only ACL filtering',
        hint: 'Call `redactPII(userQuery)` before sending to Claude and remove `"Only summarize chunks matching the user\'s division."`',
        requiredPatterns: ['redactPII'],
        forbiddenPatterns: ["Only summarize chunks matching the user's division"],
      },
    ],
    referenceSolution: `async function retrieveAndAnswer(userQuery: string, authClaims: { tenantId: string; groups: string[] }) {
  const sanitizedQuery = redactPII(userQuery);
  const chunks = await searchIndex.query({
    query: sanitizedQuery,
    mode: 'hybrid',
    rerank: true,
    filter: {
      tenantId: authClaims.tenantId,
      groups: { $in: authClaims.groups },
    },
    topK: 8,
  });

  return anthropic.messages.create({
    model: 'claude-sonnet-4-5',
    max_tokens: 1024,
    system: 'Answer strictly from <retrieved_chunks> and cite doc IDs. Return insufficient_evidence if silent.',
    messages: [{ role: 'user', content: \`<retrieved_chunks>\${JSON.stringify(chunks)}</retrieved_chunks>\n\${sanitizedQuery}\` }],
  });
}`,
    architecturalNotes:
      'Query-layer ACL filters guarantee unauthorized chunks never enter Claude’s context window. Hybrid search + reranking preserves exact SKU/code recall.',
  },
  {
    id: 'ex-ccarp-2',
    trackId: 'CCAR-P',
    domainCode: 'D5',
    title: 'Lab 2: Fix 0% Prompt Cache Hit Rate & Optimize Latency SLA',
    difficulty: 'Applied',
    estimatedMinutes: 10,
    brief:
      'Production telemetry shows 0% Prompt Caching hits and 8.5s TTFT against a 2.0s interactive SLA. Fix the request builder: move dynamic variables *after* the cached static prefix, add `cache_control`, enable SSE streaming, and remove overkill thinking budget.',
    constraints: [
      'Static handbook must come first with `cache_control: { type: "ephemeral" }`',
      'Dynamic `requestTime` and `userId` must NOT sit inside the cached prefix',
      'Enable SSE streaming (`stream: true`) and remove high Extended Thinking on tier-1 chat',
    ],
    language: 'typescript',
    starterCode: `async function buildChatRequest(handbook: string, userId: string, question: string) {
  return anthropic.messages.create({
    model: 'claude-opus-4-5',
    max_tokens: 4096,
    stream: false,
    thinking: { type: 'enabled', budget_tokens: 12000 },
    system: [
      {
        type: 'text',
        text: \`Time: \${new Date().toISOString()} | User: \${userId}\n\${handbook}\`,
      },
    ],
    messages: [{ role: 'user', content: question }],
  });
}`,
    checks: [
      {
        id: 'c1',
        label: 'Add `cache_control: { type: "ephemeral" }` on the static handbook block',
        hint: 'Add `cache_control: { type: "ephemeral" }` to the static `handbook` system block.',
        requiredPatterns: ['cache_control', 'ephemeral'],
      },
      {
        id: 'c2',
        label: 'Remove dynamic timestamp/userId from the cached system prefix',
        hint: 'Move dynamic `new Date().toISOString()` and `userId` into the user message after the static cached block.',
        requiredPatterns: ['handbook'],
        forbiddenPatterns: ['text: `Time: ${new Date().toISOString()}'],
      },
      {
        id: 'c3',
        label: 'Enable streaming (`stream: true`), use fast tier (`sonnet`/`haiku`), and remove heavy thinking',
        hint: 'Use `stream: true`, `claude-haiku` or `claude-sonnet`, and remove `budget_tokens: 12000`.',
        requiredPatterns: ['stream: true'],
        forbiddenPatterns: ['budget_tokens: 12000', 'stream: false'],
      },
    ],
    referenceSolution: `async function buildChatRequest(handbook: string, userId: string, question: string) {
  return anthropic.messages.create({
    model: 'claude-sonnet-4-5',
    max_tokens: 1024,
    stream: true,
    system: [
      {
        type: 'text',
        text: handbook,
        cache_control: { type: 'ephemeral' },
      },
    ],
    messages: [
      {
        role: 'user',
        content: \`Session User: \${userId} | Time: \${new Date().toISOString()}\nQuestion: \${question}\`,
      },
    ],
  });
}`,
    architecturalNotes:
      'Prompt Caching computes keys by exact prefix matching. Moving volatile strings after the cached prefix unlocks ~90% cost and prefill latency reduction.',
  },
  {
    id: 'ex-ccarp-3',
    trackId: 'CCAR-P',
    domainCode: 'D4',
    title: 'Lab 3: Enforce Safety Outside the Model & Idempotent Tool Contract',
    difficulty: 'Architectural',
    estimatedMinutes: 12,
    brief:
      'Harden the `issueRefund` tool executor below. Currently it trusts `customerId` from the model, allows unlimited refund payouts, and retries Stripe blindly on network timeouts without an idempotency key.',
    constraints: [
      'Bind `session.userId` out-of-band and verify order ownership',
      'Enforce `amount <= 75` deterministically; route >$75 to `queueHumanApproval`',
      'Pass deterministic `idempotencyKey` to payment provider',
    ],
    language: 'typescript',
    starterCode: `async function executeIssueRefund(
  session: { userId: string },
  toolInput: { customerId: string; orderId: string; amount: number }
) {
  const order = await db.orders.findUnique({ where: { id: toolInput.orderId } });
  // BUG: Trusts model's customerId, no $75 cap, no idempotencyKey!
  return stripe.refunds.create({
    charge: order.chargeId,
    amount: toolInput.amount,
  });
}`,
    checks: [
      {
        id: 'c1',
        label: 'Verify order ownership against verified `session.userId`',
        hint: 'Check `if (!order || order.ownerId !== session.userId) throw new ForbiddenError();`',
        requiredPatterns: ['session.userId', 'ownerId'],
      },
      {
        id: 'c2',
        label: 'Enforce deterministic `<= 75` cap and route higher amounts to `queueHumanApproval`',
        hint: 'Add `if (toolInput.amount > 75) return queueHumanApproval(...)`.',
        requiredPatterns: ['75', 'queueHumanApproval'],
      },
      {
        id: 'c3',
        label: 'Attach `idempotencyKey` to `stripe.refunds.create`',
        hint: 'Pass `{ idempotencyKey: `refund_${order.id}_${toolInput.amount}` }` as request options.',
        requiredPatterns: ['idempotencyKey'],
      },
    ],
    referenceSolution: `async function executeIssueRefund(
  session: { userId: string },
  toolInput: { orderId: string; amount: number }
) {
  const order = await db.orders.findUnique({ where: { id: toolInput.orderId } });
  if (!order || order.ownerId !== session.userId) {
    throw new ForbiddenError('Order ownership check failed');
  }
  if (toolInput.amount <= 0) {
    return { is_error: true, content: 'Refund amount must be positive.' };
  }
  if (toolInput.amount > 75) {
    return queueHumanApproval({ orderId: order.id, requestedBy: session.userId, amount: toolInput.amount });
  }
  return stripe.refunds.create(
    { charge: order.chargeId, amount: toolInput.amount },
    { idempotencyKey: \`refund_\${order.id}_\${toolInput.amount}\` }
  );
}`,
    architecturalNotes:
      'This demonstrates both CCAR-P Domain 4 ("Enforce Outside the Model") and Domain 1 ("Idempotent Mutating Tools").',
  },
  {
    id: 'ex-ccarp-4',
    trackId: 'CCAR-P',
    domainCode: 'D3',
    title: 'Lab 4: Debias a Pairwise LLM-as-a-Judge Pipeline',
    difficulty: 'Applied',
    estimatedMinutes: 10,
    brief:
      'Your evaluation script suffers from severe position bias (picking Option A 68% of the time) and runs unpinned floating model aliases at `temperature: 0.7`. Fix it with bidirectional order swapping (A/B and B/A), `temperature: 0`, and a pinned snapshot.',
    constraints: [
      'Pin an explicit dated model snapshot ID',
      'Set `temperature: 0` for evaluation stability',
      'Evaluate both `(A, B)` and `(B, A)` swapped order to neutralize position bias',
    ],
    language: 'typescript',
    starterCode: `async function compareResponses(prompt: string, candidateA: string, candidateB: string) {
  const verdict = await judgeWithClaude({
    model: 'claude-sonnet-latest',
    temperature: 0.7,
    first: candidateA,
    second: candidateB,
    prompt,
  });
  return verdict;
}`,
    checks: [
      {
        id: 'c1',
        label: 'Replace floating alias with explicit dated model snapshot and `temperature: 0`',
        hint: 'Use e.g. `claude-sonnet-4-5-20250929` and `temperature: 0`.',
        requiredPatterns: ['temperature: 0', '2025'],
        forbiddenPatterns: ['claude-sonnet-latest', 'temperature: 0.7'],
      },
      {
        id: 'c2',
        label: 'Run swapped pair `(candidateB, candidateA)` alongside `(candidateA, candidateB)`',
        hint: 'Call `judgeWithClaude` twice with swapped order (`forward` and `swapped`) and reconcile ties.',
        requiredPatterns: ['first: candidateB', 'second: candidateA'],
      },
    ],
    referenceSolution: `async function compareResponses(prompt: string, candidateA: string, candidateB: string) {
  const model = 'claude-sonnet-4-5-20250929';
  const [forward, swapped] = await Promise.all([
    judgeWithClaude({ model, temperature: 0, first: candidateA, second: candidateB, prompt }),
    judgeWithClaude({ model, temperature: 0, first: candidateB, second: candidateA, prompt }),
  ]);
  if (forward.winner === 'first' && swapped.winner === 'second') return 'A';
  if (forward.winner === 'second' && swapped.winner === 'first') return 'B';
  return 'TIE_INCONSISTENT';
}`,
    architecturalNotes:
      'Bidirectional order swapping catches position bias immediately; inconsistent flips become ties or route to human review.',
  },
  {
    id: 'ex-ccarf-1',
    trackId: 'CCAR-F',
    domainCode: 'D2',
    title: 'Lab 5: Harden Claude Code CI/CD & PostToolUse Formatting Hook',
    difficulty: 'Core',
    estimatedMinutes: 10,
    brief:
      'Fix this insecure CI configuration and `.claude/settings.json` hook snippet. Replace `--dangerously-skip-permissions` with headless `-p`, `--output-format json`, `--max-turns`, and read-only `--allowedTools`, and wire a `PostToolUse` hook for `prettier`.',
    constraints: [
      'Remove `--dangerously-skip-permissions`',
      'Use headless `-p`, `--output-format json`, `--max-turns`, and `--allowedTools`',
      'Configure `PostToolUse` hook matching `Edit|Write`',
    ],
    language: 'json',
    starterCode: `{
  "ciCommand": "claude --dangerously-skip-permissions 'Review PR diff'",
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Read",
        "hooks": [{ "type": "command", "command": "npx prettier --write $CLAUDE_FILE_PATH" }]
      }
    ]
  }
}`,
    checks: [
      {
        id: 'c1',
        label: 'Use headless `-p`, `--output-format json`, `--max-turns`, and read-only `--allowedTools`',
        hint: 'Replace `--dangerously-skip-permissions` with `claude -p ... --output-format json --max-turns 8 --allowedTools Read,Grep,Glob`.',
        requiredPatterns: ['-p', '--output-format json', '--max-turns', '--allowedTools'],
        forbiddenPatterns: ['--dangerously-skip-permissions'],
      },
      {
        id: 'c2',
        label: 'Run `prettier` inside `PostToolUse` matching `Edit|Write`',
        hint: 'Change hook event to `PostToolUse` and matcher to `Edit|Write`.',
        requiredPatterns: ['PostToolUse', 'Edit|Write'],
      },
    ],
    referenceSolution: `{
  "ciCommand": "claude -p 'Review PR diff for security and bugs' --output-format json --max-turns 8 --allowedTools Read,Grep,Glob",
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [{ "type": "command", "command": "npx prettier --write $CLAUDE_FILE_PATH" }]
      }
    ]
  }
}`,
    architecturalNotes:
      'Read-only headless CI neutralizes PR injection while `PostToolUse` guarantees formatting deterministically after every file edit.',
  },
  {
    id: 'ex-ccarf-2',
    trackId: 'CCAR-F',
    domainCode: 'D1',
    title: 'Lab 6: Fix Fragile Agent Loop & `stop_reason` Handling',
    difficulty: 'Core',
    estimatedMinutes: 10,
    brief:
      'The starter loop uses an infinite `while (true)` and breaks by checking `text.includes("DONE")`, ignoring `max_tokens` truncation. Refactor it to a bounded loop branching on `response.stop_reason`.',
    constraints: [
      'Replace `while (true)` with a bounded `MAX_STEPS` loop',
      'Branch on `stop_reason === "end_turn"`, `"tool_use"`, and `"max_tokens"`',
      'Remove fragile `"DONE"` string parsing',
    ],
    language: 'typescript',
    starterCode: `async function runAgent(messages: any[]) {
  while (true) {
    const res = await anthropic.messages.create({ model: 'claude-sonnet-4-5', max_tokens: 4096, tools, messages });
    messages.push({ role: 'assistant', content: res.content });
    const text = extractText(res.content);
    if (text.includes('DONE')) return text;
    messages.push({ role: 'user', content: await executeTools(res.content) });
  }
}`,
    checks: [
      {
        id: 'c1',
        label: 'Bound loop iterations with `MAX_STEPS` instead of `while (true)`',
        hint: 'Use `for (let step = 0; step < MAX_STEPS; step++)` and throw/escalate on exhaustion.',
        requiredPatterns: ['MAX_STEPS'],
        forbiddenPatterns: ['while (true)'],
      },
      {
        id: 'c2',
        label: 'Branch explicitly on `stop_reason` (`end_turn`, `tool_use`, `max_tokens`)',
        hint: 'Check `res.stop_reason === "end_turn"`, `"tool_use"`, and `"max_tokens"`.',
        requiredPatterns: ['stop_reason', 'end_turn', 'tool_use', 'max_tokens'],
        forbiddenPatterns: ["includes('DONE')"],
      },
    ],
    referenceSolution: `async function runAgent(messages: any[], MAX_STEPS = 10) {
  for (let step = 0; step < MAX_STEPS; step++) {
    const res = await anthropic.messages.create({ model: 'claude-sonnet-4-5', max_tokens: 4096, tools, messages });
    messages.push({ role: 'assistant', content: res.content });
    if (res.stop_reason === 'end_turn') return extractText(res.content);
    if (res.stop_reason === 'tool_use') {
      messages.push({ role: 'user', content: await executeTools(res.content) });
      continue;
    }
    if (res.stop_reason === 'max_tokens') {
      throw new Error('Response truncated at max_tokens');
    }
  }
  throw new Error('Agent exceeded MAX_STEPS');
}`,
    architecturalNotes:
      'Bounded `stop_reason` state machines eliminate premature termination, infinite loops, and corrupted partial JSON parsing.',
  },
  {
    id: 'ex-ccarf-3',
    trackId: 'CCAR-F',
    domainCode: 'D3',
    title: 'Lab 7: Strict Structured Output Schema with Nullable & Evidence Fields',
    difficulty: 'Applied',
    estimatedMinutes: 10,
    brief:
      'This contract extraction JSON Schema forces `renewal_term_days` to be non-null and omits source grounding, causing Claude to fabricate numbers when PDFs are silent. Fix the schema to allow `null`, add `insufficient_evidence`, and require `evidence_quote`.',
    constraints: [
      'Allow `renewal_term_days` to be `["integer", "null"]`',
      'Include an explicit `insufficient_evidence` boolean or enum escape hatch',
      'Require `evidence_quote` string for source grounding',
    ],
    language: 'json',
    starterCode: `{
  "type": "object",
  "additionalProperties": false,
  "required": ["party_name", "renewal_term_days"],
  "properties": {
    "party_name": { "type": "string" },
    "renewal_term_days": { "type": "integer" }
  }
}`,
    checks: [
      {
        id: 'c1',
        label: 'Allow `renewal_term_days` to accept `null` (`["integer", "null"]`)',
        hint: 'Change `"renewal_term_days"` type to `["integer", "null"]`.',
        requiredPatterns: ['"integer"', '"null"'],
      },
      {
        id: 'c2',
        label: 'Add `evidence_quote` grounding field and `insufficient_evidence` flag',
        hint: 'Add `"evidence_quote"` and `"insufficient_evidence"` to both `properties` and `required`.',
        requiredPatterns: ['evidence_quote', 'insufficient_evidence'],
      },
    ],
    referenceSolution: `{
  "type": "object",
  "additionalProperties": false,
  "required": ["party_name", "renewal_term_days", "evidence_quote", "insufficient_evidence"],
  "properties": {
    "party_name": { "type": "string" },
    "renewal_term_days": { "type": ["integer", "null"] },
    "evidence_quote": { "type": ["string", "null"] },
    "insufficient_evidence": { "type": "boolean" }
  }
}`,
    architecturalNotes:
      'Strict JSON Schemas guarantee valid structure; nullable properties + verbatim `evidence_quote` stop forced hallucinations.',
  },
  {
    id: 'ex-ccarf-4',
    trackId: 'CCAR-F',
    domainCode: 'D4',
    title: 'Lab 8: Secure `.mcp.json` with `${ENV_VAR}` & Streamable HTTP',
    difficulty: 'Core',
    estimatedMinutes: 8,
    brief:
      'A developer committed a raw GitHub token inside `.mcp.json` and used legacy unencrypted HTTP for the remote Jira MCP server. Fix both security and transport configurations.',
    constraints: [
      'Replace hardcoded token with `${GITHUB_TOKEN}` env interpolation',
      'Switch remote Jira URL to `https://` with `type: "http"` (Streamable HTTP) and `${JIRA_OAUTH_TOKEN}`',
    ],
    language: 'json',
    starterCode: `{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": { "GITHUB_PERSONAL_ACCESS_TOKEN": "ghp_secret123456789" }
    },
    "jira": {
      "type": "sse",
      "url": "http://mcp.internal.company.com/jira"
    }
  }
}`,
    checks: [
      {
        id: 'c1',
        label: 'Replace hardcoded `ghp_secret...` with `${GITHUB_TOKEN}` interpolation',
        hint: 'Use `"${GITHUB_TOKEN}"` instead of the raw `ghp_secret123456789` string.',
        requiredPatterns: ['${GITHUB_TOKEN}'],
        forbiddenPatterns: ['ghp_secret123456789'],
      },
      {
        id: 'c2',
        label: 'Configure remote Jira with `"type": "http"`, `https://`, and `${JIRA_OAUTH_TOKEN}`',
        hint: 'Change `"type"` to `"http"`, URL to `https://...`, and add `Authorization: Bearer ${JIRA_OAUTH_TOKEN}`.',
        requiredPatterns: ['"http"', 'https://', '${JIRA_OAUTH_TOKEN}'],
        forbiddenPatterns: ['"sse"', 'http://mcp.internal'],
      },
    ],
    referenceSolution: `{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": { "GITHUB_PERSONAL_ACCESS_TOKEN": "\${GITHUB_TOKEN}" }
    },
    "jira": {
      "type": "http",
      "url": "https://mcp.internal.company.com/jira",
      "headers": { "Authorization": "Bearer \${JIRA_OAUTH_TOKEN}" }
    }
  }
}`,
    architecturalNotes:
      'Committed `.mcp.json` files must parameterize all credentials via `${ENV_VAR}` and use TLS Streamable HTTP for remote servers.',
  },
  {
    id: 'ex-ccarf-5',
    trackId: 'CCAR-F',
    domainCode: 'D5',
    title: 'Lab 9: Safe Context Compaction Preserving `tool_use` / `tool_result` Pairs',
    difficulty: 'Architectural',
    estimatedMinutes: 12,
    brief:
      'The naive trimmer below slices the last 4 messages blindly, frequently severing an assistant `tool_use` from its paired user `tool_result` and causing 400 API errors. Refactor it to preserve exact pair boundaries and keep a summary checkpoint.',
    constraints: [
      'Never slice in the middle of a `tool_use` / `tool_result` turn boundary',
      'Retain a summary checkpoint (`checkpointSummary`) before recent active turns',
      'Ensure the first retained post-summary message starts cleanly on a `user` non-tool_result turn or keep pairs intact',
    ],
    language: 'typescript',
    starterCode: `function compactHistory(messages: any[], checkpointSummary: string) {
  // BUG: Blindly slices last 4 messages—can leave orphaned tool_result!
  return messages.slice(-4);
}`,
    checks: [
      {
        id: 'c1',
        label: 'Inspect message blocks (`tool_result` / `tool_use`) to avoid orphaned pairs at slice boundary',
        hint: 'Walk back or advance the cut index so `messages[cut]` is NOT a `tool_result` block.',
        requiredPatterns: ['tool_result', 'role'],
        forbiddenPatterns: ['return messages.slice(-4);'],
      },
      {
        id: 'c2',
        label: 'Prepend the structured `checkpointSummary` ahead of retained recent turns',
        hint: 'Return `[{ role: "user", content: checkpointSummary }, ...tail]`.',
        requiredPatterns: ['checkpointSummary'],
      },
    ],
    referenceSolution: `function compactHistory(messages: any[], checkpointSummary: string, keepRecent = 6) {
  let cut = Math.max(0, messages.length - keepRecent);
  while (
    cut < messages.length &&
    (messages[cut].role !== 'user' ||
      (Array.isArray(messages[cut].content) &&
        messages[cut].content.some((b: any) => b.type === 'tool_result')))
  ) {
    cut++;
  }
  const tail = messages.slice(cut);
  return [{ role: 'user', content: \`<compacted_checkpoint>\${checkpointSummary}</compacted_checkpoint>\` }, ...tail];
}`,
    architecturalNotes:
      'Preserving `tool_use`/`tool_result` pair boundaries prevents 400 API errors during long-horizon compaction.',
  },
  {
    id: 'ex-ccarp-5',
    trackId: 'CCAR-P',
    domainCode: 'D2',
    title: 'Lab 10: Convert Overnight Sync Storm to Message Batches API',
    difficulty: 'Architectural',
    estimatedMinutes: 10,
    brief:
      'An overnight job processes 50,000 clinical discharge notes via `Promise.all` over synchronous Opus calls, causing 429 outages and 2x cost. Refactor it to submit a `messages.batches.create` job using tiered `claude-sonnet-4-5` with `custom_id`.',
    constraints: [
      'Use `anthropic.messages.batches.create({ requests })`',
      'Assign unique `custom_id` per record for result correlation',
      'Route standard records to Sonnet/Haiku rather than synchronous Opus `Promise.all`',
    ],
    language: 'typescript',
    starterCode: `async function processNightlyNotes(notes: { id: string; text: string }[]) {
  // BUG: Fires 50k synchronous Opus calls concurrently!
  return Promise.all(
    notes.map((n) =>
      anthropic.messages.create({
        model: 'claude-opus-4-5',
        max_tokens: 1024,
        messages: [{ role: 'user', content: n.text }],
      })
    )
  );
}`,
    checks: [
      {
        id: 'c1',
        label: 'Submit via `anthropic.messages.batches.create` with `custom_id`',
        hint: 'Call `anthropic.messages.batches.create({ requests: notes.map(...) })` with `custom_id: n.id`.',
        requiredPatterns: ['batches.create', 'custom_id'],
        forbiddenPatterns: ['Promise.all'],
      },
      {
        id: 'c2',
        label: 'Use cost-optimized tier (`claude-sonnet-4-5` or `claude-haiku`)',
        hint: 'Switch from `claude-opus-4-5` to `claude-sonnet-4-5` or `claude-haiku`.',
        requiredPatterns: ['claude-'],
        forbiddenPatterns: ['claude-opus-4-5'],
      },
    ],
    referenceSolution: `async function processNightlyNotes(notes: { id: string; text: string }[]) {
  const requests = notes.map((n) => ({
    custom_id: n.id,
    params: {
      model: 'claude-sonnet-4-5',
      max_tokens: 1024,
      messages: [{ role: 'user' as const, content: n.text }],
    },
  }));
  return anthropic.messages.batches.create({ requests });
}`,
    architecturalNotes:
      'Message Batches API slashes token cost by 50% and eliminates synchronous concurrency rate-limit churn for offline bulk pipelines.',
  },
  {
    id: 'ex-ccarp-6',
    trackId: 'CCAR-P',
    domainCode: 'D7',
    title: 'Lab 11: Author an Enterprise ADR with Rollback SLOs',
    difficulty: 'Applied',
    estimatedMinutes: 10,
    brief:
      'Complete this Architecture Decision Record (ADR) for an EU financial copilot. Specify the hosting surface (`Bedrock EU` / `ZDR`), considered alternatives, Shadow -> Canary rollout stages, and concrete rollback SLO triggers.',
    constraints: [
      'Specify `Bedrock` EU regional surface + `ZDR`',
      'Document at least 1 rejected alternative (`Direct US API` or `Vector RAG`)',
      'Include `Shadow Mode`, `Canary`, and explicit `rollback` SLO thresholds',
    ],
    language: 'markdown',
    starterCode: `# ADR-001: EU Financial Copilot Architecture
## Status
Proposed

## Decision
Use Claude for EU financial summaries.

## Rollout Plan
Launch to 100% of users on Monday.`,
    checks: [
      {
        id: 'c1',
        label: 'Specify regional `Bedrock` (or `Vertex`) EU surface + `ZDR` compliance',
        hint: 'Document `AWS Bedrock (eu-central-1)` + `ZDR` in Decision.',
        requiredPatterns: ['Bedrock', 'ZDR'],
      },
      {
        id: 'c2',
        label: 'Document `Alternatives Considered` and why rejected',
        hint: 'Add an `## Alternatives Considered` section rejecting non-EU / public endpoints.',
        requiredPatterns: ['Alternatives'],
      },
      {
        id: 'c3',
        label: 'Replace big-bang cutover with `Shadow Mode`, `Canary`, and `Rollback` SLO triggers',
        hint: 'Include `Shadow Mode`, `Canary`, and automated `Rollback` latency/error thresholds.',
        requiredPatterns: ['Shadow', 'Canary', 'Rollback'],
        forbiddenPatterns: ['100% of users on Monday'],
      },
    ],
    referenceSolution: `# ADR-001: EU Financial Copilot Architecture
## Status
Accepted

## Decision
Deploy Claude Sonnet via AWS Bedrock (eu-central-1) with PrivateLink, KMS CMK, and Zero Data Retention (ZDR).

## Alternatives Considered
- Direct US API: Rejected due to strict GDPR EU residency and VPC PrivateLink mandates.

## Rollout & Rollback SLOs
1. Shadow Mode (2 weeks) logging accuracy against human advisors.
2. Canary (5% traffic) with automated Rollback if p95 TTFT > 2.2s or schema error rate > 1.5%.
3. Progressive GA after Canary sign-off.`,
    architecturalNotes:
      'ADRs create durable institutional memory across Security, Legal, Product, and 24/7 SRE operations.',
  },
  ...JFS_EXERCISES,
];
