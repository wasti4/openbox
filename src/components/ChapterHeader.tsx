import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen } from 'lucide-react';
import { AudienceTier, ChapterContent, ChapterTrackStatus, GlossaryEntry } from '../types/curriculum';
import { LocaleBundle } from '../types/locale';
import { RichTextWithTerms } from './RichTextWithTerms';
import { SpotlightCard } from './SpotlightCard';

interface ChapterHeaderProps {
  data: ChapterContent;
  tier: AudienceTier;
  termIds: string[];
  glossaryMap: Record<string, GlossaryEntry>;
  common: LocaleBundle['labs']['common'];
  nav: LocaleBundle['nav'];
  onOpenGlossaryTerm: (id: string) => void;
  trackStatus?: ChapterTrackStatus;
  trackLabels?: { badgePriority: string; badgeKnown: string };
}

export const ChapterHeader: React.FC<ChapterHeaderProps> = ({
  data,
  tier,
  termIds,
  glossaryMap,
  common,
  nav,
  onOpenGlossaryTerm,
  trackStatus,
  trackLabels,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      style={{ marginBottom: 48 }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          gap: 16,
          marginBottom: 16,
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
          <span className="eyebrow">{data.eyebrow}</span>
          {trackStatus === 'priority' && trackLabels && (
            <span className="tag tag-solid">★ {trackLabels.badgePriority}</span>
          )}
          {trackStatus === 'known' && trackLabels && (
            <span className="tag">✓ {trackLabels.badgeKnown}</span>
          )}
        </div>
        <span
          className="mono"
          style={{
            fontSize: 'clamp(2.4rem, 5vw, 4.4rem)',
            fontWeight: 600,
            lineHeight: 1,
            color: 'var(--fg)',
            opacity: 0.12,
            letterSpacing: '-0.05em',
            userSelect: 'none',
          }}
        >
          /{data.num}
        </span>
      </div>

      <h2 className="display-lg" style={{ marginBottom: 18, maxWidth: '24ch' }}>
        {data.title}
      </h2>

      <p className="lead-copy" style={{ marginBottom: 24 }}>
        <RichTextWithTerms
          text={data.subtitle[tier]}
          glossaryMap={glossaryMap}
          tier={tier}
          navLabels={nav}
          onOpenGlossaryTerm={onOpenGlossaryTerm}
        />
      </p>

      {/* Chapter Key Terminology Pills */}
      {termIds.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 30 }}>
          <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--fg-muted)', letterSpacing: '0.14em', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <BookOpen size={12} />
            {common.keyTermsTag}:
          </span>
          {termIds.map((id) => {
            const entry = glossaryMap[id];
            if (!entry) return null;
            return (
              <button
                key={id}
                onClick={() => onOpenGlossaryTerm(id)}
                className="tag"
                style={{ cursor: 'pointer' }}
              >
                {entry.term}
              </button>
            );
          })}
        </div>
      )}

      <div className="grid-3">
        {data.keyTakeaways.map((point, idx) => (
          <SpotlightCard
            key={idx}
            tilt
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              padding: '18px 20px',
            }}
          >
            <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--fg-muted)', letterSpacing: '0.14em' }}>
              0{idx + 1} //
            </span>
            <p style={{ fontSize: '0.91rem', color: 'var(--fg-soft)', lineHeight: 1.58 }}>
              <RichTextWithTerms
                text={point[tier]}
                glossaryMap={glossaryMap}
                tier={tier}
                navLabels={nav}
                onOpenGlossaryTerm={onOpenGlossaryTerm}
              />
            </p>
          </SpotlightCard>
        ))}
      </div>
    </motion.div>
  );
};
