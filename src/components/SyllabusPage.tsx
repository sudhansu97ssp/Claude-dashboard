import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Clock,
  Eye,
  GraduationCap,
  HelpCircle,
  Layers,
  Lightbulb,
  ListOrdered,
  PlayCircle,
  Search,
} from 'lucide-react';
import { TRACKS } from '../data/tracks';
import type { ExamDomain, Lesson, TrackId } from '../types/certification';

interface SyllabusPageProps {
  activeTrack: TrackId;
  selectedDomainId: string | null;
  onSelectDomain: (id: string | null) => void;
  completedLessons: string[];
  onToggleLesson: (lessonId: string) => void;
  onDrillDomain: (domainId: string) => void;
}

interface OrderedLessonItem {
  lesson: Lesson;
  domain: ExamDomain;
  stepNum: number;
  stageName: string;
}

export const SyllabusPage: React.FC<SyllabusPageProps> = ({
  activeTrack,
  selectedDomainId,
  onSelectDomain,
  completedLessons,
  onToggleLesson,
  onDrillDomain,
}) => {
  const track = TRACKS[activeTrack];
  const [query, setQuery] = useState('');
  const [viewModePref, setViewModePref] = useState<'auto' | 'path' | 'domain'>('auto');
  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>({});
  const [revealedQa, setRevealedQa] = useState<Record<string, boolean>>({});

  const orderedItems = useMemo<OrderedLessonItem[]>(() => {
    const flat: { lesson: Lesson; domain: ExamDomain; fallbackOrder: number }[] = [];
    let counter = 1;
    for (const domain of track.domains) {
      for (const lesson of domain.lessons) {
        flat.push({ lesson, domain, fallbackOrder: counter++ });
      }
    }
    flat.sort(
      (a, b) =>
        (a.lesson.moduleStep ?? a.fallbackOrder) - (b.lesson.moduleStep ?? b.fallbackOrder)
    );
    return flat.map((entry, idx) => ({
      lesson: entry.lesson,
      domain: entry.domain,
      stepNum: entry.lesson.moduleStep ?? idx + 1,
      stageName:
        entry.lesson.stageLabel ?? `Domain ${entry.domain.code} · ${entry.domain.name}`,
    }));
  }, [track]);

  const hasSequentialCurriculum = useMemo(
    () => orderedItems.some((item) => item.lesson.stageLabel || item.lesson.moduleStep !== undefined),
    [orderedItems]
  );

  const effectiveMode: 'path' | 'domain' =
    selectedDomainId !== null
      ? 'domain'
      : viewModePref === 'auto'
        ? hasSequentialCurriculum
          ? 'path'
          : 'domain'
        : viewModePref;

  const lessonLookup = useMemo(() => {
    const map = new Map<string, OrderedLessonItem>();
    for (const item of orderedItems) {
      map.set(item.lesson.id, item);
    }
    return map;
  }, [orderedItems]);

  const completedSet = useMemo(() => new Set(completedLessons), [completedLessons]);

  const upNextItem = useMemo(() => {
    return (
      orderedItems.find(
        (item) =>
          !completedSet.has(item.lesson.id) &&
          (item.lesson.prerequisites ?? []).every((pid) => completedSet.has(pid))
      ) ?? orderedItems.find((item) => !completedSet.has(item.lesson.id))
    );
  }, [orderedItems, completedSet]);

  const totalCompletedInTrack = orderedItems.filter((i) =>
    completedSet.has(i.lesson.id)
  ).length;
  const remainingMinutes = orderedItems
    .filter((i) => !completedSet.has(i.lesson.id))
    .reduce((sum, i) => sum + i.lesson.durationMinutes, 0);
  const progressPct =
    orderedItems.length > 0
      ? Math.round((totalCompletedInTrack / orderedItems.length) * 100)
      : 0;

  const matchesQuery = (lesson: Lesson, domain: ExamDomain, q: string) => {
    if (!q) return true;
    return (
      lesson.title.toLowerCase().includes(q) ||
      lesson.summary.toLowerCase().includes(q) ||
      (lesson.stageLabel ?? '').toLowerCase().includes(q) ||
      lesson.keyTakeaways.some((t) => t.toLowerCase().includes(q)) ||
      lesson.deepDive.some((d) => d.toLowerCase().includes(q)) ||
      domain.name.toLowerCase().includes(q)
    );
  };

  const filteredSequence = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orderedItems.filter((item) => matchesQuery(item.lesson, item.domain, q));
  }, [orderedItems, query]);

  const groupedStages = useMemo(() => {
    const stages: { stageName: string; items: OrderedLessonItem[] }[] = [];
    const indexMap = new Map<string, number>();
    for (const item of filteredSequence) {
      const existingIdx = indexMap.get(item.stageName);
      if (existingIdx === undefined) {
        indexMap.set(item.stageName, stages.length);
        stages.push({ stageName: item.stageName, items: [item] });
      } else {
        stages[existingIdx].items.push(item);
      }
    }
    return stages;
  }, [filteredSequence]);

  const filteredDomains = useMemo(() => {
    const q = query.trim().toLowerCase();
    return track.domains
      .filter((d) => !selectedDomainId || d.id === selectedDomainId)
      .map((d) => {
        if (!q) return d;
        const matchingLessons = d.lessons.filter((l) => matchesQuery(l, d, q));
        if (d.name.toLowerCase().includes(q) || d.description.toLowerCase().includes(q)) {
          return d;
        }
        return { ...d, lessons: matchingLessons };
      })
      .filter((d) => d.lessons.length > 0 || !q);
  }, [track, selectedDomainId, query]);

  const isExpanded = (lessonId: string) => {
    if (lessonId in expandedMap) return expandedMap[lessonId];
    if (query.trim().length > 0) return true;
    if (effectiveMode === 'domain') return true;
    return upNextItem?.lesson.id === lessonId;
  };

  const toggleExpand = (lessonId: string) => {
    setExpandedMap((prev) => ({
      ...prev,
      [lessonId]: !isExpanded(lessonId),
    }));
  };

  const setAllExpanded = (expanded: boolean) => {
    const next: Record<string, boolean> = {};
    for (const item of orderedItems) {
      next[item.lesson.id] = expanded;
    }
    setExpandedMap(next);
  };

  const jumpToLesson = (lessonId: string) => {
    setExpandedMap((prev) => ({ ...prev, [lessonId]: true }));
    requestAnimationFrame(() => {
      document.getElementById(`lesson-${lessonId}`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });
  };

  const handleCompleteAndContinue = (lessonId: string, nextLessonId?: string) => {
    if (!completedSet.has(lessonId)) {
      onToggleLesson(lessonId);
    }
    if (nextLessonId) {
      jumpToLesson(nextLessonId);
    }
  };

  const toggleQaAnswer = (lessonId: string, qIdx: number) => {
    const key = `${lessonId}-${qIdx}`;
    setRevealedQa((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const renderLessonCard = (item: OrderedLessonItem, indexInSeq: number) => {
    const { lesson, domain, stepNum } = item;
    const isDone = completedSet.has(lesson.id);
    const isUpNext = upNextItem?.lesson.id === lesson.id;
    const expanded = isExpanded(lesson.id);
    const prereqs = (lesson.prerequisites ?? [])
      .map((pid) => lessonLookup.get(pid))
      .filter((x): x is OrderedLessonItem => Boolean(x));
    const missingPrereqs = prereqs.filter((p) => !completedSet.has(p.lesson.id));
    const prevItem = indexInSeq > 0 ? orderedItems[indexInSeq - 1] : undefined;
    const nextItem =
      indexInSeq < orderedItems.length - 1 ? orderedItems[indexInSeq + 1] : undefined;

    return (
      <article
        key={lesson.id}
        id={`lesson-${lesson.id}`}
        style={{
          padding: '18px',
          borderRadius: 'var(--radius-md)',
          border: `1px solid ${
            isDone
              ? 'var(--success-border)'
              : isUpNext
                ? 'var(--accent-border)'
                : 'var(--border-subtle)'
          }`,
          background: 'var(--bg-canvas)',
          scrollMarginTop: '84px',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <div
            onClick={() => toggleExpand(lesson.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleExpand(lesson.id);
              }
            }}
            style={{ flex: '1 1 320px', minWidth: 0, cursor: 'pointer' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
              <span
                className={`badge ${isDone ? 'badge-success' : isUpNext ? 'badge-accent' : 'badge-neutral'}`}
                style={{ fontFamily: 'var(--font-mono)', fontSize: '11px' }}
              >
                Step {String(stepNum).padStart(2, '0')}
              </span>
              <span className="badge badge-neutral" style={{ fontSize: '11px' }}>
                {domain.code}
              </span>
              {isUpNext && !isDone && (
                <span className="badge badge-accent" style={{ fontSize: '11px' }}>
                  <PlayCircle size={11} /> Up Next
                </span>
              )}
              {!isDone && missingPrereqs.length > 0 && !isUpNext && (
                <span className="badge badge-warning" style={{ fontSize: '11px' }}>
                  Prereq: Step {missingPrereqs.map((p) => String(p.stepNum).padStart(2, '0')).join(', ')}
                </span>
              )}
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '12px',
                  color: 'var(--text-muted)',
                }}
              >
                <Clock size={12} /> {lesson.durationMinutes} min
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {expanded ? (
                <ChevronDown size={16} color="var(--text-muted)" style={{ flexShrink: 0 }} />
              ) : (
                <ChevronRight size={16} color="var(--text-muted)" style={{ flexShrink: 0 }} />
              )}
              <BookOpen size={14} color="var(--accent)" style={{ flexShrink: 0 }} />
              <h3 style={{ fontSize: '17px', fontWeight: 600, fontFamily: 'var(--font-serif)', margin: 0 }}>
                {lesson.title}
              </h3>
            </div>

            {!expanded && (
              <p style={{ margin: '6px 0 0 24px', color: 'var(--text-secondary)', fontSize: '13px' }}>
                {lesson.summary}
              </p>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => toggleExpand(lesson.id)}
              aria-expanded={expanded}
            >
              {expanded ? 'Collapse' : 'Read Lesson'}
            </button>
            <button
              className={`btn btn-sm ${isDone ? 'btn-secondary' : 'btn-primary'}`}
              onClick={() => onToggleLesson(lesson.id)}
              style={
                isDone
                  ? { borderColor: 'var(--success-border)', color: 'var(--success)' }
                  : undefined
              }
            >
              {isDone ? <CheckCircle2 size={14} /> : <Circle size={14} />}
              {isDone ? 'Completed' : 'Mark Complete'}
            </button>
          </div>
        </div>

        {expanded && (
          <div style={{ marginTop: '14px', paddingTop: '14px', borderTop: '1px solid var(--border-subtle)' }}>
            {prereqs.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginBottom: '12px' }}>
                <span style={{ fontSize: '11.5px', fontWeight: 600, color: 'var(--text-muted)' }}>
                  Prerequisites:
                </span>
                {prereqs.map((pre) => {
                  const preDone = completedSet.has(pre.lesson.id);
                  return (
                    <button
                      key={pre.lesson.id}
                      type="button"
                      onClick={() => jumpToLesson(pre.lesson.id)}
                      className={`badge ${preDone ? 'badge-success' : 'badge-neutral'}`}
                      style={{ cursor: 'pointer', fontSize: '11px' }}
                      title={`Jump to ${pre.lesson.title}`}
                    >
                      {preDone ? <CheckCircle2 size={11} /> : <Circle size={11} />}
                      Step {String(pre.stepNum).padStart(2, '0')}: {pre.lesson.title.split(':')[0]}
                    </button>
                  );
                })}
              </div>
            )}

            <p style={{ margin: '0 0 12px', color: 'var(--text-secondary)', fontSize: '14px' }}>
              {lesson.summary}
            </p>

            <div style={{ marginBottom: '14px' }}>
              <div
                style={{
                  fontSize: '12px',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: 'var(--text-muted)',
                  marginBottom: '6px',
                }}
              >
                Key Architectural Takeaways
              </div>
              <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13.5px', color: 'var(--text-primary)' }}>
                {lesson.keyTakeaways.map((pt) => (
                  <li key={pt} style={{ marginBottom: '4px' }}>
                    {pt}
                  </li>
                ))}
              </ul>
            </div>

            {lesson.deepDive.map((para, idx) => (
              <p key={idx} style={{ margin: '0 0 10px', fontSize: '13.5px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                {para}
              </p>
            ))}

            {lesson.pitfalls && lesson.pitfalls.length > 0 && (
              <div
                style={{
                  marginTop: '12px',
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--danger-border)',
                  background: 'var(--danger-soft)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '12px',
                    fontWeight: 600,
                    color: 'var(--danger)',
                    marginBottom: '6px',
                  }}
                >
                  <AlertTriangle size={14} /> Common Production Pitfalls & Traps
                </div>
                <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', color: 'var(--text-primary)' }}>
                  {lesson.pitfalls.map((pitfall) => (
                    <li key={pitfall} style={{ marginBottom: '4px' }}>
                      {pitfall}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {lesson.codeExample && (
              <div style={{ marginTop: '12px' }}>
                <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  {lesson.codeExample.title}
                </div>
                <pre className="code-block">
                  <code>{lesson.codeExample.code}</code>
                </pre>
              </div>
            )}

            {lesson.additionalExamples?.map((ex) => (
              <div key={ex.title} style={{ marginTop: '12px' }}>
                <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  {ex.title}
                </div>
                <pre className="code-block">
                  <code>{ex.code}</code>
                </pre>
              </div>
            ))}

            {lesson.interviewQuestions && lesson.interviewQuestions.length > 0 && (
              <div style={{ marginTop: '14px' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '12px',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    color: 'var(--text-muted)',
                    marginBottom: '8px',
                  }}
                >
                  <HelpCircle size={13} /> Interview Self-Check
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {lesson.interviewQuestions.map((qa, qIdx) => {
                    const isShown = Boolean(revealedQa[`${lesson.id}-${qIdx}`]);
                    return (
                      <div
                        key={qa.question}
                        style={{
                          padding: '10px 12px',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--border-subtle)',
                          background: 'var(--bg-surface)',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                            gap: '10px',
                          }}
                        >
                          <div style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)' }}>
                            {qa.question}
                          </div>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => toggleQaAnswer(lesson.id, qIdx)}
                          >
                            <Eye size={13} />
                            {isShown ? 'Hide' : 'Reveal'}
                          </button>
                        </div>
                        {isShown && (
                          <div
                            style={{
                              marginTop: '8px',
                              paddingTop: '8px',
                              borderTop: '1px dashed var(--border-subtle)',
                              fontSize: '13px',
                              color: 'var(--text-secondary)',
                              lineHeight: 1.55,
                            }}
                          >
                            {qa.expectedAnswer}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="callout warning" style={{ marginTop: '12px', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
              <Lightbulb size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong>Exam & Interview Signal:</strong> {lesson.examTip}
              </div>
            </div>

            {lesson.versionDivergence && (
              <div className="callout" style={{ marginTop: '10px', fontSize: '12.5px' }}>
                <strong>Docs vs. Exam Blueprint Note:</strong> {lesson.versionDivergence}
              </div>
            )}

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '10px',
                flexWrap: 'wrap',
                marginTop: '14px',
                paddingTop: '12px',
                borderTop: '1px solid var(--border-subtle)',
              }}
            >
              <div>
                {prevItem && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => jumpToLesson(prevItem.lesson.id)}
                  >
                    <ArrowLeft size={14} /> Step {String(prevItem.stepNum).padStart(2, '0')}
                  </button>
                )}
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onDrillDomain(domain.id)}
                >
                  <GraduationCap size={14} /> Drill {domain.code}
                </button>
                {nextItem && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handleCompleteAndContinue(lesson.id, nextItem.lesson.id)}
                  >
                    {isDone ? 'Go to' : 'Complete & Continue to'} Step {String(nextItem.stepNum).padStart(2, '0')}
                    <ArrowRight size={14} />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </article>
    );
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-eyebrow">{track.examCode} Curriculum</div>
          <h1 className="page-title">Syllabus & Sequential Learning Path</h1>
          <p className="page-subtitle">
            Structured progressive path from Core Java, Collections, Functional/Streams & Multithreading through Spring Boot, JPA, Security, Spring AI & React.
          </p>
        </div>

        <div className="tab-group" aria-label="Curriculum display mode">
          <button
            className={`tab-pill ${effectiveMode === 'path' ? 'active' : ''}`}
            onClick={() => {
              onSelectDomain(null);
              setViewModePref('path');
            }}
          >
            <ListOrdered size={14} /> Guided Sequence
          </button>
          <button
            className={`tab-pill ${effectiveMode === 'domain' ? 'active' : ''}`}
            onClick={() => setViewModePref('domain')}
          >
            <Layers size={14} /> By Domain
          </button>
        </div>
      </div>

      {/* Sequential Progress & Up Next Banner */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '16px',
            flexWrap: 'wrap',
            marginBottom: '12px',
          }}
        >
          <div>
            <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              {track.shortName} Mastery Progress
            </div>
            <div style={{ fontSize: '18px', fontWeight: 600, marginTop: '2px' }}>
              {totalCompletedInTrack} of {orderedItems.length} Steps Completed ({progressPct}%)
            </div>
            <div style={{ fontSize: '12.5px', color: 'var(--text-muted)', marginTop: '2px' }}>
              {remainingMinutes > 0
                ? `~${(remainingMinutes / 60).toFixed(1)} hrs of deep study remaining`
                : 'All lessons in this path completed!'}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {upNextItem && (
              <button
                className="btn btn-primary btn-sm"
                onClick={() => {
                  onSelectDomain(null);
                  setViewModePref('path');
                  jumpToLesson(upNextItem.lesson.id);
                }}
              >
                <PlayCircle size={14} />
                Continue Step {String(upNextItem.stepNum).padStart(2, '0')}
              </button>
            )}
            <button className="btn btn-secondary btn-sm" onClick={() => setAllExpanded(true)}>
              Expand All
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => setAllExpanded(false)}>
              Collapse All
            </button>
          </div>
        </div>

        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progressPct}%` }} />
        </div>

        {upNextItem && (
          <div
            style={{
              marginTop: '10px',
              fontSize: '12.5px',
              color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              flexWrap: 'wrap',
            }}
          >
            <strong>Up Next:</strong>
            <span>
              Step {String(upNextItem.stepNum).padStart(2, '0')} — {upNextItem.lesson.title}
            </span>
          </div>
        )}
      </div>

      <div className="filter-bar">
        <div className="tab-group">
          <button
            className={`tab-pill ${selectedDomainId === null ? 'active' : ''}`}
            onClick={() => onSelectDomain(null)}
          >
            All ({orderedItems.length} Steps)
          </button>
          {track.domains.map((d) => (
            <button
              key={d.id}
              className={`tab-pill ${selectedDomainId === d.id ? 'active' : ''}`}
              onClick={() => onSelectDomain(d.id)}
            >
              {d.code} ({d.weight}%)
            </button>
          ))}
        </div>

        <div className="search-input-wrap" style={{ width: '280px' }}>
          <Search size={15} className="search-input-icon" />
          <input
            className="input input-with-icon"
            placeholder="Search Java, Streams, JPA, Spring AI..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {effectiveMode === 'path' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
          {groupedStages.map((stage) => {
            const stageDone = stage.items.filter((i) => completedSet.has(i.lesson.id)).length;
            const stageMinutes = stage.items.reduce((acc, i) => acc + i.lesson.durationMinutes, 0);
            return (
              <section key={stage.stageName} className="card">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px',
                    flexWrap: 'wrap',
                    paddingBottom: '14px',
                    borderBottom: '1px solid var(--border-subtle)',
                    marginBottom: '16px',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
                      <span
                        className={`badge ${
                          stageDone === stage.items.length ? 'badge-success' : 'badge-accent'
                        }`}
                      >
                        {stageDone}/{stage.items.length} Completed
                      </span>
                      <span className="badge badge-neutral">
                        <Clock size={11} /> {stageMinutes} min total
                      </span>
                    </div>
                    <h2 className="card-title" style={{ fontSize: '20px', margin: 0 }}>
                      {stage.stageName}
                    </h2>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {stage.items.map((item) => {
                    const globalIdx = orderedItems.findIndex((o) => o.lesson.id === item.lesson.id);
                    return renderLessonCard(item, globalIdx);
                  })}
                </div>
              </section>
            );
          })}
          {groupedStages.length === 0 && (
            <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
              No lessons matched "{query}".
            </div>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {filteredDomains.map((domain) => {
            const completedCount = domain.lessons.filter((l) => completedSet.has(l.id)).length;

            return (
              <section key={domain.id} className="card">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: '16px',
                    flexWrap: 'wrap',
                    paddingBottom: '16px',
                    borderBottom: '1px solid var(--border-subtle)',
                    marginBottom: '18px',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                      <span className="badge badge-accent">
                        Domain {domain.code} · {domain.weight}% Weight
                      </span>
                      <span className="badge badge-neutral">
                        {completedCount}/{domain.lessons.length} Completed
                      </span>
                    </div>
                    <h2 className="card-title" style={{ fontSize: '22px' }}>
                      {domain.name}
                    </h2>
                    <p style={{ margin: '6px 0 10px', color: 'var(--text-secondary)', fontSize: '14px' }}>
                      {domain.description}
                    </p>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {domain.keyTopics.map((topic) => (
                        <span key={topic} className="badge badge-neutral" style={{ fontSize: '11.5px' }}>
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button className="btn btn-secondary btn-sm" onClick={() => onDrillDomain(domain.id)}>
                    <GraduationCap size={15} />
                    Drill {domain.code} Questions
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {domain.lessons.map((lesson) => {
                    const globalIdx = orderedItems.findIndex((o) => o.lesson.id === lesson.id);
                    const item = orderedItems[globalIdx] ?? {
                      lesson,
                      domain,
                      stepNum: globalIdx + 1,
                      stageName: domain.name,
                    };
                    return renderLessonCard(item, globalIdx);
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
