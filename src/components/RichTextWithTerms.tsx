import React, { useState } from 'react';
import { BookOpen, X } from 'lucide-react';
import { AudienceTier, GlossaryEntry } from '../types/curriculum';
import { LocaleBundle } from '../types/locale';

interface RichTextWithTermsProps {
  text: string;
  glossaryMap: Record<string, GlossaryEntry>;
  tier: AudienceTier;
  navLabels: LocaleBundle['nav'];
  onOpenGlossaryTerm?: (termId: string) => void;
}

// Parses [[term:id|Label]], **bold**, `code`, and *italic* cleanly in a single pass
const RICH_RE = /\[\[term:([a-z0-9-]+)\|([^\]]+)\]\]|\*\*([^*]+)\*\*|`([^`]+)`|\*([^*]+)\*/g;

export const RichTextWithTerms: React.FC<RichTextWithTermsProps> = ({
  text,
  glossaryMap,
  tier,
  navLabels,
  onOpenGlossaryTerm,
}) => {
  const [openTermId, setOpenTermId] = useState<string | null>(null);

  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  const regex = new RegExp(RICH_RE);

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    if (match[1] && match[2]) {
      const termId = match[1];
      const display = match[2];
      const entry = glossaryMap[termId];
      if (entry) {
        parts.push(
          <button
            key={`term-${termId}-${match.index}`}
            type="button"
            onClick={() => setOpenTermId((cur) => (cur === termId ? null : termId))}
            style={{
              background: 'none',
              border: 'none',
              borderBottom: '1px dashed var(--border-strong)',
              color: 'var(--fg)',
              font: 'inherit',
              fontWeight: 500,
              padding: '0 2px',
              cursor: 'pointer',
              display: 'inline',
            }}
          >
            {display}
          </button>
        );
      } else {
        parts.push(display);
      }
    } else if (match[3]) {
      parts.push(
        <strong key={`b-${match.index}`} style={{ color: 'var(--fg)', fontWeight: 600 }}>
          {match[3]}
        </strong>
      );
    } else if (match[4]) {
      parts.push(
        <code
          key={`c-${match.index}`}
          className="mono"
          style={{
            fontSize: '0.86em',
            padding: '1px 6px',
            borderRadius: 5,
            background: 'var(--bg-alt)',
            border: '1px solid var(--border)',
            color: 'var(--fg)',
          }}
        >
          {match[4]}
        </code>
      );
    } else if (match[5]) {
      parts.push(<em key={`i-${match.index}`}>{match[5]}</em>);
    }

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  const activeEntry = openTermId ? glossaryMap[openTermId] : null;

  return (
    <span style={{ position: 'relative' }}>
      {parts}
      {activeEntry && (
        <span
          style={{
            display: 'block',
            marginTop: 12,
            padding: '14px 16px',
            borderRadius: 12,
            border: '1px solid var(--border-strong)',
            background: 'var(--surface-solid)',
            color: 'var(--fg)',
            fontSize: '0.86rem',
            lineHeight: 1.55,
            boxShadow: '0 14px 36px rgba(0,0,0,0.22)',
          }}
        >
          <span
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              marginBottom: 8,
            }}
          >
            <strong className="mono" style={{ fontSize: '0.78rem', letterSpacing: '0.08em', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <BookOpen size={13} />
              {activeEntry.term}
            </strong>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              {onOpenGlossaryTerm && (
                <button
                  type="button"
                  onClick={() => onOpenGlossaryTerm(activeEntry.id)}
                  className="mono"
                  style={{
                    background: 'none',
                    border: '1px solid var(--border-strong)',
                    borderRadius: 99,
                    color: 'var(--fg)',
                    fontSize: '0.66rem',
                    padding: '2px 8px',
                    cursor: 'pointer',
                  }}
                >
                  {navLabels.glossary} →
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpenTermId(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--fg-muted)',
                  cursor: 'pointer',
                  display: 'inline-flex',
                }}
              >
                <X size={14} />
              </button>
            </span>
          </span>
          <span style={{ display: 'block', color: 'var(--fg-soft)', marginBottom: 6 }}>
            {tier === 'advanced' ? activeEntry.technical : activeEntry.simple}
          </span>
          {tier !== 'beginner' && (
            <span className="mono" style={{ display: 'block', fontSize: '0.76rem', color: 'var(--fg-muted)', marginBottom: 6 }}>
              {tier === 'advanced' ? activeEntry.simple : activeEntry.technical}
            </span>
          )}
          <span
            className="mono"
            style={{
              display: 'block',
              fontSize: '0.74rem',
              padding: '7px 10px',
              borderRadius: 8,
              background: 'var(--bg-alt)',
              border: '1px solid var(--border)',
              color: 'var(--fg)',
            }}
          >
            {navLabels.glossaryExample}: {activeEntry.microExample}
          </span>
        </span>
      )}
    </span>
  );
};
