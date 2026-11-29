import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Layers } from 'lucide-react';
import { AudienceTier, BeforeAfterCase, GlossaryEntry } from '../types/curriculum';
import { LocaleBundle } from '../types/locale';
import { RichTextWithTerms } from './RichTextWithTerms';
import { SpotlightCard } from './SpotlightCard';

interface CaseStudyCardProps {
  data: BeforeAfterCase;
  tier: AudienceTier;
  common: LocaleBundle['labs']['common'];
  nav: LocaleBundle['nav'];
  glossaryMap: Record<string, GlossaryEntry>;
  onOpenGlossaryTerm: (id: string) => void;
}

export const CaseStudyCard: React.FC<CaseStudyCardProps> = ({
  data,
  tier,
  common,
  nav,
  glossaryMap,
  onOpenGlossaryTerm,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="lab-shell"
      style={{ marginTop: 32, marginBottom: 32 }}
    >
      <div className="lab-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Layers size={15} />
          <span className="mono" style={{ fontSize: '0.7rem', letterSpacing: '0.15em', color: 'var(--fg-muted)' }}>
            {common.caseStudyTag} // {data.title}
          </span>
        </div>
        <span className="tag tag-solid">{data.deltaBadge}</span>
      </div>

      <div className="lab-body">
        <p style={{ fontSize: '0.94rem', color: 'var(--fg-soft)', marginBottom: 18, lineHeight: 1.65 }}>
          <RichTextWithTerms
            text={data.scenario[tier]}
            glossaryMap={glossaryMap}
            tier={tier}
            navLabels={nav}
            onOpenGlossaryTerm={onOpenGlossaryTerm}
          />
        </p>

        <div className="grid-2" style={{ gap: 16 }}>
          <SpotlightCard
            style={{
              padding: '16px 18px',
              borderRadius: 12,
              border: '1px dashed var(--border-strong)',
              background: 'var(--bg-alt)',
            }}
          >
            <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--fg-muted)', letterSpacing: '0.14em', marginBottom: 8 }}>
              ✕ {common.before}
            </div>
            <p style={{ fontSize: '0.88rem', color: 'var(--fg-soft)', lineHeight: 1.6 }}>
              <RichTextWithTerms
                text={data.before[tier]}
                glossaryMap={glossaryMap}
                tier={tier}
                navLabels={nav}
                onOpenGlossaryTerm={onOpenGlossaryTerm}
              />
            </p>
          </SpotlightCard>

          <SpotlightCard
            style={{
              padding: '16px 18px',
              borderRadius: 12,
              border: '1px solid var(--accent)',
              background: 'var(--surface-solid)',
            }}
          >
            <div
              className="mono"
              style={{
                fontSize: '0.68rem',
                color: 'var(--fg)',
                letterSpacing: '0.14em',
                marginBottom: 8,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                fontWeight: 700,
              }}
            >
              <ArrowRight size={12} />
              {common.after}
            </div>
            <p style={{ fontSize: '0.88rem', color: 'var(--fg)', lineHeight: 1.6 }}>
              <RichTextWithTerms
                text={data.after[tier]}
                glossaryMap={glossaryMap}
                tier={tier}
                navLabels={nav}
                onOpenGlossaryTerm={onOpenGlossaryTerm}
              />
            </p>
          </SpotlightCard>
        </div>
      </div>
    </motion.div>
  );
};
