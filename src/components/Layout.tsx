import React, { useState } from 'react';
import {
  BookOpen,
  Calendar,
  Code2,
  Compass,
  FileText,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Library,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { TRACKS } from '../data/tracks';
import { getSuiteForTrack, isJfsTrack, SUITE_TRACKS } from '../utils/trackFilter';
import type { NavSection, TrackId } from '../types/certification';

interface LayoutProps {
  activeTrack: TrackId;
  onSelectTrack: (track: TrackId) => void;
  activeNav: NavSection;
  onSelectNav: (nav: NavSection) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  completedLessonsCount: number;
  totalLessonsCount: number;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: NavSection; label: string; icon: React.ComponentType<{ size?: number }>; group: 'learn' | 'reference' }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, group: 'learn' },
  { id: 'syllabus', label: 'Syllabus & Guides', icon: BookOpen, group: 'learn' },
  { id: 'mock-tests', label: 'Mock Tests & Drills', icon: GraduationCap, group: 'learn' },
  { id: 'exercises', label: 'Build Exercises & Labs', icon: Code2, group: 'learn' },
  { id: 'scenarios', label: 'Scenarios & Cases', icon: Layers, group: 'learn' },
  { id: 'flashcards', label: 'Flashcards', icon: Sparkles, group: 'learn' },
  { id: 'planner', label: 'Study Planner & Compare', icon: Calendar, group: 'reference' },
  { id: 'guidelines', label: 'Guidelines & Cheat Sheets', icon: ShieldCheck, group: 'reference' },
  { id: 'blogs', label: 'Editorial Blogs', icon: FileText, group: 'reference' },
  { id: 'resources', label: 'Resources, Videos & Repos', icon: Library, group: 'reference' },
];

export const Layout: React.FC<LayoutProps> = ({
  activeTrack,
  onSelectTrack,
  activeNav,
  onSelectNav,
  theme,
  onToggleTheme,
  onOpenSearch,
  completedLessonsCount,
  totalLessonsCount,
  children,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const track = TRACKS[activeTrack];
  const activeSuite = getSuiteForTrack(activeTrack);
  const isJfs = isJfsTrack(activeTrack);
  const suiteTracks = SUITE_TRACKS[activeSuite];
  const progressPct = totalLessonsCount > 0 ? Math.round((completedLessonsCount / totalLessonsCount) * 100) : 0;

  const trackShortSubtitle = (tId: TrackId): string => {
    if (tId === 'CCAR-F') return 'Foundations';
    if (tId === 'CCAR-P') return 'Professional';
    if (tId === 'JFS-CORE') return 'Java+React Core';
    return 'System Design';
  };

  const handleNavClick = (id: NavSection) => {
    onSelectNav(id);
    setSidebarOpen(false);
  };

  return (
    <div className="app-shell">
      <aside className={`app-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-mark" aria-hidden="true">
            {isJfs ? 'J' : 'C'}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="brand-title">{isJfs ? 'Java Full Stack' : 'Claude Architect'}</div>
            <div className="brand-subtitle">
              {isJfs ? 'Deloitte 5-YOE Prep Studio' : 'Certification Prep Studio'}
            </div>
          </div>
          <button
            className="mobile-menu-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: '10px 12px 2px' }}>
          <div className="sidebar-section-label" style={{ padding: '0 6px 6px' }}>
            Prep Track Suite
          </div>
          <div className="track-switcher" style={{ width: '100%' }} role="tablist" aria-label="Prep Suite">
            <button
              role="tab"
              aria-selected={activeSuite === 'CLAUDE'}
              className={`track-pill ${activeSuite === 'CLAUDE' ? 'active' : ''}`}
              style={{ flex: 1, justifyContent: 'center', fontSize: '12px', padding: '5px 8px' }}
              onClick={() => {
                if (activeSuite !== 'CLAUDE') onSelectTrack('CCAR-F');
              }}
            >
              Claude Certs
            </button>
            <button
              role="tab"
              aria-selected={activeSuite === 'JFS'}
              className={`track-pill ${activeSuite === 'JFS' ? 'active' : ''}`}
              style={{ flex: 1, justifyContent: 'center', fontSize: '12px', padding: '5px 8px' }}
              onClick={() => {
                if (activeSuite !== 'JFS') onSelectTrack('JFS-CORE');
              }}
            >
              Java + React
            </button>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Primary navigation">
          <div className="sidebar-section-label">Preparation</div>
          {NAV_ITEMS.filter((n) => n.group === 'learn').map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-item ${activeNav === item.id ? 'active' : ''}`}
                onClick={() => handleNavClick(item.id)}
              >
                <span className="nav-item-left">
                  <Icon size={16} />
                  <span>{item.label}</span>
                </span>
                {item.id === 'syllabus' && (
                  <span className="nav-badge">
                    {completedLessonsCount}/{totalLessonsCount}
                  </span>
                )}
              </button>
            );
          })}

          <div className="sidebar-section-label">Planning & Library</div>
          {NAV_ITEMS.filter((n) => n.group === 'reference').map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-item ${activeNav === item.id ? 'active' : ''}`}
                onClick={() => handleNavClick(item.id)}
              >
                <span className="nav-item-left">
                  <Icon size={16} />
                  <span>{item.label}</span>
                </span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '12px',
              marginBottom: '6px',
            }}
          >
            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{track.examCode} Readiness</span>
            <span className="font-mono" style={{ color: 'var(--accent)', fontWeight: 600 }}>
              {progressPct}%
            </span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '8px', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Compass size={12} />
            <span>{isJfs ? 'Deloitte Tech Bar' : 'Passing Target'}: {track.passingScore} / {track.maxScore}</span>
          </div>
        </div>
      </aside>

      <div className="app-workspace">
        <header className="app-header">
          <div className="header-left">
            <button
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={18} />
            </button>
            <div className="track-switcher" role="tablist" aria-label="Certification or Interview Track">
              {suiteTracks.map((tId) => (
                <button
                  key={tId}
                  role="tab"
                  aria-selected={activeTrack === tId}
                  className={`track-pill ${activeTrack === tId ? 'active' : ''}`}
                  onClick={() => onSelectTrack(tId)}
                >
                  <span className="track-code">{tId}</span>
                  <span>{trackShortSubtitle(tId)}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="header-right">
            <button
              className="btn btn-secondary btn-sm"
              onClick={onOpenSearch}
              title="Search across all lessons, questions, flashcards, and resources (Ctrl+K)"
            >
              <Search size={14} />
              <span>Search</span>
              <span className="font-mono" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                Ctrl+K
              </span>
            </button>
            <span className="badge badge-neutral" style={{ display: 'inline-flex' }}>
              {track.questionCount} Qs · {track.durationMinutes}m
            </span>
            <button
              className="btn-icon"
              onClick={onToggleTheme}
              title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              aria-label="Toggle color theme"
            >
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>
          </div>
        </header>

        <main className="app-main">{children}</main>
      </div>
    </div>
  );
};
