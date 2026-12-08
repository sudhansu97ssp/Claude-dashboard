import React, { useState } from 'react';
import { Check, Copy, Download, FileCode2, Printer, ShieldCheck } from 'lucide-react';
import { TRACKS } from '../data/tracks';
import { isJfsTrack } from '../utils/trackFilter';
import type { TrackId } from '../types/certification';

interface GuidelinesPageProps {
  activeTrack: TrackId;
}

const TEMPLATES: { id: string; filename: string; title: string; content: string }[] = [
  {
    id: 'tpl-claude-md',
    filename: 'CLAUDE.md',
    title: 'Monorepo Root CLAUDE.md',
    content: `# Repository Invariants
- Package manager: pnpm (never npm)
- Run tests before finishing: \`pnpm test --filter <pkg>\`
- Typecheck: \`pnpm tsc --noEmit\`

## Architecture Boundaries
- Never import database clients inside \`apps/web/src/components/\`.
- All external API schemas must live in \`src/schemas/\` using Zod.

@docs/architecture/api-conventions.md`,
  },
  {
    id: 'tpl-rules',
    filename: 'sql-migrations.md',
    title: '.claude/rules/sql-migrations.md',
    content: `---
paths:
  - "**/*.sql"
  - "migrations/**"
---

# SQL Migration Rules
- All migrations must be backward-compatible (expand-and-contract).
- Never drop or rename live columns without a multi-phase deprecation PR.
- Add explicit indexes concurrently (\`CREATE INDEX CONCURRENTLY\`).`,
  },
  {
    id: 'tpl-settings',
    filename: 'settings.json',
    title: '.claude/settings.json (Deny Rules & Hooks)',
    content: `{
  "permissions": {
    "deny": [
      "Read(.env*)",
      "Bash(rm -rf*)",
      "Bash(git push --force*)"
    ]
  },
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "npx prettier --write $CLAUDE_FILE_PATH"
          }
        ]
      }
    ]
  }
}`,
  },
  {
    id: 'tpl-mcp',
    filename: '.mcp.json',
    title: '.mcp.json (Env Interpolation & Remote HTTP)',
    content: `{
  "mcpServers": {
    "github-readonly": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "\${GITHUB_TOKEN}"
      }
    },
    "enterprise-jira": {
      "type": "http",
      "url": "https://mcp.internal.company.com/jira",
      "headers": {
        "Authorization": "Bearer \${JIRA_OAUTH_TOKEN}"
      }
    }
  }
}`,
  },
  {
    id: 'tpl-adr',
    filename: 'ADR-001-claude-architecture.md',
    title: 'Enterprise ADR Template',
    content: `# ADR-001: Production Claude Architecture & Governance

## Status
Accepted

## Context & Hard Constraints
- Latency SLA: p95 TTFT < 2.0s for interactive copilot
- Compliance: Regional data residency + Zero Data Retention (ZDR)
- Security: Zero prompt-only ACLs or spend limits

## Decision
Deploy Claude Sonnet via regional cloud surface (AWS Bedrock / GCP Vertex / Enterprise ZDR) with query-layer ACLs, Prompt Caching on static prefixes, and deterministic backend tool caps.

## Alternatives Considered
- Uncached Opus synchronous loop: Rejected due to SLA latency and 5x unit cost.
- Prompt-only tenant filtering: Rejected due to indirect prompt injection risk.

## Rollout & Rollback SLOs
1. Shadow Mode (14 days) logging precision/recall against human baseline.
2. Canary (5% traffic) with automated rollback if p95 TTFT > 2.2s or schema error rate > 1.5%.
3. Progressive GA with OpenTelemetry tracing and weekly golden-set CI gates.`,
  },
];

