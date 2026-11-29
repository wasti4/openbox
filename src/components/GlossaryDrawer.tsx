import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Search, X, ArrowUpRight } from 'lucide-react';
import { ActId, AudienceTier, ChapterId, GlossaryEntry } from '../types/curriculum';
import { LocaleBundle } from '../types/locale';
import { ACTS } from '../data/courseGraph';

interface GlossaryDrawerProps {
  open: boolean;
  onClose: () => void;
  entries: GlossaryEntry[];
  nav: LocaleBundle['nav'];
  tier: AudienceTier;
  initialFocusId?: string | null;
  onJumpChapter: (chapterId: ChapterId) => void;
}

export const GlossaryDrawer: React.FC<GlossaryDrawerProps> = ({
  open,
  onClose,
  entries,
  nav,
  tier,
  initialFocusId,
  onJumpChapter,
}) => {
  const [query, setQuery] = useState('');
  const [actFilter, setActFilter] = useState<ActId | 'all'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((e) => {
      if (actFilter !== 'all' && e.group !== actFilter) return false;
      if (!q) return true;
      return (
        e.term.toLowerCase().includes(q) ||
        e.simple.toLowerCase().includes(q) ||
        e.technical.toLowerCase().includes(q) ||
        e.microExample.toLowerCase().includes(q)
      );
    });
  }, [entries, query, actFilter]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 80,
              background: 'rgba(0,0,0,0.68)',
              backdropFilter: 'blur(6px)',
            }}
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: 'fixed',
              top: 0,
              right: 0,
              bottom: 0,
              width: 'min(540px, 100vw)',
              zIndex: 81,
              background: '#080808',
              color: '#f5f5f5',
              borderLeft: '1px solid rgba(255,255,255,0.16)',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Header */}
            <div
              style={{
                padding: '20px 24px',
                borderBottom: '1px solid rgba(255,255,255,0.12)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <BookOpen size={17} />
                <span className="display-md" style={{ fontSize: '1.15rem' }}>
                  {nav.glossary} ({entries.length})
                </span>
              </div>
              <button
                onClick={onClose}
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.16)',
                  color: '#fff',
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Search & Act Filters */}
            <div style={{ padding: '14px 24px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '9px 14px',
                  borderRadius: 10,
                  background: '#121212',
                  border: '1px solid rgba(255,255,255,0.16)',
                  marginBottom: 10,
                }}
              >
                <Search size={14} style={{ opacity: 0.55 }} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={nav.glossarySearchPlaceholder}
                  style={{
                    flex: 1,
                    background: 'none',
                    border: 'none',
                    color: '#fff',
                    fontSize: '0.88rem',
                    outline: 'none',
                  }}
                />
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                <button
                  onClick={() => setActFilter('all')}
                  className="mono"
                  style={{
                    padding: '5px 10px',
                    borderRadius: 99,
                    border: `1px solid ${actFilter === 'all' ? '#fff' : 'rgba(255,255,255,0.16)'}`,
                    background: actFilter === 'all' ? '#fff' : 'transparent',
                    color: actFilter === 'all' ? '#050505' : '#aaa',
                    fontSize: '0.68rem',
                    cursor: 'pointer',
                  }}
                >
                  {nav.glossaryAll}
                </button>
                {ACTS.map((act) => (
                  <button
                    key={act.id}
                    onClick={() => setActFilter(act.id)}
                    className="mono"
                    style={{
                      padding: '5px 10px',
                      borderRadius: 99,
                      border: `1px solid ${actFilter === act.id ? '#fff' : 'rgba(255,255,255,0.16)'}`,
                      background: actFilter === act.id ? '#fff' : 'transparent',
                      color: actFilter === act.id ? '#050505' : '#aaa',
                      fontSize: '0.68rem',
                      cursor: 'pointer',
                    }}
                  >
                    {act.roman}
                  </button>
                ))}
              </div>
            </div>

            {/* Terms List */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '16px 24px 32px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              {filtered.map((entry) => {
                const highlighted = initialFocusId === entry.id;
                return (
                  <div
                    key={entry.id}
                    style={{
                      padding: '16px 18px',
                      borderRadius: 14,
                      border: `1px solid ${highlighted ? '#ffffff' : 'rgba(255,255,255,0.12)'}`,
                      background: highlighted ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.03)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
                      <strong style={{ fontSize: '0.98rem', color: '#ffffff' }}>{entry.term}</strong>
                      <button
                        onClick={() => {
                          onClose();
                          onJumpChapter(entry.chapterId);
                        }}
                        className="mono"
                        style={{
                          background: 'rgba(255,255,255,0.07)',
                          border: '1px solid rgba(255,255,255,0.16)',
                          color: '#d4d4d4',
                          borderRadius: 99,
                          padding: '3px 9px',
                          fontSize: '0.66rem',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 3,
                        }}
                      >
                        {entry.chapterId.toUpperCase()}
                        <ArrowUpRight size={11} />
                      </button>
                    </div>

                    <div style={{ fontSize: '0.86rem', color: tier === 'beginner' ? '#f0f0f0' : '#bdbdbd', lineHeight: 1.55, marginBottom: 8 }}>
                      <span className="mono" style={{ fontSize: '0.64rem', color: '#888', display: 'block', marginBottom: 2 }}>
                        {nav.glossarySimple}
                      </span>
                      {entry.simple}
                    </div>

                    <div style={{ fontSize: '0.82rem', color: tier === 'advanced' ? '#f5f5f5' : '#9c9c9c', lineHeight: 1.55, marginBottom: 10 }}>
                      <span className="mono" style={{ fontSize: '0.64rem', color: '#888', display: 'block', marginBottom: 2 }}>
                        {nav.glossaryTech}
                      </span>
                      {entry.technical}
                    </div>

                    <div
                      className="mono"
                      style={{
                        fontSize: '0.74rem',
                        color: '#dcdcdc',
                        background: '#050505',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: 8,
                        padding: '8px 11px',
                        lineHeight: 1.5,
                      }}
                    >
                      <span style={{ opacity: 0.55 }}>{nav.glossaryExample}: </span>
                      {entry.microExample}
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
