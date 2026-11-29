import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowRight, BookOpen, Compass, SlidersHorizontal, Sparkles } from 'lucide-react';
import { AudienceTier, ChapterId } from '../types/curriculum';
import { LocaleBundle } from '../types/locale';
import { SpotlightCard } from './SpotlightCard';
import { TopographicSphereCanvas } from './TopographicSphereCanvas';

interface HeroTrackSummary {
  calibrated: boolean;
  priorityCount: number;
  knownCount: number;
  firstRecommended: ChapterId;
  firstRecommendedTitle: string;
  trackOnly: boolean;
}

interface HeroSectionProps {
  t: LocaleBundle['hero'];
  tiers: LocaleBundle['tiers'];
  tier: AudienceTier;
  onSelectTier: (tier: AudienceTier) => void;
  onOpenGlossary: () => void;
  track?: HeroTrackSummary;
  onboarding?: LocaleBundle['onboarding'];
  onToggleTrackOnly?: () => void;
  onRecalibrate?: () => void;
}

const TIERS: AudienceTier[] = ['beginner', 'practitioner', 'advanced'];

export const HeroSection: React.FC<HeroSectionProps> = ({
  t,
  tiers,
  tier,
  onSelectTier,
  onOpenGlossary,
  track,
  onboarding,
  onToggleTrackOnly,
  onRecalibrate,
}) => {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      className="surface-light arch-grid"
      style={{
        position: 'relative',
        paddingTop: 'clamp(104px, 11vw, 144px)',
        paddingBottom: 'clamp(56px, 7vw, 96px)',
        overflow: 'hidden',
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
            gap: 'clamp(32px, 5vw, 64px)',
            alignItems: 'center',
          }}
        >
          {/* Left Editorial Column */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
            style={{ minWidth: 0 }}
          >
            <div className="eyebrow" style={{ marginBottom: 20 }}>
              {t.eyebrow}
            </div>

            <h1 className="display-xl" style={{ marginBottom: 22 }}>
              <span style={{ display: 'block' }}>{t.titleLine1}</span>
              <span style={{ display: 'block', opacity: 0.82 }}>{t.titleLine2}</span>
            </h1>

            <p className="lead-copy" style={{ marginBottom: 24 }}>
              {t.description[tier]}
            </p>

            {/* Inline 3-Tier Switcher right on Hero */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 26 }}>
              {TIERS.map((key) => {
                const active = tier === key;
                return (
                  <button
                    key={key}
                    onClick={() => onSelectTier(key)}
                    className={`btn btn-sm ${active ? 'btn-active' : 'btn-ghost'}`}
                  >
                    <span className="mono" style={{ fontSize: '0.66rem', opacity: 0.7 }}>
                      {tiers[key].badge}
                    </span>
                    <span>{tiers[key].name}</span>
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: track?.calibrated && onboarding ? 22 : 38 }}>
              <button className="btn btn-primary btn-magnetic" onClick={() => scrollTo('ch01')}>
                <span>{t.ctaStart}</span>
                <ArrowRight size={16} />
              </button>
              <button className="btn" onClick={onOpenGlossary}>
                <BookOpen size={15} />
                <span>{t.ctaGlossary}</span>
              </button>
            </div>

            {track?.calibrated && onboarding && (
              <SpotlightCard
                style={{
                  borderRadius: 16,
                  padding: '14px 16px',
                  marginBottom: 28,
                }}
              >
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 10 }}>
                  <div className="mono" style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.12em', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Sparkles size={13} />
                    {onboarding.trackBannerTitle}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    <span className="mono" style={{ fontSize: '0.64rem', padding: '3px 8px', borderRadius: 999, background: '#080808', color: '#ffffff' }}>
                      {onboarding.blueprintPriorityLbl}: {track.priorityCount}
                    </span>
                    <span className="mono" style={{ fontSize: '0.64rem', padding: '3px 8px', borderRadius: 999, border: '1px solid rgba(0,0,0,0.2)', color: '#444' }}>
                      {onboarding.blueprintKnownLbl}: {track.knownCount}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                  <button
                    className="btn btn-sm btn-primary"
                    onClick={() => scrollTo(track.firstRecommended)}
                  >
                    <Compass size={13} />
                    <span>{track.firstRecommendedTitle}</span>
                  </button>
                  {onToggleTrackOnly && (
                    <button
                      className={`btn btn-sm ${track.trackOnly ? 'btn-active' : 'btn-ghost'}`}
                      onClick={onToggleTrackOnly}
                    >
                      <span>{track.trackOnly ? onboarding.trackOnlyOn : onboarding.trackOnlyOff}</span>
                    </button>
                  )}
                  {onRecalibrate && (
                    <button className="btn btn-sm btn-ghost" onClick={onRecalibrate}>
                      <SlidersHorizontal size={12} />
                      <span>{onboarding.recalibrateBtn}</span>
                    </button>
                  )}
                </div>
              </SpotlightCard>
            )}

            {/* Minimal Telemetry Metrics */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                gap: 14,
                paddingTop: 22,
                borderTop: '1px solid var(--border)',
              }}
            >
              {t.stats.map((st, idx) => (
                <div key={idx}>
                  <div className="display-md mono" style={{ fontWeight: 700 }}>
                    {st.value}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--fg-muted)', marginTop: 3 }}>
                    {st.label}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Procedural 3D Monochrome Topographic Sphere */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: 'relative',
              height: 'clamp(340px, 44vw, 520px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <TopographicSphereCanvas theme="light" interactive />

            <div
              style={{
                position: 'absolute',
                top: '2%',
                right: '2%',
                background: 'rgba(255,255,255,0.9)',
                backdropFilter: 'blur(12px)',
                border: '1px solid rgba(8,8,8,0.14)',
                borderRadius: 12,
                padding: '10px 14px',
                maxWidth: 215,
                pointerEvents: 'none',
                boxShadow: '0 10px 30px rgba(0,0,0,0.06)',
              }}
            >
              <div className="mono" style={{ fontSize: '0.68rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span className="live-dot" />
                {t.callouts.topLeftTitle}
              </div>
              <div style={{ fontSize: '0.74rem', color: '#555', marginTop: 3 }}>
                {t.callouts.topLeftSub}
              </div>
            </div>

            <div
              style={{
                position: 'absolute',
                bottom: '8%',
                right: '2%',
                background: '#080808',
                color: '#ffffff',
                border: '1px solid rgba(255,255,255,0.14)',
                borderRadius: 12,
                padding: '11px 15px',
                maxWidth: 225,
                pointerEvents: 'none',
                boxShadow: '0 14px 36px rgba(0,0,0,0.16)',
              }}
            >
              <div className="mono" style={{ fontSize: '0.68rem', fontWeight: 600, letterSpacing: '0.06em' }}>
                {t.callouts.bottomRightTitle}
              </div>
              <div style={{ fontSize: '0.74rem', color: '#b8b8b8', marginTop: 3 }}>
                {t.callouts.bottomRightSub}
              </div>
            </div>
          </motion.div>
        </div>

        <div style={{ marginTop: 36, display: 'flex', alignItems: 'center', gap: 10, color: 'var(--fg-muted)' }}>
          <div className="cue-float">
            <ArrowDown size={14} />
          </div>
          <span className="mono" style={{ fontSize: '0.7rem', letterSpacing: '0.2em' }}>
            {t.scrollCue}
          </span>
        </div>
      </div>
    </section>
  );
};
