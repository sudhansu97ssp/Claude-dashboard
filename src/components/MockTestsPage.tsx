import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  HelpCircle,
  Play,
  RotateCcw,
  Strikethrough,
  Trophy,
  XCircle,
} from 'lucide-react';
import { QUESTIONS } from '../data/questions';
import { TRACKS } from '../data/tracks';
import type { ExamQuestion, MockAttempt, MockPaperId, TrackId } from '../types/certification';

interface MockTestsPageProps {
  activeTrack: TrackId;
  initialDomainFilter: string | null;
  initialAutoStartDiagnostic: boolean;
  attempts: MockAttempt[];
  bookmarkedQuestionIds: string[];
  missedQuestionIds: string[];
  onToggleBookmarkQuestion: (questionId: string) => void;
  onUpdateMissedQuestions: (newlyMissed: string[], newlyMastered: string[]) => void;
  onRecordAttempt: (attempt: MockAttempt) => void;
}

type ExamScreen = 'lobby' | 'running' | 'review';

export const MockTestsPage: React.FC<MockTestsPageProps> = ({
  activeTrack,
  initialDomainFilter,
  initialAutoStartDiagnostic,
  attempts,
  bookmarkedQuestionIds,
  missedQuestionIds,
  onToggleBookmarkQuestion,
  onUpdateMissedQuestions,
  onRecordAttempt,
}) => {
  const track = TRACKS[activeTrack];
  const trackQuestions = useMemo(
    () => QUESTIONS.filter((q) => q.trackId === activeTrack),
    [activeTrack]
  );

  const [screen, setScreen] = useState<ExamScreen>(() =>
    initialDomainFilter || initialAutoStartDiagnostic ? 'running' : 'lobby'
  );
  const [runKind, setRunKind] = useState<MockAttempt['mode']>(() =>
    initialDomainFilter ? 'domain-drill' : 'diagnostic'
  );
  const [runLabel, setRunLabel] = useState<string>(() =>
    initialDomainFilter ? 'Domain Practice Set' : 'Diagnostic Check'
  );
  const [selectedDomain, setSelectedDomain] = useState<string>(initialDomainFilter ?? 'ALL');
  const [timedMode, setTimedMode] = useState<boolean>(() => !initialDomainFilter);
  const [instantFeedback, setInstantFeedback] = useState<boolean>(() => Boolean(initialDomainFilter));
  const [revealedAnswers, setRevealedAnswers] = useState<string[]>([]);

  const [activeQuestions, setActiveQuestions] = useState<ExamQuestion[]>(() => {
    if (initialDomainFilter) {
      const filtered = trackQuestions.filter((q) => q.domainId === initialDomainFilter);
      return filtered.length > 0 ? filtered : trackQuestions;
    }
    return initialAutoStartDiagnostic ? trackQuestions.slice(0, 12) : [];
  });
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [eliminated, setEliminated] = useState<Record<string, string[]>>({});
  const [flagged, setFlagged] = useState<string[]>([]);
  const [revealedNudges, setRevealedNudges] = useState<string[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [latestAttempt, setLatestAttempt] = useState<MockAttempt | null>(null);

  const isFullExamRun = runKind === 'full-mock' || runKind.startsWith('paper-');
  const timeLimitSeconds = isFullExamRun
    ? track.durationMinutes * 60
    : Math.max(15, activeQuestions.length * 2) * 60;

  useEffect(() => {
    if (screen !== 'running') return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [screen]);

  const startSession = (
    kind: MockAttempt['mode'],
    label: string,
    pool: ExamQuestion[],
    options: { timed: boolean; instant: boolean; domainFilter?: string }
  ) => {
    if (pool.length === 0) return;
    setRunKind(kind);
    setRunLabel(label);
    setTimedMode(options.timed);
    setInstantFeedback(options.instant);
    if (options.domainFilter) setSelectedDomain(options.domainFilter);
    setActiveQuestions(pool);
    setCurrentIndex(0);
    setAnswers({});
    setEliminated({});
    setFlagged([]);
    setRevealedNudges([]);
    setRevealedAnswers([]);
    setElapsedSeconds(0);
    setLatestAttempt(null);
    setScreen('running');
  };

  const isQuestionCorrect = (q: ExamQuestion, chosen: string[] = []): boolean => {
    if (chosen.length !== q.correctOptionIds.length) return false;
    return q.correctOptionIds.every((id) => chosen.includes(id));
  };

  const submitExam = useCallback(() => {
    let correctCount = 0;
    const domainBreakdown: Record<string, { correct: number; total: number }> = {};
    const newlyMissed: string[] = [];
    const newlyMastered: string[] = [];

    for (const q of activeQuestions) {
      if (!domainBreakdown[q.domainId]) {
        domainBreakdown[q.domainId] = { correct: 0, total: 0 };
      }
      domainBreakdown[q.domainId].total += 1;
      if (isQuestionCorrect(q, answers[q.id])) {
        correctCount += 1;
        domainBreakdown[q.domainId].correct += 1;
        newlyMastered.push(q.id);
      } else {
        newlyMissed.push(q.id);
      }
    }

    onUpdateMissedQuestions(newlyMissed, newlyMastered);

    const scaledScore = Math.max(
      100,
      Math.round((correctCount / Math.max(activeQuestions.length, 1)) * 1000)
    );

    const attempt: MockAttempt = {
      id: `att-${Date.now()}`,
      trackId: activeTrack,
      mode: runKind,
      modeLabel: runLabel,
      domainFilter: runKind === 'domain-drill' ? selectedDomain : undefined,
      completedAt: new Date().toLocaleString(),
      totalQuestions: activeQuestions.length,
      correctCount,
      scaledScore,
      passed: scaledScore >= track.passingScore,
      durationSeconds: elapsedSeconds,
      domainBreakdown,
    };

    onRecordAttempt(attempt);
    setLatestAttempt(attempt);
    setScreen('review');
  }, [
    activeQuestions,
    answers,
    activeTrack,
    runKind,
    runLabel,
    selectedDomain,
    track.passingScore,
    elapsedSeconds,
    onUpdateMissedQuestions,
    onRecordAttempt,
  ]);

  const submitRef = useRef(submitExam);
  useEffect(() => {
    submitRef.current = submitExam;
  }, [submitExam]);

  useEffect(() => {
    if (screen !== 'running') return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 1;
        if (timedMode && next >= timeLimitSeconds) {
          window.setTimeout(() => submitRef.current(), 0);
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [screen, timedMode, timeLimitSeconds]);

  const formatDuration = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const toggleOption = (q: ExamQuestion, optId: string) => {
    setAnswers((prev) => {
      const current = prev[q.id] ?? [];
      if (q.type === 'single') {
        return { ...prev, [q.id]: [optId] };
      }
      const exists = current.includes(optId);
      return {
        ...prev,
        [q.id]: exists ? current.filter((id) => id !== optId) : [...current, optId],
      };
    });
  };

  const toggleEliminate = (qId: string, optId: string) => {
    setEliminated((prev) => {
      const current = prev[qId] ?? [];
      const exists = current.includes(optId);
      return {
        ...prev,
        [qId]: exists ? current.filter((id) => id !== optId) : [...current, optId],
      };
    });
  };

  const toggleFlag = useCallback((qId: string) => {
    setFlagged((prev) => (prev.includes(qId) ? prev.filter((id) => id !== qId) : [...prev, qId]));
  }, []);

  const toggleNudge = useCallback((qId: string) => {
    setRevealedNudges((prev) => (prev.includes(qId) ? prev : [...prev, qId]));
  }, []);

  const revealAnswerFor = (qId: string) => {
    setRevealedAnswers((prev) => (prev.includes(qId) ? prev : [...prev, qId]));
  };

  useEffect(() => {
    if (screen !== 'running') return;
    const activeQ = activeQuestions[currentIndex];
    if (!activeQ) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.metaKey || e.ctrlKey) {
        return;
      }
      const k = e.key.toLowerCase();
      if (k === 'n' || e.key === 'ArrowRight') {
        setCurrentIndex((i) => Math.min(activeQuestions.length - 1, i + 1));
      } else if (k === 'p' || e.key === 'ArrowLeft') {
        setCurrentIndex((i) => Math.max(0, i - 1));
      } else if (k === 'f') {
        toggleFlag(activeQ.id);
      } else if (k === 'h') {
        toggleNudge(activeQ.id);
      } else if (['1', '2', '3', '4', 'a', 'b', 'c', 'd'].includes(k)) {
        const idxMap: Record<string, number> = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, b: 1, c: 2, d: 3 };
        const opt = activeQ.options[idxMap[k]];
        if (opt) toggleOption(activeQ, opt.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen, activeQuestions, currentIndex, toggleFlag, toggleNudge]);

  const trackAttempts = attempts.filter((a) => a.trackId === activeTrack);
  const trackMissedPool = trackQuestions.filter((q) => missedQuestionIds.includes(q.id));
  const trackBookmarkedPool = trackQuestions.filter((q) => bookmarkedQuestionIds.includes(q.id));

  const paperQuestions = (paperId: MockPaperId) =>
    trackQuestions.filter((q) => q.paperId === paperId);

  // =========================================================================
  // LOBBY MODE
  // =========================================================================
  if (screen === 'lobby') {
    const scenarioGroups = Array.from(
      new Set(trackQuestions.map((q) => q.scenarioGroup).filter(Boolean))
    ) as string[];

    return (
      <div>
        <div className="page-header">
          <div>
            <div className="page-eyebrow">
              {track.examCode} Complete Question Bank ({trackQuestions.length} Scenario Items · 5 Full {track.questionCount}Q Papers)
            </div>
            <h1 className="page-title">Mock Tests, Practice Sets & Review Queues</h1>
            <p className="page-subtitle">
              Take 5 full-length {track.questionCount}-question mock exams ({track.durationMinutes} min each), generate a weighted randomized {track.questionCount}Q marathon across the {trackQuestions.length}-question bank, or drill by domain.
            </p>
          </div>
        </div>

        {/* Section 1: 5 Full-Length Mock Exam Papers + Diagnostic */}
        <h2 className="card-title" style={{ marginBottom: '12px' }}>
          Full-Length Mock Exams (Papers 1–5 · {track.questionCount}Q Each) & Quick Diagnostic
        </h2>
        <div className="grid-3" style={{ marginBottom: '26px' }}>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <span className="badge badge-accent" style={{ marginBottom: '8px' }}>
                Baseline
              </span>
              <h3 className="card-title" style={{ fontSize: '17px', marginBottom: '6px' }}>
                Quick Diagnostic (12Q)
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '0 0 14px' }}>
                Balanced baseline across all {track.domains.length} weighted domains.
              </p>
            </div>
            <button
              className="btn btn-primary btn-sm"
              onClick={() =>
                startSession('diagnostic', 'Quick Diagnostic (12Q)', trackQuestions.slice(0, 12), {
                  timed: true,
                  instant: false,
                })
              }
            >
              <Play size={14} /> Start Diagnostic
            </button>
          </div>

          {(['paper-1', 'paper-2', 'paper-3', 'paper-4', 'paper-5'] as MockPaperId[]).map((pid, idx) => {
            const pQs = paperQuestions(pid);
            const titles = [
              'Paper 1: Core Blueprint',
              'Paper 2: Production Edge Cases',
              'Paper 3: Hard Constraints & Scale',
              'Paper 4: Multi-System Patterns',
              'Paper 5: Capstone Scenarios',
            ];
            return (
              <div
                key={pid}
                className="card"
                style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
              >
                <div>
                  <span className="badge badge-neutral" style={{ marginBottom: '8px' }}>
                    Full-Length · {pQs.length} Qs · {track.durationMinutes} min
                  </span>
                  <h3 className="card-title" style={{ fontSize: '17px', marginBottom: '6px' }}>
                    {titles[idx]}
                  </h3>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '0 0 14px' }}>
                    Full {pQs.length}-question timed simulation weighted across all {track.domains.length} domains (720/{track.maxScore} pass).
                  </p>
                </div>
                <button
                  className="btn btn-secondary btn-sm"
                  disabled={pQs.length === 0}
                  onClick={() =>
                    startSession(pid, titles[idx], pQs, { timed: true, instant: false })
                  }
                >
                  <Clock size={14} /> Launch Paper {idx + 1}
                </button>
              </div>
            );
          })}
        </div>

        {/* Section 2: Full Combined Simulator + Domain Practice Set + Weak Queues */}
        <div className="grid-3" style={{ marginBottom: '26px' }}>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <span className="badge badge-accent" style={{ marginBottom: '8px' }}>
                Randomized {track.questionCount}Q Simulator
              </span>
              <h3 className="card-title" style={{ marginBottom: '6px' }}>
                Weighted {track.questionCount}Q Randomized Marathon
              </h3>
              <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', margin: '0 0 14px' }}>
                Draws a fresh domain-weighted {track.questionCount}-question exam across all 5 papers ({trackQuestions.length} total items) in a timed {track.durationMinutes}-minute run.
              </p>
            </div>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => {
                const shuffle = <T,>(items: T[]): T[] => {
                  const arr = [...items];
                  for (let i = arr.length - 1; i > 0; i -= 1) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [arr[i], arr[j]] = [arr[j], arr[i]];
                  }
                  return arr;
                };
                const picked: typeof trackQuestions = [];
                const quotas = track.domains.map((d) => ({
                  domainId: d.id,
                  count: Math.floor((track.questionCount * d.weight) / 100),
                  rem: ((track.questionCount * d.weight) / 100) % 1,
                }));
                let assigned = quotas.reduce((s, q) => s + q.count, 0);
                const byRem = [...quotas].sort((a, b) => b.rem - a.rem);
                for (let i = 0; i < byRem.length && assigned < track.questionCount; i += 1) {
                  byRem[i].count += 1;
                  assigned += 1;
                }
                for (const qSpec of quotas) {
                  const pool = shuffle(trackQuestions.filter((item) => item.domainId === qSpec.domainId));
                  picked.push(...pool.slice(0, qSpec.count));
                }
                const remainingIds = new Set(picked.map((p) => p.id));
                if (picked.length < track.questionCount) {
                  const extras = shuffle(trackQuestions.filter((item) => !remainingIds.has(item.id)));
                  picked.push(...extras.slice(0, track.questionCount - picked.length));
                }
                startSession(
                  'full-mock',
                  `Weighted ${track.examCode} Randomized Marathon (${picked.length}Q)`,
                  shuffle(picked),
                  { timed: true, instant: false }
                );
              }}
            >
              <Clock size={14} /> Start Weighted Marathon ({track.questionCount} Qs)
            </button>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <span className="badge badge-success" style={{ marginBottom: '8px' }}>
                Study Mode · Instant Feedback
              </span>
              <h3 className="card-title" style={{ marginBottom: '6px' }}>
                Domain-Wise Practice Set
              </h3>
              <select
                className="input"
                value={selectedDomain}
                onChange={(e) => setSelectedDomain(e.target.value)}
                style={{ margin: '8px 0 12px' }}
              >
                <option value="ALL">All Domains ({trackQuestions.length} Qs)</option>
                {track.domains.map((d) => {
                  const count = trackQuestions.filter((q) => q.domainId === d.id).length;
                  return (
                    <option key={d.id} value={d.id}>
                      {d.code}: {d.name} ({count} Qs)
                    </option>
                  );
                })}
              </select>
            </div>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => {
                const pool =
                  selectedDomain === 'ALL'
                    ? trackQuestions
                    : trackQuestions.filter((q) => q.domainId === selectedDomain);
                const dom = track.domains.find((d) => d.id === selectedDomain);
                startSession(
                  'domain-drill',
                  dom ? `${dom.code} Practice Set` : 'All Domains Practice Set',
                  pool,
                  { timed: false, instant: true, domainFilter: selectedDomain }
                );
              }}
            >
              Start Untimed Practice Set
            </button>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <span className="badge badge-warning" style={{ marginBottom: '8px' }}>
                Targeted Remediation
              </span>
              <h3 className="card-title" style={{ marginBottom: '6px' }}>
                Missed & Bookmarked Queues
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '0 0 12px' }}>
                Re-drill questions you missed or bookmarked during practice sessions.
              </p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button
                className="btn btn-secondary btn-sm"
                disabled={trackMissedPool.length === 0}
                onClick={() =>
                  startSession('missed-review', 'Missed Questions Queue', trackMissedPool, {
                    timed: false,
                    instant: true,
                  })
                }
              >
                Drill Missed ({trackMissedPool.length})
              </button>
              <button
                className="btn btn-secondary btn-sm"
                disabled={trackBookmarkedPool.length === 0}
                onClick={() =>
                  startSession('bookmarked-review', 'Bookmarked Questions', trackBookmarkedPool, {
                    timed: false,
                    instant: true,
                  })
                }
              >
                <Bookmark size={13} /> Drill Bookmarked ({trackBookmarkedPool.length})
              </button>
            </div>
          </div>
        </div>

        {/* Case-Study Multi-Part Practice (when scenarioGroups exist, e.g. CCAR-F) */}
        {scenarioGroups.length > 0 && (
          <div className="card" style={{ marginBottom: '26px' }}>
            <div className="card-header">
              <div>
                <h2 className="card-title">Multi-Part Scenario Case Pool ({track.examCode})</h2>
                <p className="card-subtitle">
                  Practice questions grouped by production case study, mirroring the multi-part scenario format
                </p>
              </div>
            </div>
            <div className="grid-3" style={{ gap: '12px' }}>
              {scenarioGroups.map((group) => {
                const groupQs = trackQuestions.filter((q) => q.scenarioGroup === group);
                return (
                  <button
                    key={group}
                    className="card card-interactive"
                    style={{ textAlign: 'left', padding: '14px 16px' }}
                    onClick={() =>
                      startSession('domain-drill', group, groupQs, { timed: false, instant: true })
                    }
                  >
                    <div style={{ fontWeight: 600, fontSize: '13.5px', marginBottom: '4px' }}>{group}</div>
                    <div className="font-mono" style={{ fontSize: '12px', color: 'var(--accent)' }}>
                      {groupQs.length} connected questions · Study Mode
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Attempt History */}
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Attempt History ({track.examCode})</h2>
              <p className="card-subtitle">Saved automatically in your browser</p>
            </div>
          </div>

          {trackAttempts.length === 0 ? (
            <div style={{ fontSize: '13.5px', color: 'var(--text-secondary)' }}>
              No attempts completed for {track.examCode} yet. Launch a paper, diagnostic, or domain practice set above.
            </div>
          ) : (
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Assessment</th>
                    <th>Accuracy</th>
                    <th>Scaled Score</th>
                    <th>Duration</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {trackAttempts.map((att) => (
                    <tr key={att.id}>
                      <td>{att.completedAt}</td>
                      <td>{att.modeLabel || att.mode}</td>
                      <td>
                        {att.correctCount} / {att.totalQuestions}
                      </td>
                      <td className="font-mono" style={{ fontWeight: 600 }}>
                        {att.scaledScore} / {track.maxScore}
                      </td>
                      <td className="font-mono">{formatDuration(att.durationSeconds)}</td>
                      <td>
                        <span className={`badge ${att.passed ? 'badge-success' : 'badge-warning'}`}>
                          {att.passed ? 'Passed (720+)' : 'Needs Review'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // REVIEW / RESULTS MODE
  // =========================================================================
  if (screen === 'review' && latestAttempt) {
    return (
      <div>
        <div className="page-header">
          <div>
            <div className="page-eyebrow">
              {track.examCode} Diagnostic Report · {latestAttempt.modeLabel}
            </div>
            <h1 className="page-title">
              Scaled Score: {latestAttempt.scaledScore} / {track.maxScore}
            </h1>
            <p className="page-subtitle">
              {latestAttempt.passed
                ? `Passed the ${track.passingScore} benchmark with ${latestAttempt.correctCount}/${latestAttempt.totalQuestions} correct in ${formatDuration(latestAttempt.durationSeconds)}.`
                : `Scored ${latestAttempt.correctCount}/${latestAttempt.totalQuestions} (${formatDuration(latestAttempt.durationSeconds)}). Review rationales below to reach ${track.passingScore}+.`}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="btn btn-secondary" onClick={() => setScreen('lobby')}>
              Back to Exam Lobby
            </button>
            <button
              className="btn btn-primary"
              onClick={() =>
                startSession(runKind, runLabel, activeQuestions, {
                  timed: timedMode,
                  instant: instantFeedback,
                })
              }
            >
              <RotateCcw size={15} />
              Retake Set
            </button>
          </div>
        </div>

        <div className="card" style={{ marginBottom: '24px' }}>
          <div className="card-header">
            <h2 className="card-title">Domain Diagnostic Breakdown</h2>
            <Trophy size={18} color={latestAttempt.passed ? 'var(--success)' : 'var(--warning)'} />
          </div>
          <div className="grid-2">
            {Object.entries(latestAttempt.domainBreakdown).map(([domId, stats]) => {
              const domain = track.domains.find((d) => d.id === domId);
              const pct = Math.round((stats.correct / Math.max(stats.total, 1)) * 100);
              return (
                <div
                  key={domId}
                  style={{
                    padding: '12px 14px',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '13.5px' }}>
                    <strong>{domain ? `${domain.code}: ${domain.name}` : domId}</strong>
                    <span className="font-mono">
                      {stats.correct}/{stats.total} ({pct}%)
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className={`progress-fill ${pct >= 72 ? 'success' : ''}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {activeQuestions.map((q, idx) => {
            const chosen = answers[q.id] ?? [];
            const correct = isQuestionCorrect(q, chosen);
            const domain = track.domains.find((d) => d.id === q.domainId);
            const isBookmarked = bookmarkedQuestionIds.includes(q.id);

            return (
              <div key={q.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    {correct ? (
                      <span className="badge badge-success">
                        <CheckCircle2 size={13} /> Q{idx + 1} Correct
                      </span>
                    ) : (
                      <span className="badge badge-danger">
                        <XCircle size={13} /> Q{idx + 1} Incorrect
                      </span>
                    )}
                    {domain && (
                      <span className="badge badge-neutral">
                        {domain.code}: {domain.name}
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span className="font-mono" style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                      Ref: {q.referenceDoc}
                    </span>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => onToggleBookmarkQuestion(q.id)}
                    >
                      <Bookmark
                        size={14}
                        color={isBookmarked ? 'var(--accent)' : 'var(--text-muted)'}
                        fill={isBookmarked ? 'var(--accent)' : 'none'}
                      />
                      {isBookmarked ? 'Saved' : 'Save'}
                    </button>
                  </div>
                </div>

                {q.scenarioContext && (
                  <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', fontStyle: 'italic', margin: '0 0 8px' }}>
                    {q.scenarioContext}
                  </p>
                )}
                <p style={{ fontWeight: 600, fontSize: '15px', margin: '0 0 14px' }}>{q.prompt}</p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '14px' }}>
                  {q.options.map((opt) => {
                    const wasPicked = chosen.includes(opt.id);
                    const isRight = q.correctOptionIds.includes(opt.id);
                    let borderColor = 'var(--border-subtle)';
                    let bg = 'var(--bg-canvas)';
                    if (isRight) {
                      borderColor = 'var(--success-border)';
                      bg = 'var(--success-soft)';
                    } else if (wasPicked && !isRight) {
                      borderColor = 'var(--danger-border)';
                      bg = 'var(--danger-soft)';
                    }

                    return (
                      <div
                        key={opt.id}
                        style={{
                          padding: '10px 12px',
                          borderRadius: 'var(--radius-sm)',
                          border: `1px solid ${borderColor}`,
                          background: bg,
                          fontSize: '13.5px',
                        }}
                      >
                        <div style={{ fontWeight: isRight || wasPicked ? 600 : 400 }}>
                          <span className="font-mono" style={{ marginRight: '8px', textTransform: 'uppercase' }}>
                            {opt.id}.
                          </span>
                          {opt.text}
                          {wasPicked && (
                            <span className="badge badge-neutral" style={{ marginLeft: '8px' }}>
                              Your pick
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                          {opt.rationale}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="callout success">
                  <strong>Architectural Takeaway:</strong> {q.explanation}
                </div>
                {q.versionDivergence && (
                  <div className="callout" style={{ marginTop: '10px', fontSize: '12.5px' }}>
                    <strong>Docs vs. Exam Blueprint Note:</strong> {q.versionDivergence}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // =========================================================================
  // RUNNING EXAM / PRACTICE MODE
  // =========================================================================
  const q = activeQuestions[currentIndex];
  if (!q) return null;
  const chosen = answers[q.id] ?? [];
  const isFlagged = flagged.includes(q.id);
  const isBookmarked = bookmarkedQuestionIds.includes(q.id);
  const nudgeOpen = revealedNudges.includes(q.id);
  const isRevealed = revealedAnswers.includes(q.id);
  const domain = track.domains.find((d) => d.id === q.domainId);
  const answeredCount = activeQuestions.filter((item) => (answers[item.id]?.length ?? 0) > 0).length;
  const remainingSecs = Math.max(0, timeLimitSeconds - elapsedSeconds);

  return (
    <div>
      <div
        className="card"
        style={{
          marginBottom: '20px',
          padding: '14px 18px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <span className="badge badge-accent">{track.examCode}</span>
          <span style={{ fontWeight: 600, fontSize: '14px' }}>
            {runLabel} · Q{currentIndex + 1}/{activeQuestions.length}
          </span>
          <span style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>({answeredCount} answered)</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => setInstantFeedback((v) => !v)}
            title="Toggle instant rationale check per question"
          >
            Mode: {instantFeedback ? 'Study (Instant Check)' : 'Exam (Blind)'}
          </button>
          {timedMode && (
            <span className="badge badge-neutral font-mono">
              <Clock size={13} /> {formatDuration(remainingSecs)} left
            </span>
          )}
          <button className="btn btn-secondary btn-sm" onClick={() => setScreen('lobby')}>
            Exit
          </button>
          <button className="btn btn-primary btn-sm" onClick={submitExam}>
            Submit & Score
          </button>
        </div>
      </div>

      <div className="grid-2" style={{ gridTemplateColumns: '1fr 270px', alignItems: 'start' }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              {domain && (
                <span className="badge badge-neutral">
                  {domain.code}: {domain.name}
                </span>
              )}
              {q.scenarioGroup && <span className="badge badge-accent">{q.scenarioGroup}</span>}
              <span className="badge badge-neutral">{q.difficulty}</span>
              {q.type === 'multi' && (
                <span className="badge badge-warning">Multi-Select (Pick {q.correctOptionIds.length})</span>
              )}
            </div>
            <div style={{ display: 'flex', gap: '4px' }}>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => onToggleBookmarkQuestion(q.id)}
                style={{ color: isBookmarked ? 'var(--accent)' : 'var(--text-secondary)' }}
              >
                <Bookmark size={14} fill={isBookmarked ? 'var(--accent)' : 'none'} />
                {isBookmarked ? 'Saved' : 'Bookmark'}
              </button>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => toggleFlag(q.id)}
                style={{ color: isFlagged ? 'var(--warning)' : 'var(--text-secondary)' }}
              >
                <Flag size={14} />
                {isFlagged ? 'Flagged' : 'Flag'}
              </button>
            </div>
          </div>

          {q.scenarioContext && (
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-subtle)',
                fontSize: '13.5px',
                color: 'var(--text-secondary)',
                marginBottom: '14px',
              }}
            >
              <strong style={{ color: 'var(--text-primary)' }}>Scenario: </strong>
              {q.scenarioContext}
            </div>
          )}

          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '20px', fontWeight: 500, lineHeight: 1.4, marginBottom: '18px' }}>
            {q.prompt}
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '18px' }}>
            {q.options.map((opt) => {
              const selected = chosen.includes(opt.id);
              const isEliminated = (eliminated[q.id] ?? []).includes(opt.id);
              const isRight = q.correctOptionIds.includes(opt.id);
              let border = selected ? 'var(--accent)' : 'var(--border-default)';
              let bg = selected ? 'var(--accent-soft)' : 'var(--bg-surface)';

              if (isRevealed) {
                if (isRight) {
                  border = 'var(--success-border)';
                  bg = 'var(--success-soft)';
                } else if (selected && !isRight) {
                  border = 'var(--danger-border)';
                  bg = 'var(--danger-soft)';
                }
              }

              return (
                <div
                  key={opt.id}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    toggleEliminate(q.id, opt.id);
                  }}
                  style={{
                    padding: '13px 15px',
                    borderRadius: 'var(--radius-md)',
                    border: `1.5px solid ${border}`,
                    background: bg,
                    color: 'var(--text-primary)',
                    fontSize: '14px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                    opacity: isEliminated && !selected ? 0.52 : 1,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' }}>
                    <button
                      onClick={() => toggleOption(q, opt.id)}
                      style={{
                        flex: 1,
                        textAlign: 'left',
                        background: 'transparent',
                        border: 'none',
                        padding: 0,
                        color: 'inherit',
                        fontSize: 'inherit',
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '10px',
                      }}
                    >
                      <span
                        className="font-mono"
                        style={{
                          width: '22px',
                          height: '22px',
                          borderRadius: q.type === 'single' ? '50%' : '4px',
                          border: `1px solid ${selected ? 'var(--accent)' : 'var(--border-strong)'}`,
                          background: selected ? 'var(--accent)' : 'transparent',
                          color: selected ? '#fff' : 'var(--text-secondary)',
                          display: 'grid',
                          placeItems: 'center',
                          fontSize: '11.5px',
                          fontWeight: 600,
                          flexShrink: 0,
                          marginTop: '1px',
                        }}
                      >
                        {opt.id.toUpperCase()}
                      </span>
                      <span style={{ textDecoration: isEliminated && !selected ? 'line-through' : 'none' }}>
                        {opt.text}
                      </span>
                    </button>
                    <button
                      className="btn-ghost"
                      title="Strike out / eliminate distractor (or right-click option)"
                      onClick={() => toggleEliminate(q.id, opt.id)}
                      style={{
                        border: 'none',
                        padding: '3px 5px',
                        borderRadius: '4px',
                        color: isEliminated ? 'var(--danger)' : 'var(--text-muted)',
                        flexShrink: 0,
                      }}
                    >
                      <Strikethrough size={14} />
                    </button>
                  </div>
                  {isRevealed && (
                    <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', paddingLeft: '32px' }}>
                      {opt.rationale}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '16px' }}>
            {!nudgeOpen && (
              <button className="btn btn-ghost btn-sm" onClick={() => toggleNudge(q.id)}>
                <HelpCircle size={14} /> Stuck? Get a nudge
              </button>
            )}
            {instantFeedback && !isRevealed && chosen.length > 0 && (
              <button className="btn btn-secondary btn-sm" onClick={() => revealAnswerFor(q.id)}>
                <CheckCircle2 size={14} /> Check Answer & Rationale
              </button>
            )}
          </div>

          {nudgeOpen && !isRevealed && (
            <div className="callout warning" style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', marginBottom: '14px' }}>
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong>Architectural Nudge:</strong> {q.nudge}
              </div>
            </div>
          )}

          {isRevealed && (
            <div className="callout success" style={{ marginBottom: '14px' }}>
              <strong>Explanation ({q.referenceDoc}):</strong> {q.explanation}
              {q.versionDivergence && (
                <div style={{ marginTop: '8px', fontSize: '12.5px', opacity: 0.9 }}>
                  <strong>Docs vs. Blueprint Note:</strong> {q.versionDivergence}
                </div>
              )}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '14px', borderTop: '1px solid var(--border-subtle)', flexWrap: 'wrap', gap: '8px' }}>
            <button
              className="btn btn-secondary btn-sm"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            >
              <ChevronLeft size={15} /> Previous
            </button>
            <span style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
              Shortcuts: A–D pick · N/P nav · F flag · H nudge · Right-click strike
            </span>
            {currentIndex < activeQuestions.length - 1 ? (
              <button
                className="btn btn-primary btn-sm"
                onClick={() => setCurrentIndex((i) => Math.min(activeQuestions.length - 1, i + 1))}
              >
                Next <ChevronRight size={15} />
              </button>
            ) : (
              <button className="btn btn-primary btn-sm" onClick={submitExam}>
                Finish & Score Exam
              </button>
            )}
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: '13px', fontWeight: 600, marginBottom: '12px' }}>Question Navigator</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '14px' }}>
            {activeQuestions.map((item, idx) => {
              const isCurrent = idx === currentIndex;
              const isAnswered = (answers[item.id]?.length ?? 0) > 0;
              const isItemFlagged = flagged.includes(item.id);
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentIndex(idx)}
                  className="font-mono"
                  style={{
                    height: '34px',
                    borderRadius: 'var(--radius-sm)',
                    border: `1.5px solid ${
                      isCurrent
                        ? 'var(--accent)'
                        : isItemFlagged
                        ? 'var(--warning)'
                        : isAnswered
                        ? 'var(--success-border)'
                        : 'var(--border-default)'
                    }`,
                    background: isCurrent
                      ? 'var(--accent)'
                      : isAnswered
                      ? 'var(--success-soft)'
                      : 'var(--bg-canvas)',
                    color: isCurrent ? '#ffffff' : 'var(--text-primary)',
                    fontSize: '12.5px',
                    fontWeight: 600,
                  }}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
          <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span>• Green: Answered</span>
            <span>• Amber border: Flagged</span>
            <span>• Passing target: {track.passingScore} / {track.maxScore}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
