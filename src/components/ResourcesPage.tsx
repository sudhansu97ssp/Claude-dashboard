import React, { useMemo, useState } from 'react';
import { Bookmark, ExternalLink, RotateCcw, Search } from 'lucide-react';
import { RESOURCES } from '../data/content';
import { isJfsTrack, matchesSuite } from '../utils/trackFilter';
import type { TrackId } from '../types/certification';

interface ResourcesPageProps {
  activeTrack: TrackId;
  bookmarkedIds: string[];
  onToggleBookmark: (id: string) => void;
  studyNotes: string;
  onChangeNotes: (notes: string) => void;
  onResetProgress: () => void;
}

export const ResourcesPage: React.FC<ResourcesPageProps> = ({
  activeTrack,
  bookmarkedIds,
  onToggleBookmark,
  studyNotes,
  onChangeNotes,
  onResetProgress,
}) => {
  const [category, setCategory] = useState<string>('ALL');
  const [query, setQuery] = useState('');
  const isJfs = isJfsTrack(activeTrack);

  const suiteResources = useMemo(
    () => RESOURCES.filter((r) => matchesSuite(r.trackId, activeTrack)),
    [activeTrack]
  );

  const categories = useMemo(
    () => ['ALL', ...Array.from(new Set(suiteResources.map((r) => r.category)))],
    [suiteResources]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return suiteResources.filter((r) => {
      const catMatch = category === 'ALL' || r.category === category;
      const qMatch =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.provider.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [suiteResources, category, query]);

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Official Docs, Blogs, Videos & Question Repos · {activeTrack}</div>
          <h1 className="page-title">Resources, YouTube Courses & Study Pad</h1>
          <p className="page-subtitle">
            {isJfs
              ? 'Direct links to Spring Boot 3 / Spring Security 6 / React / Java 21 docs, Vlad Mihalcea & Baeldung deep dives, YouTube channels, System Design & DSA repos, and your study scratchpad.'
              : 'Direct links to Anthropic docs, recent engineering blogs, curated YouTube courses, GitHub question sets, Pearson VUE logistics, and your personal study scratchpad.'}
          </p>
        </div>
      </div>

      <div className="grid-2" style={{ gridTemplateColumns: '1.45fr 1fr', alignItems: 'start' }}>
        <div>
          <div className="filter-bar">
            <div className="tab-group">
              {categories.map((cat) => (
                <button
                  key={cat}
                  className={`tab-pill ${category === cat ? 'active' : ''}`}
                  onClick={() => setCategory(cat)}
                >
                  {cat === 'ALL' ? 'All' : cat}
                </button>
              ))}
            </div>

            <div className="search-input-wrap" style={{ width: '220px' }}>
              <Search size={14} className="search-input-icon" />
              <input
                className="input input-with-icon"
                placeholder="Filter resources..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {filtered.map((res) => {
              const saved = bookmarkedIds.includes(res.id);
              return (
                <div key={res.id} className="card" style={{ padding: '16px 18px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', marginBottom: '6px' }}>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                      <span className={`badge ${res.isOfficial ? 'badge-success' : 'badge-neutral'}`}>
                        {res.isOfficial ? 'Official Docs / Primary' : 'Curated Community'}
                      </span>
                      <span className="badge badge-neutral">{res.category}</span>
                      <span className="badge badge-accent">{res.trackId}</span>
                    </div>
                    <button
                      className="btn-ghost"
                      style={{ padding: '4px', border: 'none' }}
                      onClick={() => onToggleBookmark(res.id)}
                      aria-label="Bookmark resource"
                    >
                      <Bookmark
                        size={15}
                        color={saved ? 'var(--accent)' : 'var(--text-muted)'}
                        fill={saved ? 'var(--accent)' : 'none'}
                      />
                    </button>
                  </div>

                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '18px', fontWeight: 500, marginBottom: '4px' }}>
                    {res.title}
                  </h3>
                  <p style={{ margin: '0 0 12px', fontSize: '13.5px', color: 'var(--text-secondary)' }}>
                    {res.description}
                  </p>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Provider: {res.provider}</span>
                    <a
                      href={res.url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-secondary btn-sm"
                      style={{ textDecoration: 'none' }}
                    >
                      Open Link <ExternalLink size={13} />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Personal Study Scratchpad & Storage Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Personal Study Scratchpad</h2>
                <p className="card-subtitle">Auto-saved locally in your browser</p>
              </div>
            </div>
            <textarea
              className="input font-mono"
              rows={12}
              value={studyNotes}
              onChange={(e) => onChangeNotes(e.target.value)}
              placeholder="Write domain notes, weak concepts, or CLI flags to memorize..."
              style={{ resize: 'vertical', lineHeight: 1.55, fontSize: '12.5px' }}
            />
          </div>

          <div className="card">
            <h3 className="card-title" style={{ fontSize: '17px', marginBottom: '6px' }}>
              Workspace Progress Data
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '0 0 12px' }}>
              All completed lessons, mock exam scores, scenario checkpoints, and notes persist in browser storage.
            </p>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => {
                if (window.confirm('Reset all completed lessons, mock scores, and notes?')) {
                  onResetProgress();
                }
              }}
            >
              <RotateCcw size={14} /> Reset Saved Progress
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
