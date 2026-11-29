import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, Award, RotateCcw } from 'lucide-react';
import { AudienceTier, ChapterId, GlossaryEntry, LanguageCode, LearnerProfile, SurfacePolarity } from './types/curriculum';
import { LocaleBundle } from './types/locale';
import { ACTS, CHAPTERS_META, CHAPTER_IDS, migrateLegacyChapterIds } from './data/courseGraph';
import { DEFAULT_LEARNER_PROFILE, evaluateCourseTrack } from './utils/personalization';
import { loadLocale } from './i18n/loader';
import { HelloIntro } from './components/HelloIntro';
import { NavbarHud } from './components/NavbarHud';
import { HeroSection } from './components/HeroSection';
import { BevelDivider } from './components/BevelDivider';
import { ActBanner } from './components/ActBanner';
import { ChapterHeader } from './components/ChapterHeader';
import { NarrativeBeat } from './components/NarrativeBeat';
import { CaseStudyCard } from './components/CaseStudyCard';
import { LabStage } from './components/LabStage';
import { IntuitionChallenge } from './components/IntuitionChallenge';
import { GlossaryDrawer } from './components/GlossaryDrawer';
import { TopographicSphereCanvas } from './components/TopographicSphereCanvas';
import { setIntroOverlayActive } from './utils/canvasLoop';

const STORAGE_LANG_KEY = 'openbox_lang_v1';
const STORAGE_TIER_KEY = 'openbox_tier_v1';
const STORAGE_SOLVED_KEY = 'openbox_solved_v1';
const STORAGE_EXPLORED_KEY = 'openbox_explored_v1';
const STORAGE_PROFILE_KEY = 'openbox_profile_v1';

const VALID_LANGS: LanguageCode[] = ['en', 'ru', 'zh', 'es', 'ja'];
const VALID_TIERS: AudienceTier[] = ['beginner', 'practitioner', 'advanced'];

function detectBrowserLanguage(): LanguageCode {
  const candidates =
    typeof navigator !== 'undefined'
      ? [...(navigator.languages ?? []), navigator.language].filter(Boolean)
      : [];
  for (const raw of candidates) {
    const base = raw.toLowerCase().split(/[-_]/)[0] as LanguageCode;
    if (VALID_LANGS.includes(base)) return base;
  }
  return 'en';
}

const SURFACE_COLOR: Record<SurfacePolarity, string> = {
  dark: '#050505',
  carbon: '#0a0a0a',
  light: '#f4f4f4',
};

const SURFACE_CLASS: Record<SurfacePolarity, string> = {
  dark: 'surface-dark arch-grid',
  carbon: 'surface-carbon',
  light: 'surface-light arch-grid',
};

