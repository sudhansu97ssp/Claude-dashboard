import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Download, Upload } from 'lucide-react';
import { TRACKS } from '../data/tracks';
import { isJfsTrack } from '../utils/trackFilter';
import type { DashboardPersistedState } from '../hooks/useDashboardState';
import type { TrackId } from '../types/certification';

interface PlannerPageProps {
  activeTrack: TrackId;
  state: DashboardPersistedState;
  onUpdatePlanner: (targetDate: string, dailyMinutes: number) => void;
  onImportJson: (json: string) => boolean;
}

export const PlannerPage: React.FC<PlannerPageProps> = ({
  activeTrack,
  state,
  onUpdatePlanner,
  onImportJson,
}) => {
  const track = TRACKS[activeTrack];
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [nowMs] = useState(() => Date.now());

  const daysRemaining = useMemo(() => {
    if (!state.targetExamDate) return null;
    const diff = new Date(state.targetExamDate).getTime() - nowMs;
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }, [state.targetExamDate, nowMs]);

  const weeklyPlan = useMemo(() => {
    return track.domains.map((d, idx) => {
      const done = d.lessons.filter((l) => state.completedLessons.includes(l.id)).length;
      return {
        phase: `Phase ${idx + 1}`,
        domain: `${d.code}: ${d.name}`,
        weight: d.weight,
        lessonsDone: done,
        lessonsTotal: d.lessons.length,
        recommendedHours: Math.max(1.5, Number(((d.weight / 100) * 16).toFixed(1))),
      };
    });
  }, [track, state.completedLessons]);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `claude-cert-prep-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const ok = onImportJson(text);
    setImportStatus(ok ? 'Progress backup restored cleanly.' : 'Invalid backup JSON file.');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Track Comparison & Exam Roadmap</div>
          <h1 className="page-title">Study Planner & Track Matrix</h1>
          <p className="page-subtitle">
            Compare Foundations vs. Professional blueprints side-by-side, schedule your target Pearson VUE date, and export/import your progress.
          </p>
        </div>
      </div>

      {/* Countdown & Study Cadence */}
      <div className="grid-2" style={{ marginBottom: '22px' }}>
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Exam Date & Daily Cadence</h2>
              <p className="card-subtitle">Plan your {track.examCode} preparation horizon</p>
            </div>
            <Calendar size={18} color="var(--accent)" />
          </div>

          <div className="grid-2" style={{ gap: '12px', marginBottom: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px', color: 'var(--text-secondary)' }}>
                Target Exam Date
              </label>
              <input
                type="date"
                className="input"
                value={state.targetExamDate}
                onChange={(e) => onUpdatePlanner(e.target.value, state.dailyMinutes)}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px', color: 'var(--text-secondary)' }}>
                Daily Study Budget (Minutes)
              </label>
              <select
                className="input"
                value={state.dailyMinutes}
                onChange={(e) => onUpdatePlanner(state.targetExamDate, Number(e.target.value))}
              >
                <option value={30}>30 min / day (Steady)</option>
                <option value={45}>45 min / day (Recommended)</option>
                <option value={60}>60 min / day (Accelerated)</option>
                <option value={90}>90 min / day (Intensive)</option>
              </select>
            </div>
          </div>

          <div className="callout">
            {daysRemaining !== null ? (
              <>
                <strong>{daysRemaining} days remaining</strong> until your target exam ({state.dailyMinutes} min/day ={' '}
                <strong>{Math.round((daysRemaining * state.dailyMinutes) / 60)} study hours</strong> available).
              </>
            ) : (
              <>
                Pick a target exam date above to calculate your total available preparation hours.
              </>
            )}
          </div>
        </div>

        {/* Backup & Restore */}
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Backup & Portability</h2>
              <p className="card-subtitle">Export or restore your lessons, scores, flashcards, and notes</p>
            </div>
          </div>
          <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', margin: '0 0 14px' }}>
            Moving between work and personal laptops? Download a portable JSON snapshot of your entire study state.
          </p>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button className="btn btn-primary btn-sm" onClick={handleExport}>
              <Download size={14} /> Export Progress JSON
            </button>
            <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
              <Upload size={14} /> Import Backup JSON
              <input type="file" accept="application/json" onChange={handleFileUpload} style={{ display: 'none' }} />
            </label>
          </div>
          {importStatus && (
            <div style={{ marginTop: '10px', fontSize: '13px', color: 'var(--success)' }}>
              {importStatus}
            </div>
          )}
        </div>
      </div>

      {/* Weighted Domain Study Allocation */}
      <div className="card" style={{ marginBottom: '22px' }}>
        <div className="card-header">
          <div>
            <h2 className="card-title">{track.examCode} Weight-Proportional Study Roadmap</h2>
            <p className="card-subtitle">Recommended study time allocation weighted by official exam blueprint percentages</p>
          </div>
        </div>
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Phase</th>
                <th>Domain</th>
                <th>Exam Weight</th>
                <th>Suggested Hours</th>
                <th>Lesson Status</th>
              </tr>
            </thead>
            <tbody>
              {weeklyPlan.map((row) => (
                <tr key={row.domain}>
                  <td className="font-mono">{row.phase}</td>
                  <td>
                    <strong>{row.domain}</strong>
                  </td>
                  <td className="font-mono">{row.weight}%</td>
                  <td className="font-mono">~{row.recommendedHours}h</td>
                  <td>
                    {row.lessonsDone === row.lessonsTotal ? (
                      <span className="badge badge-success">
                        <CheckCircle2 size={12} /> Complete ({row.lessonsDone}/{row.lessonsTotal})
                      </span>
                    ) : (
                      <span className="badge badge-neutral">
                        {row.lessonsDone}/{row.lessonsTotal} lessons
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Side-by-Side Suite Comparison Matrix */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              {isJfsTrack(activeTrack)
                ? 'JFS-CORE vs. JFS-ARCH Side-by-Side Comparison (Deloitte 5 YOE)'
                : 'CCAR-F vs. CCAR-P Side-by-Side Comparison'}
            </h2>
            <p className="card-subtitle">
              {isJfsTrack(activeTrack)
                ? 'Balance hands-on Java + React coding depth with Enterprise System Design, Cloud Ops, and Deloitte Managerial rounds'
                : 'Understand the shift from hands-on implementation to enterprise architecture governance'}
            </p>
          </div>
        </div>
        <div className="data-table-wrap">
          {isJfsTrack(activeTrack) ? (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Dimension</th>
                  <th>JFS-CORE (Backend + React Core)</th>
                  <th>JFS-ARCH (System Design & Deloitte)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <strong>Core Question</strong>
                  </td>
                  <td>"Can you write bug-free Java 21, Spring Boot/JPA, Kafka, SQL, and React 18/19 code under production constraints?"</td>
                  <td>"Can you architect scalable cloud systems, debug Sev-1 incidents, harden security, and lead client/managerial trade-offs?"</td>
                </tr>
                <tr>
                  <td>
                    <strong>Practice Format</strong>
                  </td>
                  <td>5 × 60Q Timed Sets (90m) · 300 scenario items + Java/React Labs</td>
                  <td>5 × 60Q Timed Sets (90m) · 300 scenario items + HLD/Security Cases</td>
                </tr>
                <tr>
                  <td>
                    <strong>Domains & Lessons</strong>
                  </td>
                  <td>5 domains · 27 lessons (Java/SOLID 24%, Spring/JPA 26%, Kafka/REST 20%, React/CSS/Build 18%, SQL/NoSQL/Redis 12%)</td>
                  <td>5 domains · 14 deep lessons (HLD 28%, Cloud/K8s/Spring Cloud 22%, Security 18%, Observability 16%, Deloitte STAR 16%)</td>
                </tr>
                <tr>
                  <td>
                    <strong>Primary Focus</strong>
                  </td>
                  <td>`@Transactional` proxies, N+1/@Version, Outbox/DLQ, Hooks `AbortController`, TanStack Query, Composite Indexes</td>
                  <td>Redis Lua rate limiters, Double-entry ledgers, K8s probes/MaxRAMPercentage, OAuth2 PKCE BFF, OTel & STAR stories</td>
                </tr>
              </tbody>
            </table>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Dimension</th>
                  <th>CCAR-F (Foundations Architect)</th>
                  <th>CCAR-P (Professional Architect)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <strong>Core Question</strong>
                  </td>
                  <td>"Can you implement this Claude system correctly using APIs, MCP, and Claude Code?"</td>
                  <td>"Which enterprise architecture meets strict SLAs/compliance, and how do you defend trade-offs?"</td>
                </tr>
                <tr>
                  <td>
                    <strong>Exam Blueprint</strong>
                  </td>
                  <td>60 questions · 120 minutes · 720/1000 pass · \$125 USD</td>
                  <td>70 questions · 120 minutes · 720/1000 pass · \$175 USD (v1.1)</td>
                </tr>
                <tr>
                  <td>
                    <strong>Domains & Lessons</strong>
                  </td>
                  <td>5 domains · 30 lessons (Agentic 27%, Claude Code 20%, Prompt/JSON 20%, Tools/MCP 18%, Context 15%)</td>
                  <td>7 domains · 39 lessons (Integration 21%, Design 18%, Evals 17%, Gov 16%, Models 13%, Enablement 8%, Lifecycle 7%)</td>
                </tr>
                <tr>
                  <td>
                    <strong>Primary Focus</strong>
                  </td>
                  <td>Bounded `stop_reason` loops, `CLAUDE.md`, `SKILL.md` (`context: fork`), `.mcp.json`, JSON Schema, Prompt Caching</td>
                  <td>Deployment surfaces (Direct/Bedrock/Vertex/Managed), Hybrid RAG ACLs, ZDR/HIPAA, Calibrated Evals, ADRs & Shadow-&gt;Canary</td>
                </tr>
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
