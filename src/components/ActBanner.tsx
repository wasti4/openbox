import React from 'react';
import { motion } from 'framer-motion';

interface ActBannerProps {
  roman: string;
  title: string;
  subtitle: string;
}

export const ActBanner: React.FC<ActBannerProps> = ({ roman, title, subtitle }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      style={{
        padding: '28px 0 36px',
        marginBottom: 42,
        borderBottom: '1px solid var(--border-strong)',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        gap: 16,
      }}
    >
      <div>
        <div
          className="mono"
          style={{
            fontSize: '0.74rem',
            letterSpacing: '0.26em',
            color: 'var(--fg-muted)',
            marginBottom: 8,
          }}
        >
          {roman} //
        </div>
        <div className="display-md" style={{ fontWeight: 700, letterSpacing: '-0.02em', textTransform: 'uppercase' }}>
          {title}
        </div>
      </div>
      <p style={{ maxWidth: '46ch', fontSize: '0.9rem', color: 'var(--fg-muted)', lineHeight: 1.55 }}>
        {subtitle}
      </p>
    </motion.div>
  );
};
