import React from 'react';

interface BevelDividerProps {
  fromColor: string;
  toColor: string;
  direction?: 'left-cut' | 'right-cut';
}

/**
 * Sharp futuristic chamfered transition between stark-white and obsidian sections
 */
export const BevelDivider: React.FC<BevelDividerProps> = ({
  fromColor,
  toColor,
  direction = 'left-cut',
}) => {
  const points =
    direction === 'left-cut'
      ? '0,0 240,0 320,80 1440,80 1440,82 0,82'
      : '0,80 1120,80 1200,0 1440,0 1440,82 0,82';

  const topPoints =
    direction === 'left-cut'
      ? '0,0 240,0 320,80 1440,80 1440,0'
      : '0,80 1120,80 1200,0 1440,0 1440,0 0,0';

  const linePath =
    direction === 'left-cut'
      ? 'M 0 1 L 240 1 L 320 79 L 1440 79'
      : 'M 0 79 L 1120 79 L 1200 1 L 1440 1';

  return (
    <div className="bevel-divider" style={{ background: fromColor }}>
      <svg viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true">
        <polygon points={topPoints} fill={fromColor} />
        <polygon points={points} fill={toColor} />
        <path
          d={linePath}
          fill="none"
          stroke={toColor === '#050505' || toColor === '#0a0a0a' ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.12)'}
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
};
