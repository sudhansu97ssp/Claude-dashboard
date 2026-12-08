import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Code2,
  Eye,
  KeyRound,
  Play,
  RotateCcw,
  Shield,
  Terminal,
  XCircle,
} from 'lucide-react';
import { EXERCISES } from '../data/exercises';
import { isJfsTrack, matchesSuite, matchesTrack } from '../utils/trackFilter';
import type { BuildExercise, TrackId } from '../types/certification';

interface ExercisesPageProps {
  activeTrack: TrackId;
  completedExercises: string[];
  onToggleExerciseComplete: (exerciseId: string, done: boolean) => void;
}

export const ExercisesPage: React.FC<ExercisesPageProps> = ({
  activeTrack,
  completedExercises,
  onToggleExerciseComplete,
}) => {
  const [filterTrack, setFilterTrack] = useState<'TRACK' | 'ALL'>('TRACK');
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [checkResults, setCheckResults] = useState<Record<string, Record<string, boolean>>>({});
  const [revealedSolution, setRevealedSolution] = useState<Record<string, boolean>>({});

  // Optional BYO Anthropic API key (stored strictly in React memory, never persisted)
  const [sandboxOpen, setSandboxOpen] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [sandboxModel, setSandboxModel] = useState('claude-sonnet-4-5-20250929');
  const [sandboxSystem, setSandboxSystem] = useState(
    'You are a concise Claude certification architecture reviewer.'
  );
  const [sandboxPrompt, setSandboxPrompt] = useState(
    'Return a 3-bullet JSON or summary explaining why stop_reason governs agent loops.'
  );
  const [sandboxOutput, setSandboxOutput] = useState<string | null>(null);
  const [sandboxLoading, setSandboxLoading] = useState(false);

  const runLiveSandbox = async () => {
    if (!apiKey.trim()) {
      setSandboxOutput('Please enter your Anthropic API key above (kept strictly in memory).');
      return;
    }
    setSandboxLoading(true);
    setSandboxOutput(null);
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-api-key': apiKey.trim(),
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: sandboxModel,
          max_tokens: 512,
          system: sandboxSystem,
          messages: [{ role: 'user', content: sandboxPrompt }],
        }),
      });
      const data = await res.json();
      setSandboxOutput(JSON.stringify(data, null, 2));
    } catch (err) {
      setSandboxOutput(`Request error: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setSandboxLoading(false);
    }
  };

  const isJfs = isJfsTrack(activeTrack);
  const suiteExercises = useMemo(
    () => EXERCISES.filter((e) => matchesSuite(e.trackId, activeTrack)),
    [activeTrack]
  );
  const visibleExercises = useMemo(() => {
    if (filterTrack === 'ALL') return suiteExercises;
    return EXERCISES.filter((e) => matchesTrack(e.trackId, activeTrack));
  }, [activeTrack, filterTrack, suiteExercises]);

  const getCode = (ex: BuildExercise) => drafts[ex.id] ?? ex.starterCode;

  const runChecks = (ex: BuildExercise) => {
    const code = getCode(ex);
    const results: Record<string, boolean> = {};
    let allPass = true;

    for (const chk of ex.checks) {
      const hasAllRequired = chk.requiredPatterns.every((pat) => code.includes(pat));
      const hasNoForbidden = (chk.forbiddenPatterns ?? []).every((pat) => !code.includes(pat));
      const passed = hasAllRequired && hasNoForbidden;
      results[chk.id] = passed;
      if (!passed) allPass = false;
    }

    setCheckResults((prev) => ({ ...prev, [ex.id]: results }));
    if (allPass) {
      onToggleExerciseComplete(ex.id, true);
    }
  };

  const resetExercise = (ex: BuildExercise) => {
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[ex.id];
      return next;
    });
    setCheckResults((prev) => {
      const next = { ...prev };
      delete next[ex.id];
      return next;
    });
    setRevealedSolution((prev) => ({ ...prev, [ex.id]: false }));
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Interactive Architecture Build Labs</div>
          <h1 className="page-title">Hands-On Exercises & Code Validator</h1>
          <p className="page-subtitle">
            {isJfs
              ? 'Fix real JPA N+1 & @Transactional self-invocation bugs, Kafka Outbox idempotency, React AbortController races, and Redis Lua rate limiters—with live pattern checks.'
              : 'Fix real broken configurations, RAG ACL filters, caching prefixes, tool guardrails, and CI hooks—then run automated assertions to verify your design.'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          {!isJfs && (
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setSandboxOpen((s) => !s)}
            >
              <Terminal size={14} /> {sandboxOpen ? 'Hide Live API Sandbox' : 'Live API Sandbox (BYO Key)'}
            </button>
          )}
          <div className="tab-group">
            <button
              className={`tab-pill ${filterTrack === 'TRACK' ? 'active' : ''}`}
              onClick={() => setFilterTrack('TRACK')}
            >
              {activeTrack} Labs
            </button>
            <button
              className={`tab-pill ${filterTrack === 'ALL' ? 'active' : ''}`}
              onClick={() => setFilterTrack('ALL')}
            >
              All Labs ({suiteExercises.length})
            </button>
          </div>
        </div>
      </div>

      {sandboxOpen && !isJfs && (
        <div className="card" style={{ marginBottom: '24px' }}>
          <div className="card-header">
            <div>
              <h2 className="card-title">Live Anthropic Messages API Sandbox</h2>
              <p className="card-subtitle">
                Optional BYO key (kept in memory only, never saved to localStorage) to inspect live `stop_reason`, usage, and JSON responses.
              </p>
            </div>
            <KeyRound size={18} color="var(--accent)" />
          </div>

          <div className="grid-2" style={{ gap: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                Anthropic API Key (In-Memory Only)
              </label>
              <input
                type="password"
                className="input font-mono"
                placeholder="sk-ant-..."
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                Model Snapshot
              </label>
              <select
                className="input font-mono"
                value={sandboxModel}
                onChange={(e) => setSandboxModel(e.target.value)}
              >
                <option value="claude-haiku-4-5-20251001">claude-haiku-4-5-20251001 (Fast)</option>
                <option value="claude-sonnet-4-5-20250929">claude-sonnet-4-5-20250929 (Balanced)</option>
                <option value="claude-opus-4-5-20251101">claude-opus-4-5-20251101 (Frontier)</option>
              </select>
            </div>
          </div>

          <div className="grid-2" style={{ gap: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                System Prompt
              </label>
              <textarea
                className="input font-mono"
                rows={3}
                value={sandboxSystem}
                onChange={(e) => setSandboxSystem(e.target.value)}
                style={{ fontSize: '12.5px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                User Message
              </label>
              <textarea
                className="input font-mono"
                rows={3}
                value={sandboxPrompt}
                onChange={(e) => setSandboxPrompt(e.target.value)}
                style={{ fontSize: '12.5px' }}
              />
            </div>
          </div>

          <button className="btn btn-primary btn-sm" disabled={sandboxLoading} onClick={runLiveSandbox}>
            <Play size={14} /> {sandboxLoading ? 'Calling Messages API...' : 'Send Live Request'}
          </button>

          {sandboxOutput && (
            <pre className="code-block" style={{ marginTop: '12px', maxHeight: '280px' }}>
              <code>{sandboxOutput}</code>
            </pre>
          )}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {visibleExercises.map((ex) => {
          const code = getCode(ex);
          const results = checkResults[ex.id];
          const isCompleted = completedExercises.includes(ex.id);
          const showSol = Boolean(revealedSolution[ex.id]);

          return (
            <section key={ex.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap', marginBottom: '10px' }}>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <span className="badge badge-accent">{ex.trackId}</span>
                  <span className="badge badge-neutral">Domain {ex.domainCode}</span>
                  <span className="badge badge-neutral">{ex.difficulty} · ~{ex.estimatedMinutes}m</span>
                  {isCompleted && (
                    <span className="badge badge-success">
                      <CheckCircle2 size={12} /> Verified Passed
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button className="btn btn-ghost btn-sm" onClick={() => resetExercise(ex)}>
                    <RotateCcw size={14} /> Reset Starter
                  </button>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => setRevealedSolution((p) => ({ ...p, [ex.id]: !p[ex.id] }))}
                  >
                    <Eye size={14} /> {showSol ? 'Hide Solution' : 'Reference Solution'}
                  </button>
                  <button className="btn btn-primary btn-sm" onClick={() => runChecks(ex)}>
                    <Play size={14} /> Run Lab Checks
                  </button>
                </div>
              </div>

              <h2 className="card-title" style={{ fontSize: '21px', marginBottom: '6px' }}>
                {ex.title}
              </h2>
              <p style={{ margin: '0 0 12px', fontSize: '14px', color: 'var(--text-secondary)' }}>
                {ex.brief}
              </p>

              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '14px' }}>
                {ex.constraints.map((c) => (
                  <span key={c} className="badge badge-warning">
                    <Shield size={11} /> {c}
                  </span>
                ))}
              </div>

              <div className="grid-2" style={{ gridTemplateColumns: '1.35fr 1fr', alignItems: 'start' }}>
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Code2 size={14} /> Editable Implementation ({ex.language})
                  </div>
                  <textarea
                    className="input font-mono"
                    rows={15}
                    value={code}
                    onChange={(e) =>
                      setDrafts((prev) => ({ ...prev, [ex.id]: e.target.value }))
                    }
                    spellCheck={false}
                    style={{
                      fontSize: '12.5px',
                      lineHeight: 1.55,
                      background: 'var(--bg-code)',
                      resize: 'vertical',
                    }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)' }}>
                    Automated Acceptance Checks
                  </div>
                  {ex.checks.map((chk) => {
                    const status = results ? results[chk.id] : undefined;
                    return (
                      <div
                        key={chk.id}
                        style={{
                          padding: '11px 13px',
                          borderRadius: 'var(--radius-sm)',
                          border: `1px solid ${
                            status === true
                              ? 'var(--success-border)'
                              : status === false
                              ? 'var(--danger-border)'
                              : 'var(--border-subtle)'
                          }`,
                          background:
                            status === true
                              ? 'var(--success-soft)'
                              : status === false
                              ? 'var(--danger-soft)'
                              : 'var(--bg-canvas)',
                          fontSize: '13px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontWeight: 600 }}>
                          {status === true && <CheckCircle2 size={15} color="var(--success)" style={{ flexShrink: 0, marginTop: '2px' }} />}
                          {status === false && <XCircle size={15} color="var(--danger)" style={{ flexShrink: 0, marginTop: '2px' }} />}
                          <span>{chk.label}</span>
                        </div>
                        {status === false && (
                          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '5px' }}>
                            Hint: {chk.hint}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  <div className="callout" style={{ fontSize: '12.5px' }}>
                    <strong>Architecture Principle:</strong> {ex.architecturalNotes}
                  </div>
                </div>
              </div>

              {showSol && (
                <div style={{ marginTop: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <span style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--success)' }}>
                      Reference Production Solution
                    </span>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => setDrafts((prev) => ({ ...prev, [ex.id]: ex.referenceSolution }))}
                    >
                      Apply to Editor
                    </button>
                  </div>
                  <pre className="code-block">
                    <code>{ex.referenceSolution}</code>
                  </pre>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};
