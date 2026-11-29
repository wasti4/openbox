import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Compass, Sparkles } from 'lucide-react';
import { LANGUAGES } from '../i18n/meta';
import {
  AudienceTier,
  ExperienceLevel,
  GoalId,
  KnownTopicId,
  LanguageCode,
  LearnerProfile,
} from '../types/curriculum';
import { LocaleBundle } from '../types/locale';
import { deriveTierFromProfile, evaluateCourseTrack } from '../utils/personalization';
import { IntroShaderBackdrop, triggerIntroShaderPulse } from './IntroShaderBackdrop';
import { SpotlightCard } from './SpotlightCard';

const TIER_ORDER: AudienceTier[] = ['beginner', 'practitioner', 'advanced'];
const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+-';

/**
 * Restrained editorial kinetic decode headline
 */
const ScrambleHeadline: React.FC<{ text: string; className?: string; style?: React.CSSProperties }> = ({
  text,
  className,
  style,
}) => {
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setDisplay(text);
      return;
    }

    let frame = 0;
    const totalFrames = 18;
    const id = window.setInterval(() => {
      frame += 1;
      const progress = frame / totalFrames;
      const revealedCount = Math.floor(progress * text.length);
      let next = '';
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (ch === ' ' || ch === '\n' || i < revealedCount) {
          next += ch;
        } else {
          next += SCRAMBLE_CHARS[(i * 7 + frame * 3) % SCRAMBLE_CHARS.length];
        }
      }
      setDisplay(next);
      if (frame >= totalFrames) {
        setDisplay(text);
        window.clearInterval(id);
      }
    }, 24);

    return () => window.clearInterval(id);
  }, [text]);

  return (
    <h1 className={className} style={style}>
      {display}
    </h1>
  );
};

interface HelloIntroProps {
  currentLang: LanguageCode;
  onSelectLang: (lang: LanguageCode) => void;
  tier: AudienceTier;
  onSelectTier: (tier: AudienceTier) => void;
  profile: LearnerProfile;
  onSaveProfile: (profile: LearnerProfile) => void;
  onEnter: (jumpToChapter?: string) => void;
  t: LocaleBundle;
}

