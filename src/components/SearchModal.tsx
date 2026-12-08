import React, { useMemo, useState } from 'react';
import { BookOpen, Code2, FileText, GraduationCap, Layers, Library, Search, Sparkles, X } from 'lucide-react';
import { BLOGS, RESOURCES } from '../data/content';
import { EXERCISES } from '../data/exercises';
import { FLASHCARDS } from '../data/flashcards';
import { QUESTIONS } from '../data/questions';
import { SCENARIOS } from '../data/scenarios';
import { TRACKS } from '../data/tracks';
import { matchesSuite, matchesTrack } from '../utils/trackFilter';
import type { NavSection, TrackId } from '../types/certification';

interface SearchResult {
  id: string;
  title: string;
  subtitle: string;
  kind: 'Lesson' | 'Question' | 'Exercise' | 'Scenario' | 'Flashcard' | 'Essay' | 'Resource';
  nav: NavSection;
  domainId?: string;
}

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  activeTrack: TrackId;
  onJump: (nav: NavSection, domainId?: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  open,
  onClose,
  activeTrack,
  onJump,
}) => {
  const [query, setQuery] = useState('');

  const allEntries = useMemo<SearchResult[]>(() => {
    const entries: SearchResult[] = [];
    for (const domain of TRACKS[activeTrack].domains) {
      for (const lesson of domain.lessons) {
        entries.push({
          id: lesson.id,
          title: lesson.title,
          subtitle: `${domain.code} · ${domain.name} — ${lesson.summary}`,
          kind: 'Lesson',
          nav: 'syllabus',
          domainId: domain.id,
        });
      }
    }
    for (const q of QUESTIONS.filter((item) => item.trackId === activeTrack)) {
      entries.push({
        id: q.id,
        title: q.prompt,
        subtitle: `${q.paperId.toUpperCase()} · ${q.referenceDoc}`,
        kind: 'Question',
        nav: 'mock-tests',
      });
    }
    for (const ex of EXERCISES.filter((item) => matchesTrack(item.trackId, activeTrack))) {
      entries.push({
        id: ex.id,
        title: ex.title,
        subtitle: `${ex.trackId} Domain ${ex.domainCode} · ${ex.brief}`,
        kind: 'Exercise',
        nav: 'exercises',
      });
    }
    for (const sc of SCENARIOS.filter((item) => matchesTrack(item.trackId, activeTrack))) {
      entries.push({
        id: sc.id,
        title: sc.title,
        subtitle: `${sc.trackId} · ${sc.domainTag}`,
        kind: 'Scenario',
        nav: 'scenarios',
      });
    }
    for (const fc of FLASHCARDS.filter((item) => matchesTrack(item.trackId, activeTrack))) {
      entries.push({
        id: fc.id,
        title: fc.front,
        subtitle: `${fc.trackId} ${fc.domainCode} · ${fc.category}`,
        kind: 'Flashcard',
        nav: 'flashcards',
      });
    }
    for (const b of BLOGS.filter((item) => matchesSuite(item.trackId, activeTrack))) {
      entries.push({
        id: b.id,
        title: b.title,
        subtitle: `${b.category} · ${b.readTimeMinutes} min read`,
        kind: 'Essay',
        nav: 'blogs',
      });
    }
    for (const r of RESOURCES.filter((item) => matchesSuite(item.trackId, activeTrack))) {
      entries.push({
        id: r.id,
        title: r.title,
        subtitle: `${r.provider} · ${r.category}`,
        kind: 'Resource',
        nav: 'resources',
      });
    }
    return entries;
  }, [activeTrack]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allEntries.slice(0, 8);
    return allEntries
      .filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.subtitle.toLowerCase().includes(q) ||
          e.kind.toLowerCase().includes(q)
      )
      .slice(0, 14);
  }, [allEntries, query]);

  if (!open) return null;

  const iconFor = (kind: SearchResult['kind']) => {
    switch (kind) {
      case 'Lesson':
        return <BookOpen size={14} color="var(--accent)" />;
      case 'Question':
        return <GraduationCap size={14} color="var(--success)" />;
      case 'Exercise':
        return <Code2 size={14} color="var(--accent)" />;
      case 'Scenario':
        return <Layers size={14} color="var(--warning)" />;
      case 'Flashcard':
        return <Sparkles size={14} color="var(--info)" />;
      case 'Essay':
        return <FileText size={14} color="var(--accent)" />;
      case 'Resource':
        return <Library size={14} color="var(--text-secondary)" />;
    }
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(18, 17, 16, 0.55)',
        backdropFilter: 'blur(4px)',
        zIndex: 60,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-start',
        padding: '72px 16px 24px',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="card"
        style={{ width: '100%', maxWidth: '660px', padding: '16px', boxShadow: 'var(--shadow-md)' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingBottom: '12px', borderBottom: '1px solid var(--border-subtle)' }}>
          <Search size={17} color="var(--text-muted)" />
          <input
            autoFocus
            className="input"
            style={{ border: 'none', padding: '4px 0', fontSize: '15px', background: 'transparent' }}
            placeholder={`Search ${activeTrack} lessons, questions, scenarios, flashcards, blogs...`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="btn-icon" onClick={onClose} aria-label="Close search">
            <X size={15} />
          </button>
        </div>

        <div style={{ maxHeight: '400px', overflowY: 'auto', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {results.length === 0 ? (
            <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13.5px' }}>
              No matches found for "{query}".
            </div>
          ) : (
            results.map((r) => (
              <button
                key={`${r.kind}-${r.id}`}
                onClick={() => {
                  onJump(r.nav, r.domainId);
                  onClose();
                }}
                style={{
                  textAlign: 'left',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid transparent',
                  background: 'transparent',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'var(--bg-subtle)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                }}
              >
                <span style={{ marginTop: '3px', flexShrink: 0 }}>{iconFor(r.kind)}</span>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '13.5px', color: 'var(--text-primary)' }}>
                    {r.title}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {r.kind} · {r.subtitle}
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