const JFS_TEMPLATES: { id: string; filename: string; title: string; content: string }[] = [
  {
    id: 'jfs-tpl-security',
    filename: 'SecurityConfig.java',
    title: 'Spring Security 6 + CORS + Stateless JWT',
    content: `@Configuration
@EnableMethodSecurity
public class SecurityConfig {
  @Bean
  SecurityFilterChain apiFilterChain(HttpSecurity http) throws Exception {
    return http
        .cors(Customizer.withDefaults())
        .csrf(csrf -> csrf.disable()) // Keep enabled for cookie BFFs!
        .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(auth -> auth
            .requestMatchers("/actuator/health/**").permitAll()
            .anyRequest().authenticated())
        .oauth2ResourceServer(oauth -> oauth.jwt(Customizer.withDefaults()))
        .build();
  }
}`,
  },
  {
    id: 'jfs-tpl-docker',
    filename: 'Dockerfile',
    title: 'Java 21 Multi-Stage Non-Root Dockerfile',
    content: `FROM eclipse-temurin:21-jdk-jammy AS build
WORKDIR /app
COPY pom.xml .
COPY .mvn .mvn
COPY mvnw .
RUN ./mvnw dependency:go-offline
COPY src src
RUN ./mvnw package -DskipTests

FROM eclipse-temurin:21-jre-jammy
RUN useradd -r -u 10001 appuser
USER 10001
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75.0 -XX:+UseG1GC -XX:+ExitOnOutOfMemoryError"
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]`,
  },
  {
    id: 'jfs-tpl-hook',
    filename: 'useDebouncedSearch.ts',
    title: 'React Race-Safe Search Hook',
    content: `import { useEffect, useState } from 'react';

export function useDebouncedValue<T>(value: T, delayMs = 250): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(id);
  }, [value, delayMs]);
  return debounced;
}

// Always pair with AbortController signal in fetch/TanStack Query:
// useEffect(() => { const c = new AbortController(); fetch(..., { signal: c.signal }); return () => c.abort(); }, [q]);`,
  },
  {
    id: 'jfs-tpl-star',
    filename: 'DELOITTE-STAR-TEMPLATE.md',
    title: 'Deloitte 5-YOE STAR Story Template',
    content: `# 5-YOE Senior Consultant STAR Story Sheet

## 1. Situation & Task (20% — ~25 sec)
- Business stakes (QPS, client SLA, compliance deadline) & exact constraint.

## 2. Action (60% — ~75 sec, use "I" clearly)
- Diagnostics run (EXPLAIN ANALYZE, jcmd Thread.print, Chrome Profiler).
- Architectural trade-offs weighed (Transactional Outbox vs 2PC; Modular Monolith vs Microservices).
- Cross-team alignment with Product, Client, QA, and DevOps.

## 3. Result & Systemic Safeguard (20% — ~25 sec)
- Quantified impact: e.g., P99 1.9s -> 180ms, zero Sev-1 checkouts, 30% RDS cost cut.
- Permanent safeguard added: Testcontainers N+1 assertion, Canary rollback, ADR, or Runbook.`,
  },
];