export const HelloIntro: React.FC<HelloIntroProps> = ({
  currentLang,
  onSelectLang,
  tier,
  onSelectTier,
  profile,
  onSaveProfile,
  onEnter,
  t,
}) => {
  // 0 = Welcome Portal, 1 = Experience, 2 = Goals, 3 = Known Topics, 4 = Blueprint Summary
  const [step, setStep] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [draftExp, setDraftExp] = useState<ExperienceLevel>(profile.experience);
  const [draftGoals, setDraftGoals] = useState<GoalId[]>(profile.goals);
  const [draftKnown, setDraftKnown] = useState<KnownTopicId[]>(profile.knownTopics);

  const ob = t.onboarding;

  const goStep = (next: 0 | 1 | 2 | 3 | 4, e?: React.MouseEvent) => {
    triggerIntroShaderPulse(e?.clientX, e?.clientY);
    setStep(next);
  };

  const toggleGoal = (id: GoalId) => {
    setDraftGoals((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleKnown = (id: KnownTopicId) => {
    setDraftKnown((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const derivedTier = deriveTierFromProfile(draftExp, draftKnown);
  const previewProfile: LearnerProfile = {
    calibrated: true,
    experience: draftExp,
    goals: draftGoals,
    knownTopics: draftKnown,
    trackOnly: true,
  };
  const trackPreview = evaluateCourseTrack(previewProfile);

  const finalizeAndEnter = (trackOnly: boolean, jumpFirst: boolean) => {
    const finalTier = step === 4 ? tier : derivedTier;
    const nextProfile: LearnerProfile = {
      calibrated: true,
      experience: draftExp,
      goals: draftGoals,
      knownTopics: draftKnown,
      trackOnly,
    };
    onSelectTier(finalTier);
    onSaveProfile(nextProfile);
    onEnter(jumpFirst ? trackPreview.firstRecommended : undefined);
  };

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03, filter: 'blur(8px)' }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        background: '#050505',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 'clamp(16px, 2.6vw, 32px)',
        color: '#f5f5f5',
        overflowX: 'hidden',
        overflowY: 'auto',
      }}
    >
      {/* Native WebGL2 Liquid-Mercury Topographic Neural Manifold + 0ms Cursor Lens */}
      <IntroShaderBackdrop />

      {/* Minimalist Top Bar: Brand left + 5-Language Pill right */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          width: '100%',
          maxWidth: 1140,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: '#ffffff',
              boxShadow: '0 0 18px rgba(255,255,255,0.85)',
            }}
          />
          <span className="mono" style={{ fontSize: '0.75rem', letterSpacing: '0.24em', fontWeight: 600 }}>
            {t.meta.brand}
          </span>
          <span className="mono" style={{ fontSize: '0.68rem', color: '#7e7e7e', letterSpacing: '0.12em' }}>
            // {ob.brandTag}
          </span>
        </div>

        <div
          style={{
            display: 'inline-flex',
            flexWrap: 'wrap',
            gap: 4,
            padding: 4,
            borderRadius: 9999,
            border: '1px solid rgba(255,255,255,0.14)',
            background: 'rgba(10,10,10,0.82)',
          }}
        >
          {LANGUAGES.map((l) => {
            const isSelected = currentLang === l.code;
            return (
              <button
                key={l.code}
                onClick={(e) => {
                  triggerIntroShaderPulse(e.clientX, e.clientY);
                  onSelectLang(l.code);
                }}
                style={{
                  padding: '5px 11px',
                  borderRadius: 9999,
                  border: 'none',
                  background: isSelected ? '#ffffff' : 'transparent',
                  color: isSelected ? '#050505' : '#a8a8a8',
                  fontSize: '0.75rem',
                  fontWeight: isSelected ? 700 : 400,
                  cursor: 'pointer',
                  transition: 'all 0.18s ease',
                }}
              >
                {l.nativeName}
              </button>
            );
          })}
        </div>
      </div>

      {/* Center Interactive Stage */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          width: '100%',
          maxWidth: 880,
          margin: 'auto 0',
          padding: '16px 0',
        }}
      >
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="portal"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
            >
              <ScrambleHeadline
                text={ob.portalHeadline}
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(2.05rem, 4.6vw, 3.85rem)',
                  fontWeight: 600,
                  lineHeight: 1.03,
                  letterSpacing: '-0.035em',
                  textTransform: 'uppercase',
                  color: '#ffffff',
                  marginBottom: 14,
                  maxWidth: '20ch',
                }}
              />

              <p
                style={{
                  fontSize: 'clamp(0.92rem, 1.2vw, 1.04rem)',
                  color: '#bdbdbd',
                  lineHeight: 1.58,
                  maxWidth: '60ch',
                  marginBottom: 22,
                }}
              >
                {ob.portalPitch}
              </p>

              {/* Primary Diagnostic CTA + Instant Enter */}
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12, marginBottom: 22 }}>
                <button
                  onClick={(e) => {
                    onSelectTier(deriveTierFromProfile(draftExp, draftKnown));
                    goStep(1, e);
                  }}
                  className="btn btn-primary btn-magnetic"
                  style={{
                    padding: '13px 28px',
                    fontSize: '0.94rem',
                    fontWeight: 600,
                    background: '#ffffff',
                    color: '#050505',
                    border: '1px solid #ffffff',
                    boxShadow: '0 0 36px rgba(255,255,255,0.2)',
                  }}
                >
                  <Compass size={16} />
                  <span>{ob.calibrateBtn}</span>
                  <ArrowRight size={16} />
                </button>

                <button
                  onClick={() => onEnter()}
                  className="btn"
                  style={{
                    padding: '13px 22px',
                    fontSize: '0.9rem',
                    background: 'rgba(14,14,14,0.85)',
                    color: '#f2f2f2',
                    borderColor: 'rgba(255,255,255,0.24)',
                  }}
                >
                  <span>{ob.instantEnterBtn}</span>
                </button>
              </div>

              <div className="mono" style={{ fontSize: '0.68rem', color: '#848484', letterSpacing: '0.14em', marginBottom: 10 }}>
                {ob.quickTierHint}
              </div>

              {/* 3 Explained Tier Spotlight Cards */}
              <div
                style={{
                  width: '100%',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: 10,
                  textAlign: 'left',
                }}
              >
                {TIER_ORDER.map((key) => {
                  const active = tier === key;
                  const info = t.tiers[key];
                  return (
                    <SpotlightCard
                      key={key}
                      tilt
                      onClick={(e) => {
                        triggerIntroShaderPulse(e.clientX, e.clientY);
                        onSelectTier(key);
                      }}
                      style={{
                        padding: '14px 16px',
                        cursor: 'pointer',
                        background: active ? '#ffffff' : 'rgba(12,12,12,0.86)',
                        color: active ? '#050505' : '#e5e5e5',
                        borderColor: active ? '#ffffff' : 'rgba(255,255,255,0.14)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 6,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                        <span style={{ fontSize: '0.92rem', fontWeight: 700, fontFamily: 'var(--font-display)' }}>
                          {info.name}
                        </span>
                        <span className="mono" style={{ fontSize: '0.62rem', opacity: active ? 0.72 : 0.56, fontWeight: 600 }}>
                          {info.badge}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.78rem', lineHeight: 1.48, color: active ? '#252525' : '#a0a0a0' }}>
                        {info.tagline}
                      </div>
                    </SpotlightCard>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* Diagnostic Wizard Steps 1..4 */}
          {step >= 1 && (
            <motion.div
              key={`wizard-${step}`}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              style={{
                background: 'rgba(10, 10, 10, 0.88)',
                border: '1px solid rgba(255,255,255,0.16)',
                borderRadius: 20,
                padding: 'clamp(20px, 3vw, 32px)',
                boxShadow: '0 24px 64px rgba(0,0,0,0.65)',
              }}
            >
              {/* Progress Bar */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, gap: 12 }}>
                <button
                  onClick={(e) => goStep((step - 1) as 0 | 1 | 2 | 3, e)}
                  className="btn btn-sm btn-ghost"
                  style={{ color: '#cfcfcf', borderColor: 'rgba(255,255,255,0.18)' }}
                >
                  <ArrowLeft size={13} />
                  {ob.backBtn}
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="mono" style={{ fontSize: '0.7rem', color: '#9c9c9c', letterSpacing: '0.14em' }}>
                    {ob.stepCounter.replace('{step}', String(step)).replace('{total}', '4')}
                  </span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    {[1, 2, 3, 4].map((n) => (
                      <span
                        key={n}
                        style={{
                          width: n <= step ? 22 : 10,
                          height: 4,
                          borderRadius: 99,
                          background: n <= step ? '#ffffff' : 'rgba(255,255,255,0.18)',
                          transition: 'all 0.22s ease',
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* STEP 1: Experience */}
              {step === 1 && (
                <div>
                  <h2 className="display-md" style={{ color: '#ffffff', marginBottom: 6 }}>{ob.q1Title}</h2>
                  <p style={{ color: '#a0a0a0', fontSize: '0.9rem', marginBottom: 18 }}>{ob.q1Sub}</p>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 10, marginBottom: 20 }}>
                    {ob.experienceOptions.map((opt) => {
                      const active = draftExp === opt.id;
                      return (
                        <SpotlightCard
                          key={opt.id}
                          tilt
                          onClick={(e) => {
                            triggerIntroShaderPulse(e.clientX, e.clientY);
                            setDraftExp(opt.id);
                          }}
                          style={{
                            padding: '15px 17px',
                            cursor: 'pointer',
                            background: active ? '#ffffff' : 'rgba(18,18,18,0.88)',
                            color: active ? '#050505' : '#f2f2f2',
                            borderColor: active ? '#ffffff' : 'rgba(255,255,255,0.14)',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                            <strong style={{ fontSize: '0.95rem' }}>{opt.title}</strong>
                            <span className="mono" style={{ fontSize: '0.62rem', opacity: 0.7 }}>{opt.badge}</span>
                          </div>
                          <p style={{ fontSize: '0.8rem', lineHeight: 1.48, color: active ? '#282828' : '#a8a8a8' }}>
                            {opt.desc}
                          </p>
                        </SpotlightCard>
                      );
                    })}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      onClick={(e) => goStep(2, e)}
                      className="btn btn-primary btn-magnetic"
                      style={{ background: '#ffffff', color: '#050505' }}
                    >
                      {ob.nextBtn} <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: Goals / Interests */}
              {step === 2 && (
                <div>
                  <h2 className="display-md" style={{ color: '#ffffff', marginBottom: 6 }}>{ob.q2Title}</h2>
                  <p style={{ color: '#a0a0a0', fontSize: '0.9rem', marginBottom: 18 }}>{ob.q2Sub}</p>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 10, marginBottom: 20 }}>
                    {ob.goalOptions.map((g) => {
                      const active = draftGoals.includes(g.id);
                      return (
                        <SpotlightCard
                          key={g.id}
                          onClick={(e) => {
                            triggerIntroShaderPulse(e.clientX, e.clientY);
                            toggleGoal(g.id);
                          }}
                          style={{
                            padding: '13px 15px',
                            cursor: 'pointer',
                            background: active ? '#ffffff' : 'rgba(18,18,18,0.88)',
                            color: active ? '#050505' : '#f2f2f2',
                            borderColor: active ? '#ffffff' : 'rgba(255,255,255,0.14)',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                            <strong style={{ fontSize: '0.88rem' }}>{g.title}</strong>
                            <span className="mono" style={{ fontSize: '0.64rem', opacity: 0.65 }}>{g.chaptersHint}</span>
                          </div>
                          <p style={{ fontSize: '0.76rem', lineHeight: 1.45, color: active ? '#282828' : '#a0a0a0' }}>
                            {g.desc}
                          </p>
                        </SpotlightCard>
                      );
                    })}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      onClick={(e) => goStep(3, e)}
                      className="btn btn-primary btn-magnetic"
                      style={{ background: '#ffffff', color: '#050505' }}
                    >
                      {ob.nextBtn} <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: Already Known Topics */}
              {step === 3 && (
                <div>
                  <h2 className="display-md" style={{ color: '#ffffff', marginBottom: 6 }}>{ob.q3Title}</h2>
                  <p style={{ color: '#a0a0a0', fontSize: '0.9rem', marginBottom: 16 }}>{ob.q3Sub}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 22 }}>
                    <button
                      onClick={(e) => {
                        triggerIntroShaderPulse(e.clientX, e.clientY);
                        setDraftKnown([]);
                      }}
                      style={{
                        padding: '9px 14px',
                        borderRadius: 10,
                        border: `1px solid ${draftKnown.length === 0 ? '#ffffff' : 'rgba(255,255,255,0.18)'}`,
                        background: draftKnown.length === 0 ? '#ffffff' : 'rgba(20,20,20,0.85)',
                        color: draftKnown.length === 0 ? '#050505' : '#d4d4d4',
                        fontSize: '0.82rem',
                        fontWeight: draftKnown.length === 0 ? 700 : 400,
                        cursor: 'pointer',
                      }}
                    >
                      {ob.noneKnownLabel}
                    </button>
                    {ob.knownOptions.map((item) => {
                      const active = draftKnown.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          onClick={(e) => {
                            triggerIntroShaderPulse(e.clientX, e.clientY);
                            toggleKnown(item.id);
                          }}
                          style={{
                            padding: '9px 14px',
                            borderRadius: 10,
                            border: `1px solid ${active ? '#ffffff' : 'rgba(255,255,255,0.18)'}`,
                            background: active ? '#ffffff' : 'rgba(20,20,20,0.85)',
                            color: active ? '#050505' : '#e0e0e0',
                            fontSize: '0.82rem',
                            fontWeight: active ? 700 : 400,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 8,
                          }}
                        >
                          {active && <Check size={13} />}
                          <span>{item.label}</span>
                          <span className="mono" style={{ fontSize: '0.66rem', opacity: 0.6 }}>{item.chaptersHint}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                    <button
                      onClick={(e) => {
                        setDraftKnown([]);
                        onSelectTier(deriveTierFromProfile(draftExp, []));
                        goStep(4, e);
                      }}
                      className="btn btn-sm btn-ghost"
                      style={{ color: '#bdbdbd', borderColor: 'rgba(255,255,255,0.18)' }}
                    >
                      {ob.skipKnownBtn}
                    </button>
                    <button
                      onClick={(e) => {
                        onSelectTier(derivedTier);
                        goStep(4, e);
                      }}
                      className="btn btn-primary btn-magnetic"
                      style={{ background: '#ffffff', color: '#050505' }}
                    >
                      {ob.nextBtn} <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 4: Personalized Blueprint */}
              {step === 4 && (
                <div>
                  <div className="mono" style={{ fontSize: '0.68rem', color: '#9c9c9c', letterSpacing: '0.16em', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Sparkles size={13} />
                    {ob.blueprintBadge}
                  </div>
                  <h2 className="display-md" style={{ color: '#ffffff', marginBottom: 16 }}>{ob.blueprintTitle}</h2>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10, marginBottom: 16 }}>
                    <SpotlightCard style={{ padding: '13px 15px', background: 'rgba(20,20,20,0.9)', borderColor: 'rgba(255,255,255,0.16)' }}>
                      <div className="mono" style={{ fontSize: '0.62rem', color: '#888' }}>{ob.blueprintTierLbl}</div>
                      <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff', marginTop: 4 }}>{t.tiers[tier].name}</div>
                    </SpotlightCard>
                    <SpotlightCard style={{ padding: '13px 15px', background: 'rgba(20,20,20,0.9)', borderColor: 'rgba(255,255,255,0.16)' }}>
                      <div className="mono" style={{ fontSize: '0.62rem', color: '#888' }}>{ob.blueprintPriorityLbl}</div>
                      <div className="mono" style={{ fontSize: '1.15rem', fontWeight: 700, color: '#fff', marginTop: 4 }}>
                        ★ {trackPreview.priorityChapters.length}
                      </div>
                    </SpotlightCard>
                    <SpotlightCard style={{ padding: '13px 15px', background: 'rgba(20,20,20,0.9)', borderColor: 'rgba(255,255,255,0.16)' }}>
                      <div className="mono" style={{ fontSize: '0.62rem', color: '#888' }}>{ob.blueprintKnownLbl}</div>
                      <div className="mono" style={{ fontSize: '1.15rem', fontWeight: 700, color: '#fff', marginTop: 4 }}>
                        ✓ {trackPreview.knownChapters.length}
                      </div>
                    </SpotlightCard>
                    <SpotlightCard style={{ padding: '13px 15px', background: 'rgba(20,20,20,0.9)', borderColor: 'rgba(255,255,255,0.16)' }}>
                      <div className="mono" style={{ fontSize: '0.62rem', color: '#888' }}>{ob.blueprintStartLbl}</div>
                      <div style={{ fontSize: '0.84rem', fontWeight: 600, color: '#fff', marginTop: 4 }}>
                        {t.nav.chapterShortTitles[trackPreview.firstRecommended]}
                      </div>
                    </SpotlightCard>
                  </div>

                  {/* Allow quick manual override of tier inside Blueprint */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 20 }}>
                    {TIER_ORDER.map((k) => {
                      const active = tier === k;
                      return (
                        <button
                          key={k}
                          onClick={() => onSelectTier(k)}
                          className="btn btn-sm"
                          style={{
                            background: active ? '#ffffff' : 'transparent',
                            color: active ? '#050505' : '#b8b8b8',
                            borderColor: active ? '#ffffff' : 'rgba(255,255,255,0.2)',
                          }}
                        >
                          {t.tiers[k].name}
                        </button>
                      );
                    })}
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    <button
                      onClick={() => finalizeAndEnter(true, true)}
                      className="btn btn-primary btn-magnetic"
                      style={{ background: '#ffffff', color: '#050505', border: '1px solid #ffffff', fontWeight: 700 }}
                    >
                      <span>{ob.startTrackBtn.replace('{chapter}', trackPreview.firstRecommended.toUpperCase())}</span>
                      <ArrowRight size={15} />
                    </button>
                    <button
                      onClick={() => finalizeAndEnter(false, false)}
                      className="btn"
                      style={{ background: 'transparent', color: '#e5e5e5', borderColor: 'rgba(255,255,255,0.24)' }}
                    >
                      {ob.exploreAllBtn}
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Silent bottom optical balance */}
      <div style={{ height: 8, flexShrink: 0 }} />
    </motion.div>
  );
};
