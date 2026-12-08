import React, { useMemo, useState } from 'react';
import { ArrowLeft, Bookmark, Clock, FileText } from 'lucide-react';
import { BLOGS } from '../data/content';
import { isJfsTrack, matchesSuite } from '../utils/trackFilter';
import type { BlogArticle, TrackId } from '../types/certification';

interface BlogsPageProps {
  activeTrack: TrackId;
  bookmarkedIds: string[];
  onToggleBookmark: (id: string) => void;
}

export const BlogsPage: React.FC<BlogsPageProps> = ({
  activeTrack,
  bookmarkedIds,
  onToggleBookmark,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [activeArticle, setActiveArticle] = useState<BlogArticle | null>(null);
  const isJfs = isJfsTrack(activeTrack);

  const suiteBlogs = useMemo(
    () => BLOGS.filter((b) => matchesSuite(b.trackId, activeTrack)),
    [activeTrack]
  );

  const categories = useMemo(
    () => ['ALL', ...Array.from(new Set(suiteBlogs.map((b) => b.category)))],
    [suiteBlogs]
  );

  const filteredBlogs = useMemo(() => {
    return suiteBlogs.filter((b) => {
      const catOk = selectedCategory === 'ALL' || b.category === selectedCategory;
      return catOk;
    });
  }, [suiteBlogs, selectedCategory]);

  if (activeArticle) {
    const isBookmarked = bookmarkedIds.includes(activeArticle.id);
    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <button className="btn btn-secondary btn-sm" onClick={() => setActiveArticle(null)}>
            <ArrowLeft size={15} /> Back to All Essays
          </button>
          <button
            className={`btn btn-sm ${isBookmarked ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => onToggleBookmark(activeArticle.id)}
          >
            <Bookmark size={14} /> {isBookmarked ? 'Bookmarked' : 'Bookmark Essay'}
          </button>
        </div>

        <article className="card" style={{ maxWidth: '820px', padding: '32px' }}>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap' }}>
            <span className="badge badge-accent">{activeArticle.trackId}</span>
            <span className="badge badge-neutral">{activeArticle.category}</span>
            <span style={{ fontSize: '12.5px', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <Clock size={12} /> {activeArticle.readTimeMinutes} min read
            </span>
          </div>

          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '32px', fontWeight: 500, lineHeight: 1.2, marginBottom: '10px' }}>
            {activeArticle.title}
          </h1>
          <p style={{ fontSize: '16px', color: 'var(--text-secondary)', margin: '0 0 22px' }}>
            {activeArticle.subtitle}
          </p>

          <div className="callout" style={{ marginBottom: '24px' }}>
            <div style={{ fontWeight: 600, marginBottom: '6px' }}>Key Architectural Takeaways</div>
            <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13.5px' }}>
              {activeArticle.keyPoints.map((kp) => (
                <li key={kp} style={{ marginBottom: '4px' }}>
                  {kp}
                </li>
              ))}
            </ul>
          </div>

          {activeArticle.sections.map((sec) => (
            <section key={sec.heading} style={{ marginBottom: '22px' }}>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '22px', fontWeight: 500, marginBottom: '10px' }}>
                {sec.heading}
              </h2>
              {sec.paragraphs.map((p, idx) => (
                <p key={idx} style={{ fontSize: '15px', lineHeight: 1.7, color: 'var(--text-primary)', margin: '0 0 12px' }}>
                  {p}
                </p>
              ))}
              {sec.code && (
                <pre className="code-block">
                  <code>{sec.code}</code>
                </pre>
              )}
            </section>
          ))}
        </article>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Editorial Deep Dives · {activeTrack}</div>
          <h1 className="page-title">Architecture Blogs & Essays</h1>
          <p className="page-subtitle">
            {isJfs
              ? 'High-signal essays unpacking Deloitte 5-YOE interview loops, Spring AOP/JPA internals, React concurrency, Kafka Outbox, and STAR delivery.'
              : 'Concise, authoritative essays explaining the mental models behind production Claude deployments and exam scenario design.'}
          </p>
        </div>
      </div>

      <div className="filter-bar">
        <div className="tab-group">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`tab-pill ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat === 'ALL' ? `All Essays (${suiteBlogs.length})` : cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid-2">
        {filteredBlogs.map((blog) => {
          const isSaved = bookmarkedIds.includes(blog.id);
          return (
            <article
              key={blog.id}
              className="card card-interactive"
              style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <span className="badge badge-accent">{blog.trackId}</span>
                    <span className="badge badge-neutral">{blog.category}</span>
                  </div>
                  <button
                    className="btn-ghost"
                    style={{ padding: '4px', border: 'none', borderRadius: '4px' }}
                    onClick={() => onToggleBookmark(blog.id)}
                    aria-label="Toggle bookmark"
                  >
                    <Bookmark
                      size={16}
                      color={isSaved ? 'var(--accent)' : 'var(--text-muted)'}
                      fill={isSaved ? 'var(--accent)' : 'none'}
                    />
                  </button>
                </div>

                <h2 className="card-title" style={{ fontSize: '20px', marginBottom: '8px' }}>
                  {blog.title}
                </h2>
                <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', margin: '0 0 14px' }}>
                  {blog.subtitle}
                </p>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: '12px',
                  borderTop: '1px solid var(--border-subtle)',
                }}
              >
                <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <Clock size={12} /> {blog.readTimeMinutes} min · {blog.publishedLabel}
                </span>
                <button className="btn btn-secondary btn-sm" onClick={() => setActiveArticle(blog)}>
                  <FileText size={14} /> Read Essay
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
