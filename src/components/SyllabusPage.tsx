import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  GraduationCap,
  Lightbulb,
  Search,
} from 'lucide-react';
import { TRACKS } from '../data/tracks';
import type { TrackId } from '../types/certification';

interface SyllabusPageProps {
  activeTrack: TrackId;
  selectedDomainId: string | null;
  onSelectDomain: (id: string | null) => void;
  completedLessons: string[];
  onToggleLesson: (lessonId: string) => void;
  onDrillDomain: (domainId: string) => void;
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

  const filteredDomains = useMemo(() => {
    const q = query.trim().toLowerCase();
    return track.domains
      .filter((d) => !selectedDomainId || d.id === selectedDomainId)
      .map((d) => {
        if (!q) return d;
        const matchingLessons = d.lessons.filter(
          (l) =>
            l.title.toLowerCase().includes(q) ||
            l.summary.toLowerCase().includes(q) ||
            l.keyTakeaways.some((t) => t.toLowerCase().includes(q))
        );
        if (d.name.toLowerCase().includes(q) || d.description.toLowerCase().includes(q)) {
          return d;
        }
        return { ...d, lessons: matchingLessons };
      })
      .filter((d) => d.lessons.length > 0 || !q);
  }, [track, selectedDomainId, query]);

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-eyebrow">{track.examCode} Official Blueprint</div>
          <h1 className="page-title">Syllabus & Study Guides</h1>
          <p className="page-subtitle">
            Structured domain curriculum with architectural takeaways, production code blueprints, and exam traps.
          </p>
        </div>
      </div>

      <div className="filter-bar">
        <div className="tab-group">
          <button
            className={`tab-pill ${selectedDomainId === null ? 'active' : ''}`}
            onClick={() => onSelectDomain(null)}
          >
            All Domains ({track.domains.length})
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

        <div className="search-input-wrap" style={{ width: '260px' }}>
          <Search size={15} className="search-input-icon" />
          <input
            className="input input-with-icon"
            placeholder="Search lessons or concepts..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {filteredDomains.map((domain) => {
          const completedCount = domain.lessons.filter((l) => completedLessons.includes(l.id)).length;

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

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {domain.lessons.map((lesson) => {
                  const isDone = completedLessons.includes(lesson.id);

                  return (
                    <article
                      key={lesson.id}
                      style={{
                        padding: '18px',
                        borderRadius: 'var(--radius-md)',
                        border: `1px solid ${isDone ? 'var(--success-border)' : 'var(--border-subtle)'}`,
                        background: 'var(--bg-canvas)',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          gap: '12px',
                          marginBottom: '10px',
                          flexWrap: 'wrap',
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                            <BookOpen size={14} color="var(--accent)" />
                            <h3 style={{ fontSize: '17px', fontWeight: 600, fontFamily: 'var(--font-serif)' }}>
                              {lesson.title}
                            </h3>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12px', color: 'var(--text-muted)' }}>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                              <Clock size={12} /> {lesson.durationMinutes} min read
                            </span>
                          </div>
                        </div>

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

                      <p style={{ margin: '0 0 12px', color: 'var(--text-secondary)', fontSize: '14px' }}>
                        {lesson.summary}
                      </p>

                      <div style={{ marginBottom: '12px' }}>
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
                        <p key={idx} style={{ margin: '0 0 10px', fontSize: '13.5px', color: 'var(--text-secondary)' }}>
                          {para}
                        </p>
                      ))}

                      {lesson.codeExample && (
                        <div>
                          <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginTop: '10px' }}>
                            {lesson.codeExample.title}
                          </div>
                          <pre className="code-block">
                            <code>{lesson.codeExample.code}</code>
                          </pre>
                        </div>
                      )}

                      <div className="callout warning" style={{ marginTop: '12px', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                        <Lightbulb size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                        <div>
                          <strong>Exam Signal:</strong> {lesson.examTip}
                        </div>
                      </div>

                      {lesson.versionDivergence && (
                        <div className="callout" style={{ marginTop: '10px', fontSize: '12.5px' }}>
                          <strong>Docs vs. Exam Blueprint Note:</strong> {lesson.versionDivergence}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
