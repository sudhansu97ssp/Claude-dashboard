import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Lightbulb,
  RotateCcw,
  Shuffle,
} from 'lucide-react';
import { FLASHCARDS } from '../data/flashcards';
import { matchesSuite, matchesTrack } from '../utils/trackFilter';
import type { TrackId } from '../types/certification';

interface FlashcardsPageProps {
  activeTrack: TrackId;
  masteredIds: string[];
  flashcardBoxes: Record<string, { box: number; nextReviewAt: number }>;
  onSetMastered: (cardId: string, mastered: boolean) => void;
}

export const FlashcardsPage: React.FC<FlashcardsPageProps> = ({
  activeTrack,
  masteredIds,
  flashcardBoxes,
  onSetMastered,
}) => {
  const [filterMode, setFilterMode] = useState<'DUE' | 'TRACK' | 'REVIEW' | 'ALL'>('TRACK');
  const [domainFilter, setDomainFilter] = useState<string>('ALL');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [shuffledOrder, setShuffledOrder] = useState<string[] | null>(null);
  const [nowMs] = useState(() => Date.now());

  const trackCards = useMemo(
    () => FLASHCARDS.filter((c) => matchesTrack(c.trackId, activeTrack)),
    [activeTrack]
  );

  const dueCount = useMemo(
    () =>
      trackCards.filter((c) => {
        const entry = flashcardBoxes[c.id];
        return !entry || entry.nextReviewAt <= nowMs;
      }).length,
    [trackCards, flashcardBoxes, nowMs]
  );

  const deck = useMemo(() => {
    let cards = FLASHCARDS.filter((c) => {
      if (filterMode === 'TRACK') return matchesTrack(c.trackId, activeTrack);
      if (filterMode === 'DUE') {
        const inTrack = matchesTrack(c.trackId, activeTrack);
        const entry = flashcardBoxes[c.id];
        return inTrack && (!entry || entry.nextReviewAt <= nowMs);
      }
      if (filterMode === 'REVIEW') {
        return matchesTrack(c.trackId, activeTrack) && !masteredIds.includes(c.id);
      }
      return matchesSuite(c.trackId, activeTrack);
    });

    if (domainFilter !== 'ALL') {
      cards = cards.filter((c) => c.domainCode === domainFilter);
    }

    if (shuffledOrder) {
      const orderMap = new Map(shuffledOrder.map((id, idx) => [id, idx]));
      cards = [...cards].sort((a, b) => (orderMap.get(a.id) ?? 999) - (orderMap.get(b.id) ?? 999));
    }
    return cards;
  }, [activeTrack, filterMode, domainFilter, masteredIds, flashcardBoxes, nowMs, shuffledOrder]);

  const safeIndex = deck.length > 0 ? Math.min(index, deck.length - 1) : 0;
  const activeCard = deck[safeIndex];

  const domainCodes = useMemo(() => {
    return ['ALL', ...Array.from(new Set(trackCards.map((c) => c.domainCode))).sort()];
  }, [trackCards]);

  const masteredInTrack = trackCards.filter((c) => masteredIds.includes(c.id)).length;

  const step = (delta: number) => {
    if (deck.length === 0) return;
    setFlipped(false);
    setIndex((safeIndex + delta + deck.length) % deck.length);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleShuffle = () => {
    const ids = deck.map((c) => c.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    setShuffledOrder(ids);
    setIndex(0);
    setFlipped(false);
  };

  const boxInfo = activeCard ? flashcardBoxes[activeCard.id] : undefined;
  const intervalLabel = (box?: number) => {
    if (!box || box <= 1) return 'Box 1 · Due Today';
    if (box === 2) return 'Box 2 · 1d Interval';
    if (box === 3) return 'Box 3 · 3d Interval';
    return 'Box 4 · 7d Mastered';
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Spaced Repetition Active Recall · {activeTrack}</div>
          <h1 className="page-title">Concept Flashcards ({FLASHCARDS.length} Cards)</h1>
          <p className="page-subtitle">
            Leitner spaced-repetition deck covering CLI flags, `stop_reason`, HTTP errors, MCP primitives, deployment surfaces, and governance rules.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <span className="badge badge-warning">{dueCount} Due Now</span>
          <span className="badge badge-success">
            {masteredInTrack} / {trackCards.length} Mastered
          </span>
          <button className="btn btn-secondary btn-sm" onClick={handleShuffle}>
            <Shuffle size={14} /> Shuffle
          </button>
        </div>
      </div>

      <div className="filter-bar">
        <div className="tab-group">
          <button
            className={`tab-pill ${filterMode === 'TRACK' ? 'active' : ''}`}
            onClick={() => {
              setFilterMode('TRACK');
              setIndex(0);
              setFlipped(false);
            }}
          >
            {activeTrack} Deck ({trackCards.length})
          </button>
          <button
            className={`tab-pill ${filterMode === 'DUE' ? 'active' : ''}`}
            onClick={() => {
              setFilterMode('DUE');
              setIndex(0);
              setFlipped(false);
            }}
          >
            Due Now ({dueCount})
          </button>
          <button
            className={`tab-pill ${filterMode === 'REVIEW' ? 'active' : ''}`}
            onClick={() => {
              setFilterMode('REVIEW');
              setIndex(0);
              setFlipped(false);
            }}
          >
            Unmastered ({trackCards.length - masteredInTrack})
          </button>
          <button
            className={`tab-pill ${filterMode === 'ALL' ? 'active' : ''}`}
            onClick={() => {
              setFilterMode('ALL');
              setIndex(0);
              setFlipped(false);
            }}
          >
            All ({FLASHCARDS.length})
          </button>
        </div>

        <div className="tab-group">
          {domainCodes.map((dc) => (
            <button
              key={dc}
              className={`tab-pill ${domainFilter === dc ? 'active' : ''}`}
              onClick={() => {
                setDomainFilter(dc);
                setIndex(0);
                setFlipped(false);
              }}
            >
              {dc === 'ALL' ? 'All Domains' : dc}
            </button>
          ))}
        </div>
      </div>

      {!activeCard ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px 24px' }}>
          <CheckCircle2 size={28} color="var(--success)" style={{ marginBottom: '10px' }} />
          <h2 className="card-title" style={{ marginBottom: '6px' }}>
            All Cards Clear in This Queue
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '16px' }}>
            Switch back to the full {activeTrack} deck or Combined view to review anytime.
          </p>
          <button className="btn btn-primary btn-sm" onClick={() => setFilterMode('TRACK')}>
            Show Full {activeTrack} Deck
          </button>
        </div>
      ) : (
        <div style={{ maxWidth: '760px', margin: '0 auto' }}>
          <div
            className="card card-interactive"
            onClick={() => setFlipped((f) => !f)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                setFlipped((f) => !f);
              }
            }}
            style={{
              minHeight: '320px',
              padding: '28px 32px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              cursor: 'pointer',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                <span className="badge badge-accent">{activeCard.trackId}</span>
                <span className="badge badge-neutral">
                  {activeCard.domainCode} · {activeCard.category}
                </span>
                <span className="badge badge-neutral">{intervalLabel(boxInfo?.box)}</span>
              </div>
              <span className="font-mono" style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                Card {safeIndex + 1} of {deck.length}
              </span>
            </div>

            <div style={{ padding: '24px 0' }}>
              {!flipped ? (
                <>
                  <div style={{ fontSize: '11.5px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--text-muted)', marginBottom: '10px' }}>
                    Question Prompt (Click or Space to flip)
                  </div>
                  <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '23px', fontWeight: 500, lineHeight: 1.35 }}>
                    {activeCard.front}
                  </h2>
                </>
              ) : (
                <>
                  <div style={{ fontSize: '11.5px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--success)', marginBottom: '10px' }}>
                    Architectural Answer
                  </div>
                  <p style={{ fontSize: '15.5px', lineHeight: 1.65, color: 'var(--text-primary)', margin: '0 0 16px' }}>
                    {activeCard.back}
                  </p>
                  <div className="callout warning" style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', fontSize: '13px' }}>
                    <Lightbulb size={15} style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>
                      <strong>Exam Trap / Signal:</strong> {activeCard.examHint}
                    </span>
                  </div>
                </>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', color: 'var(--text-muted)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <Eye size={13} /> Space: Flip · ← / →: Prev / Next
              </span>
              {masteredIds.includes(activeCard.id) && (
                <span className="badge badge-success">Mastered</span>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="btn btn-secondary btn-sm" onClick={() => step(-1)}>
                <ChevronLeft size={15} /> Prev
              </button>
              <button className="btn btn-secondary btn-sm" onClick={() => step(1)}>
                Next <ChevronRight size={15} />
              </button>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  onSetMastered(activeCard.id, false);
                  step(1);
                }}
              >
                <RotateCcw size={14} /> Reset to Box 1
              </button>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => {
                  onSetMastered(activeCard.id, true);
                  step(1);
                }}
              >
                <CheckCircle2 size={14} /> Promote Interval
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