export const GuidelinesPage: React.FC<GuidelinesPageProps> = ({ activeTrack }) => {
  const track = TRACKS[activeTrack];
  const isJfs = isJfsTrack(activeTrack);
  const templates = isJfs ? JFS_TEMPLATES : TEMPLATES;
  const [activeTplId, setActiveTplId] = useState(templates[0].id);
  const [copied, setCopied] = useState(false);

  const activeTpl = templates.find((t) => t.id === activeTplId) ?? templates[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeTpl.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownload = () => {
    const blob = new Blob([activeTpl.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeTpl.filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Quick Reference, Starter Configs & Exam Playbook</div>
          <h1 className="page-title">Guidelines & Cheat Sheets</h1>
          <p className="page-subtitle">
            Print-optimized single-page architectural rules, decision matrices, and copy-ready starter templates for {track.examCode}.
          </p>
        </div>

        <button className="btn btn-secondary no-print" onClick={() => window.print()}>
          <Printer size={16} />
          Print / Save PDF Cheat Sheet
        </button>
      </div>

      {isJfs ? (
        <>
          <div className="card" style={{ marginBottom: '20px' }}>
            <div className="card-header">
              <div>
                <h2 className="card-title">Six Golden Rules for Deloitte 5-YOE Full Stack Rounds</h2>
                <p className="card-subtitle">Answer every live-coding, design, and managerial probe with production rigor</p>
              </div>
              <ShieldCheck size={18} color="var(--accent)" />
            </div>
            <div className="grid-2" style={{ gap: '14px' }}>
              {[
                {
                  rule: '1. Respect Spring Proxy & DB Boundaries',
                  detail:
                    'Avoid `this.` self-invocation on `@Transactional`, keep `open-in-view=false`, paginate IDs before `@EntityGraph`, and never hold transactions across external HTTP calls.',
                },
                {
                  rule: '2. Eliminate Dual Writes & Non-Idempotent Retries',
                  detail:
                    'Use Transactional Outbox + CDC (`SKIP LOCKED`), `processed_events` unique keys on Kafka consumers, and `Idempotency-Key` headers on payment POSTs.',
                },
                {
                  rule: '3. Separate React Server Cache from UI State',
                  detail:
                    'Cancel stale `useEffect` fetches with `AbortController`, key dynamic rows by domain IDs, let TanStack Query handle server sync, and keep OAuth tokens out of `localStorage`.',
                },
                {
                  rule: '4. Size JVM & Kubernetes Probes for Failure',
                  detail:
                    'Set `-XX:MaxRAMPercentage=75.0` (avoid Exit 137), isolate external DB/Redis out of `livenessProbe`, enable `server.shutdown=graceful` + `preStop`, and use Expand-Contract DDL.',
                },
                {
                  rule: '5. Enforce Authorization & Tenant Isolation Server-Side',
                  detail:
                    'Never trust `?tenantId=` params or UI-hidden buttons—bind ownership (`findByIdAndTenantId` / Postgres RLS) from verified JWT claims and block SSRF metadata IPs.',
                },
                {
                  rule: '6. Lead with Constraints, Trade-Offs & STAR Metrics',
                  detail:
                    'Open HLD with scale/SLA/consistency clarifications; defend pragmatic simplicity (Modular Monolith first if small) and frame 20/60/20 STAR stories with quantified metrics.',
                },
              ].map((item) => (
                <div
                  key={item.rule}
                  style={{
                    padding: '13px 15px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-canvas)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div style={{ fontWeight: 600, fontSize: '14px', marginBottom: '4px', color: 'var(--accent)' }}>
                    {item.rule}
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{item.detail}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ marginBottom: '20px' }}>
            <div className="card-header">
              <div>
                <h2 className="card-title">Deloitte / Big-4 5-YOE Interview Loop Blueprint</h2>
                <p className="card-subtitle">Typical evaluation dimensions across USI & Consulting engineering tracks</p>
              </div>
            </div>
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Round</th>
                    <th>Duration</th>
                    <th>Primary Focus Areas</th>
                    <th>Senior Green Flags (5 YOE)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Round 1 · Tech Screen</strong></td>
                    <td>45–60 min</td>
                    <td>Core Java 17/21, Streams, DSA Medium (Map/Two-Pointer/Sliding Window), SQL Joins/Indexes, React Hooks</td>
                    <td>Clean `O(n)` solutions, edge-case dry runs, defensive immutable records, `AbortController` cleanup</td>
                  </tr>
                  <tr>
                    <td><strong>Round 2 · Deep Full Stack</strong></td>
                    <td>60 min</td>
                    <td>Spring Boot 3 AOP/JPA traps, Spring Security 6, Kafka partitioning/DLQ, React live coding & state architecture</td>
                    <td>Explains `@Transactional` proxy internals, OSIV, N+1 pagination fix, Outbox, TanStack Query vs RTK</td>
                  </tr>
                  <tr>
                    <td><strong>Round 3 · System Design</strong></td>
                    <td>45–60 min</td>
                    <td>Rate Limiter, Flash-Sale/Ledger, Legacy Strangler-Fig, Cloud/Docker/K8s, OpenTelemetry & Security</td>
                    <td>Clarifies constraints upfront, avoids premature sharding/microservices, covers failure & DR trade-offs</td>
                  </tr>
                  <tr>
                    <td><strong>Round 4 · Managerial / Client</strong></td>
                    <td>30–45 min</td>
                    <td>5 STAR stories, Sev-1 postmortem ownership, client scope creep, junior mentoring, Deloitte fit</td>
                    <td>Blameless accountability, quantified outcomes, clear executive framing, zero bluffing</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="card" style={{ marginBottom: '20px' }}>
            <div className="card-header">
              <div>
                <h2 className="card-title">Production Diagnostic & Flag Quick Reference</h2>
                <p className="card-subtitle">High-frequency CLI tools, JVM flags, and Spring/Postgres checks tested in Round 2–3</p>
              </div>
            </div>
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Command / Setting</th>
                    <th>What It Prevents or Diagnoses</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="font-mono">spring.jpa.open-in-view=false</td>
                    <td>Frees Hikari DB connections before slow HTTP JSON serialization; catches lazy bugs in tests</td>
                  </tr>
                  <tr>
                    <td className="font-mono">-XX:MaxRAMPercentage=75.0</td>
                    <td>Leaves 25% container RAM for Metaspace/threads/Netty buffers, preventing K8s OOMKill (137)</td>
                  </tr>
                  <tr>
                    <td className="font-mono">jcmd &lt;pid&gt; Thread.print / JFR.start</td>
                    <td>Live thread dump (`BLOCKED`/`HikariPool`) and &lt;1% overhead Virtual Thread pinning telemetry</td>
                  </tr>
                  <tr>
                    <td className="font-mono">EXPLAIN (ANALYZE, BUFFERS)</td>
                    <td>Verifies B-Tree Index Scans, missing stats (`ANALYZE`), and heap buffer hits vs Seq Scans</td>
                  </tr>
                  <tr>
                    <td className="font-mono">server.shutdown=graceful + preStop</td>
                    <td>Drains active in-flight HTTP calls while ALB/Ingress stops routing traffic on SIGTERM</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Golden Exam Heuristics */}
          <div className="card" style={{ marginBottom: '20px' }}>
        <div className="card-header">
          <div>
            <h2 className="card-title">Six Golden Rules for Claude Architect Exams</h2>
            <p className="card-subtitle">Apply these elimination filters on every scenario question</p>
          </div>
          <ShieldCheck size={18} color="var(--accent)" />
        </div>
        <div className="grid-2" style={{ gap: '14px' }}>
          {[
            {
              rule: '1. Enforce Outside the Model',
              detail:
                'Security, PII redaction, tenant ACLs, spend caps, and rate limits belong in deterministic code—never solely in system prompts.',
            },
            {
              rule: '2. Constraints Dictate the Design',
              detail:
                'A hard SLA (<2s TTFT, 50% cost cap, HIPAA ZDR, overnight batch) eliminates 2–3 plausible answers immediately.',
            },
            {
              rule: '3. Simplest Effective Pattern First',
              detail:
                'Prefer an augmented single call or fixed deterministic workflow over an autonomous multi-agent swarm whenever steps are predictable.',
            },
            {
              rule: '4. Drive Loops via stop_reason',
              detail:
                'Branch on "tool_use", "end_turn", "max_tokens", and "refusal" with hard MAX_STEPS caps—never parse magic text tokens.',
            },
            {
              rule: '5. Cache Static Prefixes First',
              detail:
                'Order requests as Tools -> Static System Prompt -> Cache Breakpoint -> Dynamic Session Variables -> Conversation.',
            },
            {
              rule: '6. Schema + Grounding Over Regex',
              detail:
                'Use JSON Schema / Structured Outputs for syntax validity and nullable fields + evidence quotes to curb hallucinations.',
            },
          ].map((item) => (
            <div
              key={item.rule}
              style={{
                padding: '13px 15px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-canvas)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div style={{ fontWeight: 600, fontSize: '14px', marginBottom: '4px', color: 'var(--accent)' }}>
                {item.rule}
              </div>
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{item.detail}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Model Selection Matrix */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div className="card-header">
          <div>
            <h2 className="card-title">Claude Model Selection & Routing Matrix</h2>
            <p className="card-subtitle">Balancing reasoning depth, latency SLA, and enterprise unit economics</p>
          </div>
        </div>
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Model Tier</th>
                <th>Best-Fit Workloads</th>
                <th>Latency / Cost Profile</th>
                <th>Exam Trap to Avoid</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>Claude Haiku</strong>
                </td>
                <td>High-throughput intent routing, guardrail classification, simple extraction, tier-1 triage</td>
                <td>Sub-second TTFT · Lowest token cost</td>
                <td>Using for complex multi-document legal/architectural synthesis</td>
              </tr>
              <tr>
                <td>
                  <strong>Claude Sonnet</strong>
                </td>
                <td>Production coding agents, Claude Code daily workflows, balanced RAG & tool orchestration</td>
                <td>Fast · Optimal capability-to-cost workhorse</td>
                <td>Running uncached 50k overnight batch jobs synchronously</td>
              </tr>
              <tr>
                <td>
                  <strong>Claude Opus</strong>
                </td>
                <td>Deep multi-step architectural planning, complex M&A synthesis, hard root-cause debugging</td>
                <td>Highest intelligence · Higher cost & latency</td>
                <td>Using Opus + max Extended Thinking on 400 req/s live intent routing</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* stop_reason & MCP Matrix */}
      <div className="grid-2" style={{ marginBottom: '20px' }}>
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Messages API `stop_reason` Playbook</h2>
          </div>
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>stop_reason</th>
                  <th>Host Runtime Action</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="font-mono">end_turn</td>
                  <td>Normal completion. Extract final text/structured JSON and return to caller.</td>
                </tr>
                <tr>
                  <td className="font-mono">tool_use</td>
                  <td>Validate args, enforce RBAC, execute tools, send matching `tool_result` blocks.</td>
                </tr>
                <tr>
                  <td className="font-mono">max_tokens</td>
                  <td>Truncated output! Never parse partial tool JSON; retry with higher budget or compact history.</td>
                </tr>
                <tr>
                  <td className="font-mono">refusal</td>
                  <td>Safety boundary triggered. Log trace and return graceful policy fallback response.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">MCP vs. Native Tools vs. Agent SDK</h2>
          </div>
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Boundary</th>
                  <th>When to Choose</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <strong>Native API Tools</strong>
                  </td>
                  <td>Single dedicated application needing minimal latency and tight in-process logic.</td>
                </tr>
                <tr>
                  <td>
                    <strong>MCP (stdio)</strong>
                  </td>
                  <td>Local developer workstations (Claude Code / Desktop) accessing local repos or CLI tools.</td>
                </tr>
                <tr>
                  <td>
                    <strong>MCP (Streamable HTTP)</strong>
                  </td>
                  <td>Shared enterprise connectors (Jira, Slack, DBs) serving multiple clients with OAuth/RBAC.</td>
                </tr>
                <tr>
                  <td>
                    <strong>Claude Agent SDK</strong>
                  </td>
                  <td>Embedding Claude Code’s battle-tested loop, subagents, and compaction into custom apps.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* CLAUDE.md Precedence & Headless CI Reference */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div className="card-header">
          <div>
            <h2 className="card-title">Claude Code Memory Precedence & Essential CLI Flags</h2>
            <p className="card-subtitle">Quick reference for Domain D2 (CCAR-F) and Domain D6 (CCAR-P)</p>
          </div>
        </div>
        <div className="grid-2">
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Memory File / Scope</th>
                  <th>Purpose & Version Control</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="font-mono">Managed Policy</td>
                  <td>Enterprise IT-enforced security & MCP allowlists</td>
                </tr>
                <tr>
                  <td className="font-mono">~/.claude/CLAUDE.md</td>
                  <td>Personal user preferences across all projects</td>
                </tr>
                <tr>
                  <td className="font-mono">./CLAUDE.md</td>
                  <td>Team-shared repo invariants (committed to Git)</td>
                </tr>
                <tr>
                  <td className="font-mono">.claude/rules/*.md</td>
                  <td>Modular path-scoped rules via `paths:` globs</td>
                </tr>
                <tr>
                  <td className="font-mono">./CLAUDE.local.md</td>
                  <td>Personal machine overrides & URLs (gitignored)</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>CLI Flag / Config</th>
                  <th>Role in Automation & Skills</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="font-mono">claude -p "..."</td>
                  <td>Headless non-interactive print mode for CI/CD</td>
                </tr>
                <tr>
                  <td className="font-mono">--output-format json</td>
                  <td>Machine-parseable CI findings & structured metadata</td>
                </tr>
                <tr>
                  <td className="font-mono">--allowedTools</td>
                  <td>Least-privilege tool allowlist (e.g., Read,Grep,Glob)</td>
                </tr>
                <tr>
                  <td className="font-mono">--max-turns N</td>
                  <td>Hard upper bound preventing runaway CI agent loops</td>
                </tr>
                <tr>
                  <td className="font-mono">context: fork</td>
                  <td>SKILL.md frontmatter isolating heavy research sub-contexts</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
        </>
      )}

      {/* One-Click Production Starter Templates */}
      <div className="card no-print">
        <div className="card-header">
          <div>
            <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileCode2 size={18} color="var(--accent)" /> {isJfs ? 'Production Java / React / STAR Starter Templates' : 'Production Starter Config & ADR Generator'}
            </h2>
            <p className="card-subtitle">
              {isJfs ? 'Copy-ready security, Dockerfile, race-safe React hook, and Deloitte STAR sheets' : 'Copy or download exam-compliant templates straight into your repositories'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button className="btn btn-secondary btn-sm" onClick={handleCopy}>
              {copied ? <Check size={14} color="var(--success)" /> : <Copy size={14} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button className="btn btn-primary btn-sm" onClick={handleDownload}>
              <Download size={14} /> Download {activeTpl.filename}
            </button>
          </div>
        </div>

        <div className="tab-group" style={{ marginBottom: '12px' }}>
          {templates.map((tpl) => (
            <button
              key={tpl.id}
              className={`tab-pill ${activeTpl.id === tpl.id ? 'active' : ''}`}
              onClick={() => {
                setActiveTplId(tpl.id);
                setCopied(false);
              }}
            >
              {tpl.title}
            </button>
          ))}
        </div>

        <pre className="code-block" style={{ margin: 0 }}>
          <code>{activeTpl.content}</code>
        </pre>
      </div>
    </div>
  );
};
