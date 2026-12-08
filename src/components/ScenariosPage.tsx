import React, { useMemo, useState } from 'react';
import { AlertTriangle, ArrowRight, CheckCircle2, Layers, Shield } from 'lucide-react';
import { SCENARIOS } from '../data/scenarios';
import { isJfsTrack, matchesSuite, matchesTrack } from '../utils/trackFilter';
import type { TrackId } from '../types/certification';

interface ScenariosPageProps {
  activeTrack: TrackId;
  scenarioAnswers: Record<string, string>;
  onAnswerCheckpoint: (checkpointId: string, optionId: string) => void;
}

export const ScenariosPage: React.FC<ScenariosPageProps> = ({
  activeTrack,
  scenarioAnswers,
  onAnswerCheckpoint,
}) => {
  const [filterTrack, setFilterTrack] = useState<'TRACK' | 'ALL'>('TRACK');
  const isJfs = isJfsTrack(activeTrack);

  const visibleScenarios = useMemo(() => {
    if (filterTrack === 'ALL') return SCENARIOS.filter((s) => matchesSuite(s.trackId, activeTrack));
    return SCENARIOS.filter((s) => matchesTrack(s.trackId, activeTrack));
  }, [activeTrack, filterTrack]);

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Applied Architecture Case Studies</div>
          <h1 className="page-title">Production Scenarios & Trade-Offs</h1>
          <p className="page-subtitle">
            {isJfs
              ? 'Practice dissecting flash-sale checkout races, Strangler-Fig banking modernizations, Sev-1 OOMs, and BFF security cases modeled on Deloitte 5-YOE panels.'
              : 'Practice dissecting hard SLAs, multi-agent topologies, compliance boundaries, and anti-patterns modeled on real Claude Architect exam cases.'}
          </p>
        </div>

        <div className="tab-group">
          <button
            className={`tab-pill ${filterTrack === 'TRACK' ? 'active' : ''}`}
            onClick={() => setFilterTrack('TRACK')}
          >
            {activeTrack} Relevant
          </button>
          <button
            className={`tab-pill ${filterTrack === 'ALL' ? 'active' : ''}`}
            onClick={() => setFilterTrack('ALL')}
          >
            All Scenarios ({SCENARIOS.length})
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {visibleScenarios.map((sc) => (
          <article key={sc.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap', marginBottom: '10px' }}>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <span className="badge badge-accent">{sc.trackId}</span>
                <span className="badge badge-neutral">{sc.domainTag}</span>
                <span className="badge badge-neutral">{sc.industry}</span>
              </div>
            </div>

            <h2 className="card-title" style={{ fontSize: '23px', marginBottom: '8px' }}>
              {sc.title}
            </h2>
            <p style={{ margin: '0 0 14px', fontSize: '14px', color: 'var(--text-secondary)' }}>
              {sc.problemStatement}
            </p>

            {/* Hard Constraints Bar */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '18px' }}>
              {sc.constraints.map((c) => (
                <span key={c} className="badge badge-warning">
                  <Shield size={11} /> {c}
                </span>
              ))}
            </div>

            {/* Architecture Flow Pipeline */}
            <div
              style={{
                padding: '16px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-canvas)',
                border: '1px solid var(--border-subtle)',
                marginBottom: '18px',
              }}
            >
              <div
                style={{
                  fontSize: '11.5px',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.07em',
                  color: 'var(--text-muted)',
                  marginBottom: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <Layers size={13} /> Reference Architecture Flow
              </div>
              <div className="grid-4" style={{ gap: '12px' }}>
                {sc.flowSteps.map((st, idx) => (
                  <div
                    key={st.step}
                    style={{
                      padding: '12px',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      position: 'relative',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <span className="font-mono" style={{ fontSize: '11px', color: 'var(--accent)', fontWeight: 600 }}>
                        STEP {st.step}
                      </span>
                      {idx < sc.flowSteps.length - 1 && <ArrowRight size={13} color="var(--text-muted)" />}
                    </div>
                    <div style={{ fontWeight: 600, fontSize: '13px', marginBottom: '4px' }}>{st.actor}</div>
                    <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                      {st.detail}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Pattern vs Anti-Pattern Comparison */}
            <div className="grid-2" style={{ marginBottom: '18px' }}>
              <div
                style={{
                  padding: '14px 16px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--success-soft)',
                  border: '1px solid var(--success-border)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600, fontSize: '13.5px', color: 'var(--success)', marginBottom: '8px' }}>
                  <CheckCircle2 size={15} /> Recommended Patterns
                </div>
                <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', color: 'var(--text-primary)' }}>
                  {sc.recommendedPattern.map((p) => (
                    <li key={p} style={{ marginBottom: '4px' }}>
                      {p}
                    </li>
                  ))}
                </ul>
              </div>

              <div
                style={{
                  padding: '14px 16px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--danger-soft)',
                  border: '1px solid var(--danger-border)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600, fontSize: '13.5px', color: 'var(--danger)', marginBottom: '8px' }}>
                  <AlertTriangle size={15} /> Common Exam Anti-Patterns
                </div>
                <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', color: 'var(--text-primary)' }}>
                  {sc.antiPatterns.map((a) => (
                    <li key={a} style={{ marginBottom: '4px' }}>
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Interactive Decision Checkpoints */}
            {sc.checkpoints.map((cp) => {
              const selectedId = scenarioAnswers[cp.id];
              const chosenOpt = cp.options.find((o) => o.id === selectedId);
              return (
                <div
                  key={cp.id}
                  style={{
                    padding: '14px 16px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-default)',
                    background: 'var(--bg-subtle)',
                  }}
                >
                  <div style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--accent)', marginBottom: '6px' }}>
                    Interactive Decision Checkpoint
                  </div>
                  <div style={{ fontWeight: 600, fontSize: '14px', marginBottom: '10px' }}>{cp.prompt}</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {cp.options.map((opt) => {
                      const active = selectedId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          onClick={() => onAnswerCheckpoint(cp.id, opt.id)}
                          style={{
                            textAlign: 'left',
                            padding: '10px 12px',
                            borderRadius: 'var(--radius-sm)',
                            border: `1px solid ${active ? 'var(--accent)' : 'var(--border-default)'}`,
                            background: active ? 'var(--bg-surface)' : 'var(--bg-canvas)',
                            color: 'var(--text-primary)',
                            fontSize: '13px',
                            fontWeight: active ? 600 : 400,
                          }}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                  {chosenOpt && (
                    <div
                      className={`callout ${chosenOpt.isRecommended ? 'success' : 'warning'}`}
                      style={{ marginTop: '10px', fontSize: '13px' }}
                    >
                      {chosenOpt.feedback}
                    </div>
                  )}
                </div>
              );
            })}
          </article>
        ))}
      </div>
    </div>
  );
};
