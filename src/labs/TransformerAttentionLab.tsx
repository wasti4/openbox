import React, { useEffect, useState } from 'react';
import { LabStrings } from '../types/locale';
import { AudienceTier } from '../types/curriculum';

interface Props {
  t: LabStrings['ch03'];
  tier: AudienceTier;
}

export const TransformerAttentionLab: React.FC<Props> = ({ t, tier }) => {
  const [sentIdx, setSentIdx] = useState(0);
  const [headIdx, setHeadIdx] = useState(0);
  const [causalMask, setCausalMask] = useState(true);
  const [stageIdx, setStageIdx] = useState(2);

  const sentence = t.sentences[sentIdx] ?? t.sentences[0];
  const [activeQuery, setActiveQuery] = useState(sentence.defaultIdx);

  useEffect(() => {
    setActiveQuery(sentence.defaultIdx);
  }, [sentIdx, sentence.defaultIdx]);

  const head = sentence.heads[headIdx] ?? sentence.heads[0];
  const count = sentence.tokens.length;

  const getRawWeight = (q: number, k: number): number => {
    if (causalMask && k > q) return 0;
    const explicit = head.weights[q]?.[k];
    if (explicit !== undefined) return explicit;
    if (q === k) return 0.42;
    const dist = Math.abs(q - k);
    return Math.max(0.04, 0.22 / (dist + 0.6));
  };

  // Row-normalized probability matrix so toggling Causal Mask visibly redistributes softmax mass
  const normMatrix = Array.from({ length: count }, (_, q) => {
    const raw = Array.from({ length: count }, (_, k) => getRawWeight(q, k));
    const sum = raw.reduce((a, b) => a + b, 0) || 1;
    return raw.map((v) => v / sum);
  });

  const normRow = normMatrix[activeQuery] ?? normMatrix[0];

  const svgW = 540;
  const svgH = 140;
  const stepX = svgW / count;
  const cx = (i: number) => i * stepX + stepX / 2;

  return (
    <div className="lab-shell">
      <div className="lab-header">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {t.sentences.map((s, idx) => (
            <button key={s.id} className={`btn btn-sm ${sentIdx === idx ? 'btn-active' : 'btn-ghost'}`} onClick={() => setSentIdx(idx)}>
              0{idx + 1} · {s.label}
            </button>
          ))}
        </div>
        <button className={`btn btn-sm ${causalMask ? 'btn-active' : 'btn-ghost'}`} onClick={() => setCausalMask((c) => !c)}>
          {t.causalMask}: {causalMask ? 'ON' : 'OFF'}
        </button>
      </div>

      <div className="lab-body">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 18, alignItems: 'center' }}>
          <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--fg-muted)', marginRight: 6 }}>{t.headLabel}:</span>
          {sentence.heads.map((h, idx) => (
            <button key={h.name} className={`btn btn-sm ${headIdx === idx ? 'btn-active' : 'btn-ghost'}`} onClick={() => setHeadIdx(idx)}>
              {h.name}
            </button>
          ))}
        </div>

        <div className="grid-2" style={{ alignItems: 'start' }}>
          {/* Left: Interactive N x N Q*K^T Heatmap Matrix */}
          <div className="glass-card" style={{ padding: 16 }}>
            <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--fg-muted)', marginBottom: 10 }}>
              Q × Kᵀ ATTENTION MATRIX {tier === 'advanced' ? '· softmax(QKᵀ/√d_k + M)' : ''}
            </div>
            <div style={{ overflowX: 'auto' }}>
              <div style={{ display: 'grid', gridTemplateColumns: `64px repeat(${count}, minmax(24px, 1fr))`, gap: 3, minWidth: 320 }}>
                <div />
                {sentence.tokens.map((tok, k) => (
                  <div key={`col-${k}`} className="mono" style={{ fontSize: '0.6rem', textAlign: 'center', color: 'var(--fg-muted)', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {tok.slice(0, 4)}
                  </div>
                ))}

                {sentence.tokens.map((tok, q) => (
                  <React.Fragment key={`row-${q}`}>
                    <button
                      onClick={() => setActiveQuery(q)}
                      className="mono"
                      style={{
                        textAlign: 'right',
                        paddingRight: 6,
                        background: 'none',
                        border: 'none',
                        fontSize: '0.68rem',
                        fontWeight: q === activeQuery ? 700 : 400,
                        color: q === activeQuery ? 'var(--fg)' : 'var(--fg-muted)',
                        cursor: 'pointer',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {tok}
                    </button>
                    {sentence.tokens.map((_, k) => {
                      const masked = causalMask && k > q;
                      const w = normMatrix[q][k];
                      const isRow = q === activeQuery;
                      return (
                        <div
                          key={`cell-${q}-${k}`}
                          onMouseEnter={() => setActiveQuery(q)}
                          onClick={() => setActiveQuery(q)}
                          title={`${sentence.tokens[q]} → ${sentence.tokens[k]}: ${masked ? 'MASKED (−∞)' : w.toFixed(2)}`}
                          style={{
                            aspectRatio: '1 / 1',
                            borderRadius: 4,
                            cursor: 'pointer',
                            border: isRow ? '1px solid var(--fg)' : '1px solid var(--border)',
                            background: masked
                              ? 'repeating-linear-gradient(45deg, rgba(8,8,8,0.08), rgba(8,8,8,0.08) 3px, transparent 3px, transparent 6px)'
                              : `rgba(8,8,8,${Math.min(0.95, 0.05 + w * 1.45).toFixed(2)})`,
                            transition: 'all 0.16s ease',
                          }}
                        />
                      );
                    })}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Live Token Flow Filaments */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ borderRadius: 14, border: '1px solid var(--border-strong)', background: '#ffffff', padding: '14px 12px' }}>
              <svg viewBox={`0 0 ${svgW} ${svgH}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
                {normRow.map((w, k) => {
                  if (k === activeQuery || w < 0.04) return null;
                  const x1 = cx(activeQuery);
                  const x2 = cx(k);
                  const peak = Math.max(14, svgH - 18 - Math.abs(x2 - x1) * 0.34);
                  const mid = (x1 + x2) / 2;
                  return (
                    <g key={k}>
                      <path
                        d={`M ${x1} ${svgH - 8} Q ${mid} ${peak} ${x2} ${svgH - 8}`}
                        fill="none"
                        stroke={`rgba(8,8,8,${Math.min(0.95, w * 2.1).toFixed(2)})`}
                        strokeWidth={1 + w * 7}
                        strokeLinecap="round"
                      />
                      {w > 0.14 && (
                        <text x={mid} y={peak + 14} textAnchor="middle" fill="#080808" fontSize={10} fontFamily="JetBrains Mono" fontWeight={700}>
                          {w.toFixed(2)}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>

              <div style={{ display: 'grid', gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))`, gap: 4 }}>
                {sentence.tokens.map((tok, i) => {
                  const isQ = i === activeQuery;
                  const isMasked = causalMask && i > activeQuery;
                  return (
                    <button
                      key={i}
                      onMouseEnter={() => setActiveQuery(i)}
                      onClick={() => setActiveQuery(i)}
                      style={{
                        padding: '8px 2px',
                        borderRadius: 6,
                        border: `1px solid ${isQ ? '#080808' : 'rgba(8,8,8,0.16)'}`,
                        background: isQ ? '#080808' : isMasked ? 'rgba(8,8,8,0.04)' : `rgba(8,8,8,${Math.min(0.25, normRow[i] * 0.7).toFixed(2)})`,
                        color: isQ ? '#ffffff' : isMasked ? '#999' : '#080808',
                        fontSize: '0.74rem',
                        fontWeight: isQ ? 700 : 500,
                        cursor: 'pointer',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {tok}
                    </button>
                  );
                })}
              </div>
            </div>

            <p style={{ fontSize: '0.88rem', color: 'var(--fg-soft)', lineHeight: 1.55 }}>{sentence.insight}</p>

            {/* Post-Training Alignment Stage Comparator */}
            <div className="glass-card" style={{ padding: 14 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--fg-muted)' }}>{t.stageLabel}</span>
                <div style={{ display: 'flex', gap: 5 }}>
                  {t.stages.map((st, idx) => (
                    <button key={st} className={`btn btn-sm ${stageIdx === idx ? 'btn-active' : 'btn-ghost'}`} onClick={() => setStageIdx(idx)}>
                      {st}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mono" style={{ fontSize: '0.78rem', padding: '10px 12px', borderRadius: 8, background: 'var(--bg-alt)', color: 'var(--fg)', lineHeight: 1.55 }}>
                {t.stageOutputs[stageIdx]}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