export const App: React.FC = () => {
  const [lang, setLang] = useState<LanguageCode>(() => {
    const saved = window.localStorage.getItem(STORAGE_LANG_KEY) as LanguageCode | null;
    if (saved && VALID_LANGS.includes(saved)) return saved;
    return detectBrowserLanguage();
  });

  const handleSelectLang = useCallback((next: LanguageCode) => {
    window.localStorage.setItem(STORAGE_LANG_KEY, next);
    setLang(next);
  }, []);

  const [tier, setTier] = useState<AudienceTier>(() => {
    const saved = window.localStorage.getItem(STORAGE_TIER_KEY) as AudienceTier | null;
    return saved && VALID_TIERS.includes(saved) ? saved : 'practitioner';
  });

  const [bundle, setBundle] = useState<LocaleBundle | null>(null);
  const [showIntro, setShowIntro] = useState(true);
  const [hasEntered, setHasEntered] = useState(false);
  const [activeChapter, setActiveChapter] = useState<ChapterId>('ch01');
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [glossaryFocusId, setGlossaryFocusId] = useState<string | null>(null);
  const [expandedKnown, setExpandedKnown] = useState<Record<string, boolean>>({});

  const [profile, setProfile] = useState<LearnerProfile>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_PROFILE_KEY);
      if (!raw) return DEFAULT_LEARNER_PROFILE;
      const parsed = JSON.parse(raw) as Partial<LearnerProfile>;
      return {
        ...DEFAULT_LEARNER_PROFILE,
        ...parsed,
        goals: Array.isArray(parsed.goals) ? parsed.goals : [],
        knownTopics: Array.isArray(parsed.knownTopics) ? parsed.knownTopics : [],
      };
    } catch {
      return DEFAULT_LEARNER_PROFILE;
    }
  });

  const [exploredChapters, setExploredChapters] = useState<ChapterId[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_EXPLORED_KEY);
      const migrated = raw ? migrateLegacyChapterIds(JSON.parse(raw) as string[]) : [];
      return migrated.length > 0 ? migrated : ['ch01'];
    } catch {
      return ['ch01'];
    }
  });

  const [solvedIds, setSolvedIds] = useState<ChapterId[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_SOLVED_KEY);
      return raw ? migrateLegacyChapterIds(JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  // Dynamically load active locale chunk (code-split per language!)
  useEffect(() => {
    let cancelled = false;
    document.documentElement.lang = lang;
    loadLocale(lang)
      .then((loaded) => {
        if (!cancelled) setBundle(loaded);
      })
      .catch(() => {
        if (lang !== 'en') {
          loadLocale('en')
            .then((fallback) => {
              if (!cancelled) setBundle(fallback);
            })
            .catch(() => {});
        }
      });
    return () => {
      cancelled = true;
    };
  }, [lang]);

  // Follow live browser/OS language changes if user has not manually pinned a language
  useEffect(() => {
    const onBrowserLangChange = () => {
      if (!window.localStorage.getItem(STORAGE_LANG_KEY)) {
        setLang(detectBrowserLanguage());
      }
    };
    window.addEventListener('languagechange', onBrowserLangChange);
    return () => window.removeEventListener('languagechange', onBrowserLangChange);
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_TIER_KEY, tier);
  }, [tier]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_SOLVED_KEY, JSON.stringify(solvedIds));
  }, [solvedIds]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_EXPLORED_KEY, JSON.stringify(exploredChapters));
  }, [exploredChapters]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(profile));
  }, [profile]);

  const courseTrack = useMemo(() => evaluateCourseTrack(profile), [profile]);

  useEffect(() => {
    setIntroOverlayActive(showIntro);
  }, [showIntro]);

  // Track active chapter on scroll (only once main course is mounted)
  useEffect(() => {
    if (!hasEntered) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const cid = entry.target.id as ChapterId;
            if ((CHAPTER_IDS as string[]).includes(cid)) {
              setActiveChapter(cid);
              setExploredChapters((prev) => (prev.includes(cid) ? prev : [...prev, cid]));
            }
          }
        }
      },
      { rootMargin: '-28% 0px -54% 0px', threshold: 0.01 }
    );

    CHAPTER_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [hasEntered]);

  const glossaryMap = useMemo(() => {
    const map: Record<string, GlossaryEntry> = {};
    if (!bundle) return map;
    for (const g of bundle.glossary) map[g.id] = g;
    return map;
  }, [bundle]);

  const handleSolve = useCallback((id: ChapterId) => {
    setSolvedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const handleOpenGlossaryTerm = useCallback((termId: string) => {
    setGlossaryFocusId(termId);
    setGlossaryOpen(true);
  }, []);

  const handleExportProgress = () => {
    const payload = {
      app: 'OPENBOX',
      version: 3,
      exportedAt: new Date().toISOString(),
      lang,
      tier,
      profile,
      solvedIds,
      exploredChapters,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'openbox-progress.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportProgress = (jsonText: string): boolean => {
    try {
      const data = JSON.parse(jsonText) as {
        lang?: LanguageCode;
        tier?: AudienceTier;
        profile?: Partial<LearnerProfile>;
        solvedIds?: string[];
        exploredChapters?: string[];
      };
      if (data.profile && typeof data.profile === 'object') {
        setProfile({
          ...DEFAULT_LEARNER_PROFILE,
          ...data.profile,
          goals: Array.isArray(data.profile.goals) ? data.profile.goals : [],
          knownTopics: Array.isArray(data.profile.knownTopics) ? data.profile.knownTopics : [],
        });
      }
      if (Array.isArray(data.solvedIds)) {
        setSolvedIds(migrateLegacyChapterIds(data.solvedIds));
      }
      if (Array.isArray(data.exploredChapters)) {
        const migrated = migrateLegacyChapterIds(data.exploredChapters);
        if (migrated.length > 0) setExploredChapters(migrated);
      }
      if (data.lang && VALID_LANGS.includes(data.lang)) handleSelectLang(data.lang);
      if (data.tier && VALID_TIERS.includes(data.tier)) setTier(data.tier);
      return true;
    } catch {
      return false;
    }
  };

  const rankIndex = solvedIds.length >= 12 ? 3 : solvedIds.length >= 8 ? 2 : solvedIds.length >= 3 ? 1 : 0;
  const lastMeta = CHAPTERS_META[CHAPTERS_META.length - 1];

  if (!bundle) {
    return (
      <div
        style={{
          minHeight: '100vh',
          background: '#050505',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <span
          className="mono"
          style={{
            fontSize: '0.75rem',
            letterSpacing: '0.28em',
            color: 'rgba(255,255,255,0.45)',
          }}
        >
          OPENBOX
        </span>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', position: 'relative' }}>
      {/* Interactive WebGL2 Intro & Diagnostic Onboarding */}
      <AnimatePresence>
        {showIntro && (
          <HelloIntro
            currentLang={lang}
            onSelectLang={handleSelectLang}
            tier={tier}
            onSelectTier={setTier}
            profile={profile}
            onSaveProfile={setProfile}
            onEnter={(jumpToChapter) => {
              setHasEntered(true);
              setShowIntro(false);
              if (jumpToChapter) {
                window.setTimeout(() => {
                  const target = document.getElementById(jumpToChapter);
                  if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 140);
              }
            }}
            t={bundle}
          />
        )}
      </AnimatePresence>

      {/* Top HUD & 5-Act Desktop Scrollytelling Rail */}
      {hasEntered && (
        <NavbarHud
          lang={lang}
          onChangeLang={handleSelectLang}
          tier={tier}
          onChangeTier={setTier}
          t={bundle}
          activeChapter={activeChapter}
          solvedIds={solvedIds}
          priorityChapters={profile.calibrated ? courseTrack.priorityChapters : []}
          knownChapters={profile.calibrated ? courseTrack.knownChapters : []}
          onReplayIntro={() => setShowIntro(true)}
          onOpenGlossary={() => {
            setGlossaryFocusId(null);
            setGlossaryOpen(true);
          }}
          onExportProgress={handleExportProgress}
          onImportProgress={handleImportProgress}
        />
      )}

      {/* Global Searchable 28-Term Glossary Drawer */}
      <GlossaryDrawer
        open={glossaryOpen}
        onClose={() => setGlossaryOpen(false)}
        entries={bundle.glossary}
        nav={bundle.nav}
        tier={tier}
        initialFocusId={glossaryFocusId}
        onJumpChapter={(cid) => {
          const el = document.getElementById(cid);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
      />

      {hasEntered && (
      <main>
        {/* STARK WHITE ARCHITECTURAL HERO */}
        <HeroSection
          t={bundle.hero}
          tiers={bundle.tiers}
          tier={tier}
          onSelectTier={setTier}
          onOpenGlossary={() => {
            setGlossaryFocusId(null);
            setGlossaryOpen(true);
          }}
          track={{
            calibrated: profile.calibrated,
            priorityCount: courseTrack.priorityChapters.length,
            knownCount: courseTrack.knownChapters.length,
            firstRecommended: courseTrack.firstRecommended,
            firstRecommendedTitle: bundle.nav.chapterShortTitles[courseTrack.firstRecommended],
            trackOnly: profile.trackOnly,
          }}
          onboarding={bundle.onboarding}
          onToggleTrackOnly={() => setProfile((prev) => ({ ...prev, trackOnly: !prev.trackOnly }))}
          onRecalibrate={() => setShowIntro(true)}
        />

        {/* SHARP BEVEL CUT: HERO WHITE -> ACT I OBSIDIAN */}
        <BevelDivider fromColor="#f4f4f4" toColor="#050505" direction="left-cut" />

        {/* DATA-DRIVEN 5 ACTS · 14 CHAPTERS */}
        {CHAPTERS_META.map((meta, idx) => {
          const chData = bundle.chapters[meta.id];
          const prevMeta = idx > 0 ? CHAPTERS_META[idx - 1] : null;
          const actObj = ACTS.find((a) => a.id === meta.actId)!;
          const isFirstInAct = actObj.chapters[0] === meta.id;
          const trackStatus = profile.calibrated ? courseTrack.statusByChapter[meta.id] : undefined;
          const isCollapsedKnown =
            profile.calibrated && profile.trackOnly && trackStatus === 'known' && !expandedKnown[meta.id];
          const isDarkSurface = meta.polarity !== 'light';

          // Render sharp beveled chamfer divider whenever polarity flips to/from Stark White!
          const showBevel =
            prevMeta &&
            ((prevMeta.polarity !== 'light' && meta.polarity === 'light') ||
              (prevMeta.polarity === 'light' && meta.polarity !== 'light'));

          const preLabBeats = chData.beats.length >= 3 ? chData.beats.slice(0, 2) : chData.beats.slice(0, 1);
          const postLabBeats = chData.beats.length >= 3 ? chData.beats.slice(2) : chData.beats.slice(1);

          return (
            <React.Fragment key={meta.id}>
              {showBevel && prevMeta && (
                <BevelDivider
                  fromColor={SURFACE_COLOR[prevMeta.polarity]}
                  toColor={SURFACE_COLOR[meta.polarity]}
                  direction={meta.polarity === 'light' ? 'right-cut' : 'left-cut'}
                />
              )}

              <section
                id={meta.id}
                className={`${SURFACE_CLASS[meta.polarity]} ${isCollapsedKnown ? '' : 'section-pad'}`}
                style={{
                  ...(isCollapsedKnown ? { padding: '28px 0' } : undefined),
                  ...(!showBevel && prevMeta
                    ? { borderTop: '1px solid rgba(255,255,255,0.08)' }
                    : undefined),
                }}
              >
                <div className="container">
                  {isFirstInAct && (
                    <ActBanner
                      roman={actObj.roman}
                      title={bundle.nav.actNames[actObj.id].title}
                      subtitle={bundle.nav.actNames[actObj.id].subtitle}
                    />
                  )}

                  {isCollapsedKnown ? (
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 12,
                        padding: '14px 18px',
                        borderRadius: 14,
                        border: `1px solid ${isDarkSurface ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.14)'}`,
                        background: isDarkSurface ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)',
                      }}
                    >
                      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
                        <span className="mono" style={{ fontSize: '0.68rem', opacity: 0.65 }}>
                          {chData.num} · {bundle.onboarding.badgeKnown}
                        </span>
                        <strong style={{ fontSize: '0.98rem' }}>{chData.title}</strong>
                      </div>
                      <button
                        className="btn btn-sm"
                        onClick={() => setExpandedKnown((prev) => ({ ...prev, [meta.id]: true }))}
                      >
                        <span>{bundle.onboarding.collapsedKnownHint}</span>
                      </button>
                    </div>
                  ) : (
                    <>
                      <ChapterHeader
                        data={chData}
                        tier={tier}
                        termIds={meta.termIds}
                        glossaryMap={glossaryMap}
                        common={bundle.labs.common}
                        nav={bundle.nav}
                        onOpenGlossaryTerm={handleOpenGlossaryTerm}
                        trackStatus={trackStatus}
                        trackLabels={{
                          badgePriority: bundle.onboarding.badgePriority,
                          badgeKnown: bundle.onboarding.badgeKnown,
                        }}
                      />

                      {preLabBeats.map((beat) => (
                        <NarrativeBeat
                          key={beat.id}
                          beat={beat}
                          tier={tier}
                          glossaryMap={glossaryMap}
                          nav={bundle.nav}
                          onOpenGlossaryTerm={handleOpenGlossaryTerm}
                        />
                      ))}

                      <LabStage chapterId={meta.id} chapter={chData} labs={bundle.labs} tier={tier} />

                      {postLabBeats.map((beat) => (
                        <NarrativeBeat
                          key={beat.id}
                          beat={beat}
                          tier={tier}
                          glossaryMap={glossaryMap}
                          nav={bundle.nav}
                          onOpenGlossaryTerm={handleOpenGlossaryTerm}
                        />
                      ))}

                      <CaseStudyCard
                        data={chData.caseStudy}
                        tier={tier}
                        common={bundle.labs.common}
                        nav={bundle.nav}
                        glossaryMap={glossaryMap}
                        onOpenGlossaryTerm={handleOpenGlossaryTerm}
                      />

                      <IntuitionChallenge
                        id={meta.id}
                        data={bundle.challenges[meta.id]}
                        tier={tier}
                        tierLabel={bundle.tiers[tier].short}
                        solved={solvedIds.includes(meta.id)}
                        onSolve={handleSolve}
                      />
                    </>
                  )}
                </div>
              </section>
            </React.Fragment>
          );
        })}

        {/* FINAL BEVEL CUT IF LAST CHAPTER IS LIGHT -> OBSIDIAN MANIFESTO OUTRO */}
        {lastMeta.polarity === 'light' && (
          <BevelDivider fromColor="#f4f4f4" toColor="#050505" direction="left-cut" />
        )}

        <section className="surface-dark arch-grid section-pad" style={{ paddingBottom: 72 }}>
          <div className="container">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              style={{
                background: '#0c0c0c',
                border: '1px solid rgba(255,255,255,0.16)',
                color: '#f5f5f5',
                borderRadius: 24,
                padding: 'clamp(32px, 5vw, 64px)',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: 40,
                alignItems: 'center',
              }}
            >
              <div>
                <div className="mono" style={{ fontSize: '0.72rem', letterSpacing: '0.2em', color: '#8e8e8e', marginBottom: 14 }}>
                  {bundle.outro.eyebrow}
                </div>
                <h2 className="display-lg" style={{ marginBottom: 18, color: '#ffffff' }}>
                  {bundle.outro.title}
                </h2>
                <p style={{ color: '#bababa', lineHeight: 1.7, marginBottom: 28, maxWidth: '52ch' }}>
                  {bundle.outro.subtitle}
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginBottom: 30 }}>
                  <div style={{ padding: '14px 18px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.16)', background: 'rgba(255,255,255,0.04)' }}>
                    <div className="mono" style={{ fontSize: '0.66rem', color: '#888' }}>{bundle.outro.challengesSolved}</div>
                    <div className="mono" style={{ fontSize: '1.55rem', fontWeight: 700, marginTop: 4 }}>{solvedIds.length} / {CHAPTER_IDS.length}</div>
                  </div>
                  <div style={{ padding: '14px 18px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.16)', background: 'rgba(255,255,255,0.04)' }}>
                    <div className="mono" style={{ fontSize: '0.66rem', color: '#888' }}>{bundle.outro.chaptersExplored}</div>
                    <div className="mono" style={{ fontSize: '1.55rem', fontWeight: 700, marginTop: 4 }}>{exploredChapters.length} / {CHAPTER_IDS.length}</div>
                  </div>
                  <div style={{ padding: '14px 18px', borderRadius: 12, background: '#ffffff', color: '#050505', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <div className="mono" style={{ fontSize: '0.64rem', opacity: 0.65, display: 'flex', alignItems: 'center', gap: 5 }}>
                      <Award size={12} /> RANK
                    </div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, marginTop: 3 }}>{bundle.outro.rankLabels[rankIndex]}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                  <button
                    className="btn btn-primary"
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  >
                    <ArrowUp size={15} />
                    {bundle.outro.restartBtn}
                  </button>
                  <button className="btn" onClick={() => setShowIntro(true)}>
                    <RotateCcw size={15} />
                    {bundle.outro.replayIntroBtn}
                  </button>
                </div>
              </div>

              <div style={{ height: 320, position: 'relative' }}>
                <TopographicSphereCanvas theme="dark" interactive />
              </div>
            </motion.div>

            <footer
              className="mono"
              style={{
                marginTop: 44,
                paddingTop: 22,
                borderTop: '1px solid rgba(255,255,255,0.12)',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                gap: 12,
                fontSize: '0.72rem',
                color: '#7a7a7a',
              }}
            >
              <span>{bundle.outro.footerNote}</span>
              <span>{ACTS.length} ACTS · {CHAPTER_IDS.length} CHAPTERS · {CHAPTER_IDS.length} LABS · {bundle.glossary.length} TERMS</span>
            </footer>
          </div>
        </section>
      </main>
      )}
    </div>
  );
};

export default App;
