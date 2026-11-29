import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring, AnimatePresence } from 'framer-motion';
import { Menu, X, Check, RotateCcw, Globe, Download, Upload, MonitorDown, BookOpen } from 'lucide-react';
import { LANGUAGES } from '../i18n/meta';
import { ACTS, CHAPTER_IDS } from '../data/courseGraph';
import { AudienceTier, ChapterId, LanguageCode } from '../types/curriculum';
import { LocaleBundle } from '../types/locale';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface NavbarHudProps {
  lang: LanguageCode;
  onChangeLang: (lang: LanguageCode) => void;
  tier: AudienceTier;
  onChangeTier: (tier: AudienceTier) => void;
  t: LocaleBundle;
  activeChapter: ChapterId;
  solvedIds: ChapterId[];
  priorityChapters?: ChapterId[];
  knownChapters?: ChapterId[];
  onReplayIntro: () => void;
  onOpenGlossary: () => void;
  onExportProgress: () => void;
  onImportProgress: (jsonText: string) => boolean;
}

const TIERS: AudienceTier[] = ['beginner', 'practitioner', 'advanced'];

export const NavbarHud: React.FC<NavbarHudProps> = ({
  lang,
  onChangeLang,
  tier,
  onChangeTier,
  t,
  activeChapter,
  solvedIds,
  priorityChapters = [],
  knownChapters = [],
  onReplayIntro,
  onOpenGlossary,
  onExportProgress,
  onImportProgress,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [importedFlash, setImportedFlash] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallPwa = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    const choice = await installEvent.userChoice;
    if (choice.outcome === 'accepted') setInstallEvent(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && onImportProgress(reader.result)) {
        setImportedFlash(true);
        window.setTimeout(() => setImportedFlash(false), 2000);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const scrollTo = (id: ChapterId) => {
    setDrawerOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 60,
          background: 'rgba(8, 8, 8, 0.86)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          color: '#f5f5f5',
        }}
      >
        <div
          className="container"
          style={{
            height: 62,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          {/* Left: Brand + Replay + Install */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              style={{
                background: 'none',
                border: 'none',
                color: '#ffffff',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                fontFamily: 'var(--font-mono)',
                fontSize: '0.8rem',
                fontWeight: 600,
                letterSpacing: '0.22em',
              }}
            >
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#ffffff' }} />
              {t.meta.brand}
            </button>

            <button
              onClick={onReplayIntro}
              className="mono hide-tablet"
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.14)',
                color: '#cfcfcf',
                borderRadius: 9999,
                padding: '4px 10px',
                fontSize: '0.66rem',
                letterSpacing: '0.08em',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <RotateCcw size={11} />
              <span>{t.nav.replayIntro}</span>
            </button>

            {installEvent && (
              <button
                onClick={handleInstallPwa}
                className="mono hide-mobile"
                style={{
                  background: '#ffffff',
                  border: '1px solid #ffffff',
                  color: '#050505',
                  borderRadius: 9999,
                  padding: '4px 10px',
                  fontSize: '0.66rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                <MonitorDown size={11} />
                <span>{t.nav.installApp}</span>
              </button>
            )}
          </div>

          {/* Center/Right: Tier Switcher + Lang + Glossary + Chapters */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {/* 3-Tier Live Depth Pill */}
            <div
              className="hide-mobile"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 2,
                padding: 3,
                borderRadius: 9999,
                border: '1px solid rgba(255,255,255,0.16)',
                background: 'rgba(255,255,255,0.03)',
              }}
            >
              {TIERS.map((k) => {
                const active = tier === k;
                return (
                  <button
                    key={k}
                    onClick={() => onChangeTier(k)}
                    className="mono"
                    title={t.tiers[k].tagline}
                    style={{
                      padding: '4px 9px',
                      borderRadius: 9999,
                      border: 'none',
                      background: active ? '#ffffff' : 'transparent',
                      color: active ? '#050505' : '#9c9c9c',
                      fontSize: '0.66rem',
                      fontWeight: active ? 700 : 400,
                      cursor: 'pointer',
                      transition: 'all 0.18s ease',
                    }}
                  >
                    {t.tiers[k].short}
                  </button>
                );
              })}
            </div>

            {/* 5-Language Compact Switcher */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 2,
                padding: 3,
                borderRadius: 9999,
                border: '1px solid rgba(255,255,255,0.14)',
                background: 'rgba(255,255,255,0.03)',
              }}
            >
              <Globe size={11} className="hide-mobile" style={{ marginLeft: 6, marginRight: 2, opacity: 0.5 }} />
              {LANGUAGES.map((l) => {
                const active = lang === l.code;
                return (
                  <button
                    key={l.code}
                    onClick={() => onChangeLang(l.code)}
                    className="mono"
                    style={{
                      padding: '4px 7px',
                      borderRadius: 9999,
                      border: 'none',
                      background: active ? '#ffffff' : 'transparent',
                      color: active ? '#050505' : '#9c9c9c',
                      fontSize: '0.66rem',
                      fontWeight: active ? 700 : 400,
                      cursor: 'pointer',
                    }}
                  >
                    {l.shortLabel}
                  </button>
                );
              })}
            </div>

            {/* Glossary Trigger */}
            <button
              onClick={onOpenGlossary}
              className="mono"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '7px 11px',
                borderRadius: 9999,
                border: '1px solid rgba(255,255,255,0.18)',
                background: 'rgba(255,255,255,0.04)',
                color: '#f0f0f0',
                fontSize: '0.72rem',
                cursor: 'pointer',
              }}
              title={t.nav.glossary}
            >
              <BookOpen size={13} />
              <span className="hide-tablet">{t.nav.glossary}</span>
            </button>

            {/* 12-Chapter Drawer Button */}
            <button
              onClick={() => setDrawerOpen((o) => !o)}
              className="mono"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                padding: '7px 13px',
                borderRadius: 9999,
                border: '1px solid rgba(255,255,255,0.22)',
                background: drawerOpen ? '#ffffff' : 'rgba(255,255,255,0.06)',
                color: drawerOpen ? '#050505' : '#ffffff',
                fontSize: '0.74rem',
                cursor: 'pointer',
              }}
            >
              {drawerOpen ? <X size={14} /> : <Menu size={14} />}
              <span>
                {solvedIds.length}/{CHAPTER_IDS.length}
              </span>
            </button>
          </div>
        </div>

        <motion.div style={{ scaleX, transformOrigin: '0%', height: 2, background: '#ffffff' }} />
      </header>

      {/* 4-Act Grouped 12-Chapter Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: 'fixed',
              top: 70,
              right: 'clamp(12px, 3vw, 36px)',
              zIndex: 59,
              width: 'min(380px, calc(100vw - 24px))',
              maxHeight: 'calc(100vh - 90px)',
              overflowY: 'auto',
              background: 'rgba(10, 10, 10, 0.96)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255,255,255,0.18)',
              borderRadius: 16,
              padding: 14,
              boxShadow: '0 24px 60px rgba(0,0,0,0.68)',
            }}
          >
            {/* Mobile Tier Selector inside Drawer */}
            <div style={{ display: 'flex', gap: 4, marginBottom: 12 }}>
              {TIERS.map((k) => {
                const active = tier === k;
                return (
                  <button
                    key={k}
                    onClick={() => onChangeTier(k)}
                    className="mono"
                    style={{
                      flex: 1,
                      padding: '6px 6px',
                      borderRadius: 8,
                      border: `1px solid ${active ? '#fff' : 'rgba(255,255,255,0.14)'}`,
                      background: active ? '#fff' : 'transparent',
                      color: active ? '#050505' : '#bbb',
                      fontSize: '0.68rem',
                      fontWeight: active ? 700 : 400,
                      cursor: 'pointer',
                    }}
                  >
                    {t.tiers[k].name}
                  </button>
                );
              })}
            </div>

            {ACTS.map((act) => (
              <div key={act.id} style={{ marginBottom: 10 }}>
                <div
                  className="mono"
                  style={{
                    fontSize: '0.64rem',
                    letterSpacing: '0.16em',
                    color: '#7a7a7a',
                    padding: '6px 10px 4px',
                    textTransform: 'uppercase',
                  }}
                >
                  {act.roman} · {t.nav.actNames[act.id].title}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {act.chapters.map((cid) => {
                    const isSolved = solvedIds.includes(cid);
                    const isCurrent = activeChapter === cid;
                    const isPriority = priorityChapters.includes(cid);
                    const isKnown = knownChapters.includes(cid);
                    return (
                      <button
                        key={cid}
                        onClick={() => scrollTo(cid)}
                        style={{
                          textAlign: 'left',
                          padding: '9px 12px',
                          borderRadius: 9,
                          border: `1px solid ${isCurrent ? 'rgba(255,255,255,0.35)' : isPriority ? 'rgba(255,255,255,0.16)' : 'transparent'}`,
                          background: isCurrent ? 'rgba(255,255,255,0.1)' : 'transparent',
                          color: isKnown && !isCurrent ? '#8f8f8f' : '#f2f2f2',
                          fontSize: '0.82rem',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 10,
                        }}
                      >
                        <span style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {t.nav.chapterShortTitles[cid]}
                          </span>
                          {isPriority && !isSolved && (
                            <span className="mono" style={{ fontSize: '0.58rem', padding: '1px 5px', borderRadius: 4, background: '#ffffff', color: '#050505', fontWeight: 700, flexShrink: 0 }}>
                              ★
                            </span>
                          )}
                        </span>
                        {isSolved && (
                          <span
                            style={{
                              width: 17,
                              height: 17,
                              borderRadius: '50%',
                              background: '#ffffff',
                              color: '#050505',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            <Check size={10} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Progress Backup Controls */}
            <div style={{ marginTop: 8, paddingTop: 10, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
              <div className="mono" style={{ fontSize: '0.64rem', color: '#888', marginBottom: 8, padding: '0 4px' }}>
                {importedFlash ? t.nav.importedOk : t.nav.backupTitle}
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  onClick={onExportProgress}
                  className="mono"
                  style={{
                    flex: 1,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    padding: '7px 10px',
                    borderRadius: 8,
                    border: '1px solid rgba(255,255,255,0.16)',
                    background: 'rgba(255,255,255,0.04)',
                    color: '#e5e5e5',
                    fontSize: '0.7rem',
                    cursor: 'pointer',
                  }}
                >
                  <Download size={12} />
                  {t.nav.exportBtn}
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="mono"
                  style={{
                    flex: 1,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    padding: '7px 10px',
                    borderRadius: 8,
                    border: '1px solid rgba(255,255,255,0.16)',
                    background: 'rgba(255,255,255,0.04)',
                    color: '#e5e5e5',
                    fontSize: '0.7rem',
                    cursor: 'pointer',
                  }}
                >
                  <Upload size={12} />
                  {t.nav.importBtn}
                </button>
                <input ref={fileInputRef} type="file" accept="application/json,.json" onChange={handleFileChange} style={{ display: 'none' }} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop Right-Edge 5-Act Scrollytelling Rail */}
      <aside
        className="chapter-rail"
        style={{
          position: 'fixed',
          right: 16,
          top: '50%',
          transform: 'translateY(-50%)',
          zIndex: 40,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          mixBlendMode: 'difference',
        }}
      >
        {ACTS.map((act) => (
          <div key={act.id} style={{ display: 'flex', flexDirection: 'column', gap: 5, alignItems: 'flex-end' }}>
            {act.chapters.map((cid) => {
              const isCurrent = activeChapter === cid;
              const isSolved = solvedIds.includes(cid);
              const isPriority = priorityChapters.includes(cid);
              const isKnown = knownChapters.includes(cid);
              return (
                <button
                  key={cid}
                  onClick={() => scrollTo(cid)}
                  title={t.nav.chapterShortTitles[cid]}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                    padding: 1,
                    color: '#ffffff',
                    opacity: isCurrent ? 1 : isPriority ? 0.68 : isKnown ? 0.24 : 0.38,
                    transition: 'all 0.2s ease',
                  }}
                >
                  <span className="mono" style={{ fontSize: '0.58rem', fontWeight: isCurrent ? 700 : 400 }}>
                    {cid.slice(2)}
                  </span>
                  <span
                    style={{
                      width: isCurrent ? 18 : isSolved ? 10 : 6,
                      height: isCurrent ? 3 : 2,
                      borderRadius: 2,
                      background: '#ffffff',
                      transition: 'width 0.2s ease',
                    }}
                  />
                </button>
              );
            })}
          </div>
        ))}
      </aside>

      <style>{`
        @media (max-width: 1340px) {
          .chapter-rail { display: none !important; }
        }
        @media (max-width: 980px) {
          .hide-tablet { display: none !important; }
        }
        @media (max-width: 680px) {
          .hide-mobile { display: none !important; }
        }
      `}</style>
    </>
  );
};
