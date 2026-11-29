import React, { useMemo, useState } from 'react';
import { CheckCircle2, AlertTriangle, Search } from 'lucide-react';
import { LabStrings } from '../types/locale';
import { AudienceTier } from '../types/curriculum';

interface Props {
  t: LabStrings['ch06'];
  tier: AudienceTier;
}

export const HybridRagLab: React.FC<Props> = ({ t, tier }) => {
  const [queryIdx, setQueryIdx] = useState(0);
  const [modeIdx, setModeIdx] = useState(3); // 0=BM25, 1=Dense, 2=Hybrid RRF, 3=Hybrid+Rerank
  const [chunkSize, setChunkSize] = useState(400);
  const [overlap, setOverlap] = useState(60);

  const query = t.queries[queryIdx] ?? t.queries[0];
  // Expected target chunk index per query: query 0 -> C2 (idx 1), query 1 -> C4 (idx 3), query 2 -> C5 (idx 4)
  const targetIdx = queryIdx === 0 ? 1 : queryIdx === 1 ? 3 : 4;

  // Compute chunk geometry penalty when chunks are way too tiny (<220) or overlap is 0 on boundary table query
  const chunkPenalty = (chunkSize < 220 ? 0.22 : 0) + (queryIdx === 2 && overlap < 25 ? 0.18 : 0);

  const ranked = useMemo(() => {
    const items = t.chunks.map((c, idx) => {
      const bm = c.bm25[queryIdx] ?? 0.1;
      const dn = c.dense[queryIdx] ?? 0.1;
      const rr = c.rerank[queryIdx] ?? 0.1;

      let score = 0;
      if (modeIdx === 0) score = bm;
      else if (modeIdx === 1) score = dn;
      else if (modeIdx === 2) score = bm * 0.48 + dn * 0.52;
      else score = (bm * 0.2 + dn * 0.2 + rr * 0.6);

      if (idx === targetIdx) score = Math.max(0.08, score - chunkPenalty);
      return { ...c, idx, bm, dn, rr, score };
    });
    return items.sort((a, b) => b.score - a.score);
  }, [t.chunks, queryIdx, modeIdx, targetIdx, chunkPenalty]);

  const top1IsCorrect = ranked[0]?.idx === targetIdx;
  const inTop3 = ranked.slice(0, 3).some((r) => r.idx === targetIdx);
  const recallPct = top1IsCorrect ? 100 : inTop3 ? 67 : 0;
  const hallucinationRisk = top1IsCorrect ? (modeIdx === 3 ? 3 : 9) : inTop3 ? 42 : 84;

  return (
    <div className="lab-shell">
      <div className="lab-header">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {t.queries.map((q, idx) => (
            <button key={q.id} className={`btn btn-sm ${queryIdx === idx ? 'btn-active' : 'btn-ghost'}`} onClick={() => setQueryIdx(idx)}>
              0{idx + 1} · {q.type}
            </button>
          ))}
        </div>
        <span className={`tag ${top1IsCorrect ? 'tag-solid' : ''}`}>
          {top1IsCorrect ? <CheckCircle2 size={12} /> : <AlertTriangle size={12} />}
          {top1IsCorrect ? t.groundedTag : t.hallucinatedTag}
        </span>
      </div>

      <div className="lab-body">
        {/* Active Query Strip */}
        <div className="glass-card" style={{ padding: '12px 16px', marginBottom: 18, display: 'flex', alignItems: 'center', gap: 10 }}>
          <Search size={15} />
          <strong style={{ fontSize: '0.94rem' }}>{query.text}</strong>
        </div>

        {/* Retrieval Engine Mode Switcher + Chunk Sliders */}
        <div className="grid-2" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--fg-muted)' }}>{t.modeLabel}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {t.modes.map((m, idx) => (
                <button key={m} className={`btn btn-sm ${modeIdx === idx ? 'btn-active' : 'btn-ghost'}`} onClick={() => setModeIdx(idx)}>
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="glass-card" style={{ padding: '12px 16px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 5 }}>
                <span>{t.chunkSize}</span>
                <span className="mono">{chunkSize}</span>
              </div>
              <input type="range" className="mono-slider" min={120} max={800} step={40} value={chunkSize} onChange={(e) => setChunkSize(parseInt(e.target.value, 10))} />
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 5 }}>
                <span>{t.overlap}</span>
                <span className="mono">{overlap}</span>
              </div>
              <input type="range" className="mono-slider" min={0} max={120} step={10} value={overlap} onChange={(e) => setOverlap(parseInt(e.target.value, 10))} />
            </div>
          </div>
        </div>

        {/* Visual Chunking Ribbon with Overlap Bands */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--fg-muted)' }}>{t.docRibbonTitle}</span>
            {chunkPenalty > 0 && (
              <span className="mono" style={{ fontSize: '0.68rem', fontWeight: 700, padding: '2px 8px', borderRadius: 99, background: '#080808', color: '#ffffff' }}>
                ⚠ CHUNK BOUNDARY PENALTY (−{Math.round(chunkPenalty * 100)}%)
              </span>
            )}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: Math.max(0, 8 - Math.floor(overlap / 20)) }}>
            {t.chunks.map((c, idx) => {
              const isWinner = ranked[0]?.idx === idx;
              const isTrueTarget = idx === targetIdx;
              return (
                <div
                  key={c.id}
                  style={{
                    padding: '10px 10px',
                    borderRadius: 8,
                    border: `1.5px solid ${isWinner ? '#080808' : 'var(--border)'}`,
                    background: isWinner ? '#080808' : 'var(--surface-solid)',
                    color: isWinner ? '#ffffff' : 'var(--fg)',
                    position: 'relative',
                    transition: 'all 0.25s ease',
                  }}
                >
                  <div className="mono" style={{ fontSize: '0.66rem', fontWeight: 700, display: 'flex', justifyContent: 'space-between' }}>
                    <span>{c.id} · {c.tag}</span>
                    {isTrueTarget && <span>★</span>}
                  </div>
                  <div style={{ fontSize: '0.72rem', opacity: 0.78, marginTop: 4, lineHeight: 1.35, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                    {c.preview}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Ranked Results Funnel + Grounded Generation Output */}
        <div className="grid-2">
          <div className="glass-card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--fg-muted)' }}>
                RANKING PIPELINE {tier === 'advanced' ? '· RRF(d)=Σ 1/(60+r)' : ''}
              </span>
              <span className="mono" style={{ fontSize: '0.72rem', fontWeight: 700 }}>{t.recallMetric}: {recallPct}%</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              {ranked.map((item, rank) => (
                <div key={item.id} style={{ display: 'grid', gridTemplateColumns: '28px 94px 1fr 44px', alignItems: 'center', gap: 8 }}>
                  <span className="mono" style={{ fontSize: '0.72rem', fontWeight: 700 }}>#{rank + 1}</span>
                  <span className="mono" style={{ fontSize: '0.72rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {item.id} {item.idx === targetIdx ? '★' : ''}
                  </span>
                  <div style={{ height: 9, background: 'var(--bg-alt)', borderRadius: 99, overflow: 'hidden' }}>
                    <div style={{ width: `${Math.round(item.score * 100)}%`, height: '100%', background: rank === 0 ? '#080808' : 'rgba(8,8,8,0.42)', transition: 'width 0.3s ease' }} />
                  </div>
                  <span className="mono" style={{ fontSize: '0.72rem', textAlign: 'right' }}>{item.score.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>

          <div
            className="glass-card"
            style={{
              padding: 18,
              background: top1IsCorrect ? '#080808' : 'var(--surface-solid)',
              color: top1IsCorrect ? '#ffffff' : 'var(--fg)',
              borderColor: '#080808',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 14,
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <span className="mono" style={{ fontSize: '0.68rem', letterSpacing: '0.12em', opacity: 0.72 }}>
                  {top1IsCorrect ? t.groundedTag : t.hallucinatedTag}
                </span>
                <span className="mono" style={{ fontSize: '0.74rem', fontWeight: 700 }}>
                  {t.hallucinationRisk}: {hallucinationRisk}%
                </span>
              </div>
              <p style={{ fontSize: '0.92rem', lineHeight: 1.62 }}>
                {top1IsCorrect ? query.answerGrounded : query.answerHallucinated}
              </p>
            </div>
            <div className="mono" style={{ fontSize: '0.7rem', opacity: 0.65 }}>
              TOP-1 CONTEXT FED TO LLM: [{ranked[0]?.id} · {ranked[0]?.tag}]
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
