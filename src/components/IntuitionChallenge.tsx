import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, X, Sparkles } from 'lucide-react';
import { AudienceTier, ChapterId, TieredChallengeData } from '../types/curriculum';

interface IntuitionChallengeProps {
  id: ChapterId;
  data: TieredChallengeData;
  tier: AudienceTier;
  tierLabel: string;
  solved: boolean;
  onSolve: (id: ChapterId) => void;
}

export const IntuitionChallenge: React.FC<IntuitionChallengeProps> = ({
  id,
  data,
  tier,
  tierLabel,
  solved,
  onSolve,
}) => {
  const activeQ = data.byTier[tier];
  const [selected, setSelected] = useState<number | null>(solved ? activeQ.correctIndex : null);

  // Reset choice when learner switches depth tier so they can try the new tier's question live
  useEffect(() => {
    setSelected(null);
  }, [tier]);

  const isCorrect = selected === activeQ.correctIndex;

  const handleChoose = (idx: number) => {
    setSelected(idx);
    if (idx === activeQ.correctIndex && !solved) {
      onSolve(id);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="lab-shell"
      style={{ marginTop: 40 }}
    >
      <div className="lab-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Sparkles size={15} />
          <span className="mono" style={{ fontSize: '0.72rem', letterSpacing: '0.16em' }}>
            {data.tag} · {tierLabel}
          </span>
        </div>
        {solved && (
          <span className="tag tag-solid">
            <Check size={12} /> OK
          </span>
        )}
      </div>

      <div className="lab-body">
        <h3 className="display-md" style={{ marginBottom: 18, fontSize: 'clamp(1.06rem, 1.5vw, 1.26rem)' }}>
          {activeQ.question}
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {activeQ.options.map((opt, idx) => {
            const isPicked = selected === idx;
            const showCorrect = isPicked && idx === activeQ.correctIndex;
            const showWrong = isPicked && idx !== activeQ.correctIndex;

            return (
              <button
                key={idx}
                onClick={() => handleChoose(idx)}
                style={{
                  textAlign: 'left',
                  padding: '14px 18px',
                  borderRadius: 12,
                  border: `1px solid ${
                    showCorrect
                      ? 'var(--accent)'
                      : showWrong
                      ? 'var(--border-strong)'
                      : 'var(--border)'
                  }`,
                  background: showCorrect
                    ? 'var(--accent)'
                    : showWrong
                    ? 'var(--bg-alt)'
                    : 'transparent',
                  color: showCorrect ? 'var(--accent-fg)' : 'var(--fg)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 14,
                  fontSize: '0.92rem',
                  lineHeight: 1.5,
                  transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span className="mono" style={{ fontSize: '0.72rem', opacity: showCorrect ? 0.75 : 0.45, flexShrink: 0 }}>
                    0{idx + 1}
                  </span>
                  <span>{opt}</span>
                </span>
                {showCorrect && <Check size={17} style={{ flexShrink: 0 }} />}
                {showWrong && <X size={17} style={{ flexShrink: 0, opacity: 0.6 }} />}
              </button>
            );
          })}
        </div>

        {selected !== null && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              marginTop: 16,
              padding: '14px 18px',
              borderRadius: 10,
              border: '1px solid var(--border-strong)',
              background: 'var(--bg-alt)',
              fontSize: '0.9rem',
              color: 'var(--fg-soft)',
              lineHeight: 1.62,
            }}
          >
            <strong style={{ color: 'var(--fg)', marginRight: 8 }}>{isCorrect ? '✓' : '↻'}</strong>
            {isCorrect ? data.explanationCorrect[tier] : data.explanationWrong[tier]}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};
