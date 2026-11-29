import React from 'react';
import { motion } from 'framer-motion';
import { AudienceTier, ChapterBeat, GlossaryEntry } from '../types/curriculum';
import { LocaleBundle } from '../types/locale';
import { RichTextWithTerms } from './RichTextWithTerms';
import { SpotlightCard } from './SpotlightCard';

interface NarrativeBeatProps {
  beat: ChapterBeat;
  tier: AudienceTier;
  glossaryMap: Record<string, GlossaryEntry>;
  nav: LocaleBundle['nav'];
  onOpenGlossaryTerm: (id: string) => void;
}

export const NarrativeBeat: React.FC<NarrativeBeatProps> = ({
  beat,
  tier,
  glossaryMap,
  nav,
  onOpenGlossaryTerm,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.9fr)',
        gap: 'clamp(16px, 3vw, 44px)',
        padding: '32px 0',
        borderTop: '1px solid var(--border)',
        marginTop: 32,
        marginBottom: 18,
      }}
      className="narrative-beat"
    >
      <div>
        <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--fg-muted)', letterSpacing: '0.16em' }}>
          {beat.indexLabel}
        </span>
        <h3 className="display-md" style={{ marginTop: 8 }}>
          {beat.title}
        </h3>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <p style={{ fontSize: '1.01rem', color: 'var(--fg-soft)', lineHeight: 1.78 }}>
          <RichTextWithTerms
            text={beat.body[tier]}
            glossaryMap={glossaryMap}
            tier={tier}
            navLabels={nav}
            onOpenGlossaryTerm={onOpenGlossaryTerm}
          />
        </p>

        {/* Tier-Adaptive Callout Box (Analogy / Workflow / Internals & Math) */}
        <SpotlightCard
          style={{
            padding: '15px 18px',
            borderRadius: 12,
            border: '1px solid var(--border-strong)',
            background: 'var(--bg-alt)',
          }}
        >
          <div className="mono" style={{ fontSize: '0.68rem', letterSpacing: '0.15em', color: 'var(--fg-muted)', marginBottom: 6 }}>
            ▸ {beat.callout.label[tier]}
          </div>
          <p style={{ fontSize: '0.9rem', color: 'var(--fg)', lineHeight: 1.62 }}>
            <RichTextWithTerms
              text={beat.callout.text[tier]}
              glossaryMap={glossaryMap}
              tier={tier}
              navLabels={nav}
              onOpenGlossaryTerm={onOpenGlossaryTerm}
            />
          </p>
          {beat.callout.snippet && tier !== 'beginner' && (
            <pre
              className="mono"
              style={{
                marginTop: 10,
                padding: '10px 12px',
                borderRadius: 8,
                background: '#050505',
                color: '#f0f0f0',
                border: '1px solid rgba(255,255,255,0.14)',
                fontSize: '0.76rem',
                overflowX: 'auto',
                whiteSpace: 'pre-wrap',
                lineHeight: 1.55,
              }}
            >
              {beat.callout.snippet}
            </pre>
          )}
        </SpotlightCard>
      </div>

      <style>{`
        @media (max-width: 780px) {
          .narrative-beat { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </motion.div>
  );
};
