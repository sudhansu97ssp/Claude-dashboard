import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Code2,
  FileText,
  Flame,
  GraduationCap,
  Layers,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { EXERCISES } from '../data/exercises';
import { FLASHCARDS } from '../data/flashcards';
import { QUESTIONS } from '../data/questions';
import { SCENARIOS } from '../data/scenarios';
import { TRACKS } from '../data/tracks';
import { isJfsTrack, matchesTrack } from '../utils/trackFilter';
import type { MockAttempt, NavSection, TrackId } from '../types/certification';

interface OverviewPageProps {
  activeTrack: TrackId;
  completedLessons: string[];
  completedExercises: string[];
  masteredFlashcards: string[];
  missedQuestions: string[];
  studyActivityDates: string[];
  mockAttempts: MockAttempt[];
  targetExamDate: string;
  onNavigate: (nav: NavSection, domainId?: string) => void;
  onStartDiagnostic: () => void;
  onDrillDomain: (domainId: string) => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
  activeTrack,
  completedLessons,
  completedExercises,
  masteredFlashcards,
  missedQuestions,
  studyActivityDates,
  mockAttempts,
  targetExamDate,
  onNavigate,
  onStartDiagnostic,
  onDrillDomain,
}) => {
  const track = TRACKS[activeTrack];
  const allLessons = track.domains.flatMap((d) => d.lessons);
  const completedInTrack = allLessons.filter((l) => completedLessons.includes(l.id)).length;
  const lessonPct = allLessons.length > 0 ? Math.round((completedInTrack / allLessons.length) * 100) : 0;

  const trackAttempts = useMemo(
    () => mockAttempts.filter((a) => a.trackId === activeTrack),
    [mockAttempts, activeTrack]
  );
  const latestAttempt = trackAttempts[0];
  const bestScore =
    trackAttempts.length > 0 ? Math.max(...trackAttempts.map((a) => a.scaledScore)) : null;

  const trackQuestions = QUESTIONS.filter((q) => q.trackId === activeTrack);
  const trackMissedCount = trackQuestions.filter((q) => missedQuestions.includes(q.id)).length;
  const trackScenariosCount = SCENARIOS.filter((s) => matchesTrack(s.trackId, activeTrack)).length;
  const trackExercises = EXERCISES.filter((e) => matchesTrack(e.trackId, activeTrack));
  const completedExInTrack = trackExercises.filter((e) => completedExercises.includes(e.id)).length;

  const trackFlashcards = FLASHCARDS.filter((c) => matchesTrack(c.trackId, activeTrack));
  const masteredCardsInTrack = trackFlashcards.filter((c) => masteredFlashcards.includes(c.id)).length;
  const isJfs = isJfsTrack(activeTrack);

  const [nowMs] = useState(() => Date.now());
  const daysUntilExam = targetExamDate
    ? Math.max(0, Math.ceil((new Date(targetExamDate).getTime() - nowMs) / (1000 * 60 * 60 * 24)))
    : null;

  const studyStreak = useMemo(() => {
    if (studyActivityDates.length === 0) return 0;
    const dateSet = new Set(studyActivityDates);
    let streak = 0;
    let cursor = new Date(nowMs);
    const todayKey = cursor.toISOString().slice(0, 10);
    if (!dateSet.has(todayKey)) {
      cursor = new Date(nowMs - 86400000);
    }
    while (dateSet.has(cursor.toISOString().slice(0, 10))) {
      streak++;
      cursor = new Date(cursor.getTime() - 86400000);
    }
    return streak;
  }, [studyActivityDates, nowMs]);

  const domainAccuracy = (domainId: string): { pct: number | null; total: number } => {
    let correct = 0;
    let total = 0;
    for (const attempt of trackAttempts) {
      const entry = attempt.domainBreakdown[domainId];
      if (entry) {
        correct += entry.correct;
        total += entry.total;
      }
    }
    if (total === 0) return { pct: null, total: 0 };
    return { pct: Math.round((correct / total) * 100), total };
  };

  // Identify weakest weighted domain based on quiz accuracy (or highest weight if untested)
  const weakestDomain = useMemo(() => {
    const scored = track.domains.map((d) => {
      let correct = 0;
      let total = 0;
      for (const attempt of trackAttempts) {
        const entry = attempt.domainBreakdown[d.id];
        if (entry) {
          correct += entry.correct;
          total += entry.total;
        }
      }
      const acc = total > 0 ? Math.round((correct / total) * 100) : null;
      return { domain: d, acc, total };
    });
    const tested = scored.filter((s) => s.acc !== null);
    if (tested.length === 0) return null;
    return tested.sort((a, b) => (a.acc ?? 100) - (b.acc ?? 100) || b.domain.weight - a.domain.weight)[0];
  }, [track, trackAttempts]);

  // Chronological chart points (oldest -> newest, up to 10)
  const chartPoints = useMemo(() => {
    return [...trackAttempts].slice(0, 10).reverse();
  }, [trackAttempts]);

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-eyebrow">
            {track.examCode} Certification Track · ${track.feeUsd} USD · {track.delivery}
            {daysUntilExam !== null ? ` · ${daysUntilExam}d until exam` : ''}
          </div>
          <h1 className="page-title">{track.fullName}</h1>
          <p className="page-subtitle">{track.subtitle}</p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
          <span className="badge badge-warning">
            <Flame size={13} /> {studyStreak}d Streak
          </span>
          <button className="btn btn-secondary" onClick={() => onNavigate('syllabus')}>
            <BookOpen size={16} />
            Study Guide ({completedInTrack}/{allLessons.length})
          </button>
          <button className="btn btn-primary" onClick={onStartDiagnostic}>
            <GraduationCap size={16} />
            Run Diagnostic Quiz
          </button>
        </div>
      </div>

      {/* Executive KPI Strip */}
      <div className="grid-4" style={{ marginBottom: '24px' }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)', fontWeight: 500 }}>
              Curriculum Mastery
            </span>
            <BookOpen size={15} color="var(--accent)" />
          </div>
          <div className="font-serif" style={{ fontSize: '30px', fontWeight: 500, lineHeight: 1.1 }}>
            {completedInTrack} / {allLessons.length}
          </div>
          <div style={{ fontSize: '12.5px', color: 'var(--text-muted)', marginTop: '6px' }}>
            {lessonPct}% lessons · {completedExInTrack}/{trackExercises.length} build labs
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)', fontWeight: 500 }}>
              Best Scaled Score
            </span>
            <Award size={15} color="var(--success)" />
          </div>
          <div className="font-serif" style={{ fontSize: '30px', fontWeight: 500, lineHeight: 1.1 }}>
            {bestScore !== null ? bestScore : '—'}
            <span style={{ fontSize: '15px', color: 'var(--text-muted)', fontWeight: 400 }}>
              {' '}
              / {track.maxScore}
            </span>
          </div>
          <div style={{ fontSize: '12.5px', color: 'var(--text-muted)', marginTop: '6px' }}>
            Pass: {track.passingScore} · {trackQuestions.length} mock items loaded
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)', fontWeight: 500 }}>
              Flashcards Mastered
            </span>
            <Sparkles size={15} color="var(--info)" />
          </div>
          <div className="font-serif" style={{ fontSize: '30px', fontWeight: 500, lineHeight: 1.1 }}>
            {masteredCardsInTrack} / {trackFlashcards.length}
          </div>
          <div style={{ fontSize: '12.5px', color: 'var(--text-muted)', marginTop: '6px' }}>
            Spaced-repetition deck for {track.examCode}
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)', fontWeight: 500 }}>
              Review Queue & Cases
            </span>
            <Layers size={15} color="var(--warning)" />
          </div>
          <div className="font-serif" style={{ fontSize: '30px', fontWeight: 500, lineHeight: 1.1 }}>
            {trackMissedCount} Missed
          </div>
          <div style={{ fontSize: '12.5px', color: 'var(--text-muted)', marginTop: '6px' }}>
            {trackScenariosCount} architectural case studies
          </div>
        </div>
      </div>

      {/* Main Split: Weighted Domain Blueprint + Readiness & Trend Panel */}
      <div className="grid-2" style={{ gridTemplateColumns: '1.45fr 1fr', alignItems: 'start', marginBottom: '24px' }}>
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Official Weighted Domain Breakdown</h2>
              <p className="card-subtitle">
                Click any domain to jump into its lessons, code templates, and practice questions.
              </p>
            </div>
            <span className="badge badge-accent">{track.domains.length} Domains</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {track.domains.map((domain) => {
              const doneLessons = domain.lessons.filter((l) => completedLessons.includes(l.id)).length;
              const lessonRatio =
                domain.lessons.length > 0 ? Math.round((doneLessons / domain.lessons.length) * 100) : 0;
              const diag = domainAccuracy(domain.id);
              const domQCount = trackQuestions.filter((q) => q.domainId === domain.id).length;

              return (
                <button
                  key={domain.id}
                  onClick={() => onNavigate('syllabus', domain.id)}
                  style={{
                    textAlign: 'left',
                    width: '100%',
                    padding: '13px 15px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-subtle)',
                    background: 'var(--bg-canvas)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '10px',
                      marginBottom: '8px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                      <span
                        className="font-mono"
                        style={{
                          fontSize: '11.5px',
                          fontWeight: 600,
                          color: 'var(--accent)',
                          background: 'var(--accent-soft)',
                          padding: '2px 7px',
                          borderRadius: '4px',
                        }}
                      >
                        {domain.code} · {domain.weight}%
                      </span>
                      <span style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text-primary)' }}>
                        {domain.name}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                      {diag.pct !== null && (
                        <span className={`badge ${diag.pct >= 72 ? 'badge-success' : 'badge-warning'}`}>
                          Quiz {diag.pct}%
                        </span>
                      )}
                      <span className="font-mono" style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        {doneLessons}/{domain.lessons.length} lessons · {domQCount} Qs
                      </span>
                    </div>
                  </div>
                  <div className="progress-track">
                    <div
                      className={`progress-fill ${lessonRatio === 100 ? 'success' : ''}`}
                      style={{ width: `${Math.max(lessonRatio, 4)}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Weakest Domain Focus + Score Trend Chart + Study Path */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {weakestDomain && (weakestDomain.acc ?? 100) < 80 && (
            <div className="card" style={{ borderColor: 'var(--warning-border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', color: 'var(--warning)' }}>
                <AlertTriangle size={16} />
                <strong style={{ fontSize: '13.5px' }}>Focus Area Detected</strong>
              </div>
              <div style={{ fontWeight: 600, fontSize: '15px', marginBottom: '4px' }}>
                {weakestDomain.domain.code}: {weakestDomain.domain.name}
              </div>
              <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', margin: '0 0 12px' }}>
                Current quiz accuracy is <strong>{weakestDomain.acc}%</strong> ({weakestDomain.domain.weight}% exam weight). Strengthening this domain gives the fastest score boost.
              </p>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => onNavigate('syllabus', weakestDomain.domain.id)}
                >
                  Study Domain
                </button>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => onDrillDomain(weakestDomain.domain.id)}
                >
                  Drill {weakestDomain.domain.code} Questions
                </button>
              </div>
            </div>
          )}

          {/* Score Trend SVG Chart */}
          <div className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Scaled Score Trend</h2>
                <p className="card-subtitle">Progress toward {track.passingScore} passing mark</p>
              </div>
              <TrendingUp size={17} color="var(--accent)" />
            </div>

            {chartPoints.length === 0 ? (
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                Complete a diagnostic or mock paper to plot your score trajectory against the 720 passing line.
                <div style={{ marginTop: '12px' }}>
                  <button className="btn btn-primary btn-sm" onClick={onStartDiagnostic}>
                    Start Diagnostic
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <svg viewBox="0 0 320 115" style={{ width: '100%', height: '115px', overflow: 'visible' }}>
                  {/* 720 passing threshold line */}
                  <line
                    x1="12"
                    x2="308"
                    y1={100 - (track.passingScore / 1000) * 85}
                    y2={100 - (track.passingScore / 1000) * 85}
                    stroke="var(--success)"
                    strokeDasharray="4 4"
                    strokeWidth="1.2"
                  />
                  <text
                    x="308"
                    y={96 - (track.passingScore / 1000) * 85}
                    textAnchor="end"
                    fontSize="9.5"
                    fill="var(--success)"
                    fontFamily="var(--font-mono)"
                  >
                    720 pass
                  </text>

                  {chartPoints.length > 1 && (
                    <polyline
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth="2.2"
                      points={chartPoints
                        .map((pt, i) => {
                          const x = 16 + (i / (chartPoints.length - 1)) * 284;
                          const y = 100 - (pt.scaledScore / 1000) * 85;
                          return `${x},${y}`;
                        })
                        .join(' ')}
                    />
                  )}

                  {chartPoints.map((pt, i) => {
                    const x = chartPoints.length === 1 ? 160 : 16 + (i / (chartPoints.length - 1)) * 284;
                    const y = 100 - (pt.scaledScore / 1000) * 85;
                    return (
                      <g key={pt.id}>
                        <circle cx={x} cy={y} r="4" fill={pt.passed ? 'var(--success)' : 'var(--accent)'} />
                        <text
                          x={x}
                          y={y - 8}
                          textAnchor="middle"
                          fontSize="9.5"
                          fill="var(--text-primary)"
                          fontFamily="var(--font-mono)"
                        >
                          {pt.scaledScore}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {latestAttempt && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px', fontSize: '12.5px' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      Latest: <strong>{latestAttempt.scaledScore}/1000</strong>
                    </span>
                    <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('mock-tests')}>
                      Open Mock Papers <ArrowRight size={13} />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Recommended Study Path</h2>
                <p className="card-subtitle">Structured sequence for {track.examCode}</p>
              </div>
              <Target size={18} color="var(--accent)" />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '11px', fontSize: '13.5px' }}>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                <CheckCircle2 size={16} color="var(--success)" style={{ marginTop: '3px', flexShrink: 0 }} />
                <div>
                  <strong>1. Baseline Diagnostic</strong>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '12.5px' }}>
                    Surface weak domains immediately with the 12Q check.
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                <CheckCircle2 size={16} color="var(--accent)" style={{ marginTop: '3px', flexShrink: 0 }} />
                <div>
                  <strong>2. High-Weight Domains & Build Labs</strong>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '12.5px' }}>
                    {activeTrack === 'CCAR-F' &&
                      'Agentic Architecture (27%), Claude Code (20%), and Structured Output (20%) represent 67% of the exam.'}
                    {activeTrack === 'CCAR-P' &&
                      'Integration (21%), Solution Design (18%), and Evaluation (17%) drive 56% of CCAR-P v1.1.'}
                    {activeTrack === 'JFS-CORE' &&
                      'Spring Boot/JPA (26%), Core Java 21/Concurrency (24%), and Microservices/Kafka (20%) drive 70% of Round 1 & 2 tech interviews.'}
                    {activeTrack === 'JFS-ARCH' &&
                      'Distributed HLD (28%), Cloud/Docker/K8s (22%), and Enterprise Security/Deloitte Managerial rounds anchor 5-YOE Senior offers.'}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                <CheckCircle2 size={16} color="var(--info)" style={{ marginTop: '3px', flexShrink: 0 }} />
                <div>
                  <strong>3. Papers 1–5 & Missed Queue</strong>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '12.5px' }}>
                    Complete all 5 papers and clear your missed-questions queue.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Quick-Action Modules */}
      <div className="grid-4">
        <button className="card card-interactive" style={{ textAlign: 'left' }} onClick={() => onNavigate('exercises')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <Code2 size={18} color="var(--accent)" />
            <h3 className="card-title" style={{ fontSize: '17px' }}>Build Exercises</h3>
          </div>
          <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)' }}>
            {trackExercises.length} interactive {isJfs ? 'Java/Spring/React refactoring & rate-limiter labs' : 'code & config labs'} with automated checks.
          </p>
        </button>

        <button className="card card-interactive" style={{ textAlign: 'left' }} onClick={() => onNavigate('scenarios')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <Layers size={18} color="var(--warning)" />
            <h3 className="card-title" style={{ fontSize: '17px' }}>Scenarios</h3>
          </div>
          <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)' }}>
            {trackScenariosCount} production case studies with flow steps, SLA trade-offs, and checkpoints.
          </p>
        </button>

        <button className="card card-interactive" style={{ textAlign: 'left' }} onClick={() => onNavigate('flashcards')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <Sparkles size={18} color="var(--info)" />
            <h3 className="card-title" style={{ fontSize: '17px' }}>Flashcards</h3>
          </div>
          <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)' }}>
            {trackFlashcards.length} active-recall cards for {isJfs ? 'Spring AOP traps, Kafka, React hooks & STAR rounds' : 'CLI flags, stop_reason, MCP, and ZDR controls'}.
          </p>
        </button>

        <button className="card card-interactive" style={{ textAlign: 'left' }} onClick={() => onNavigate('blogs')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <FileText size={18} color="var(--success)" />
            <h3 className="card-title" style={{ fontSize: '17px' }}>Essays, Videos & Refs</h3>
          </div>
          <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)' }}>
            {isJfs
              ? 'Deloitte interview guides, Spring/React blogs, YouTube deep dives & cheat sheets.'
              : 'Anthropic engineering blogs, best YouTube courses, GitHub question repos, and cheat sheets.'}
          </p>
        </button>
      </div>
    </div>
  );
};
