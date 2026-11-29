import React, { useEffect, useState } from 'react';
import { Play, Check, X, AlertTriangle } from 'lucide-react';
import { LabStrings } from '../types/locale';
import { AudienceTier } from '../types/curriculum';

interface Props {
  t: LabStrings['ch11'];
  tier: AudienceTier;
}

// 12-case pass/fail ground-truth matrices per candidate build
const MATRIX: Record<string, boolean[]> = {
  v1: [true, true, false, true, true, false, true, false, true, false, true, true],       // 8/12 (67%)
  v2: [false, false, false, true, false, false, false, false, true, true, true, true],    // 5/12 (42% — 4 exact regressions vs v1!)
  cheap: [true, false, true, true, false, false, false, false, false, true, true, false],  // 5/12 (42%)
  v3: [true, true, true, true, true, true, true, true, true, true, true, true],           // 12/12 (100%)
};

export const EvalMatrixLab: React.FC<Props> = ({ t, tier }) => {
  const [candIdx, setCandIdx] = useState(1); // Start on v2 "Friendlier Prompt" to expose silent regressions!
  const [judgeBias, setJudgeBias] = useState(false);
  const [revealedCount, setRevealedCount] = useState(12);
  const [stepP, setStepP] = useState(0.9);
  const [stepsK, setStepsK] = useState(10);

  const cand = t.candidates[candIdx] ?? t.candidates[0];
  const baseResults = MATRIX.v1;
  const trueResults = MATRIX[cand.id] ?? MATRIX.v1;

  // Simulated verbosity bias fools a naive 1-10 LLM judge on 2 cases of v2!
  const displayedResults = trueResults.map((ok, i) => (judgeBias && cand.id === 'v2' && (i === 4 || i === 7) ? true : ok));

  useEffect(() => {
    if (revealedCount >= 12) return;
    const id = window.setTimeout(() => setRevealedCount((c) => c + 1), 85);
    return () => window.clearTimeout(id);
  }, [revealedCount]);

  const runSuite = () => setRevealedCount(0);

  const passCount = displayedResults.slice(0, revealedCount).filter(Boolean).length;
  const passPct = Math.round((passCount / 12) * 100);
  const regressions = displayedResults.filter((ok, i) => baseResults[i] && !ok).length;

  // pass@k vs pass^k compounding math
  const passAtK = 1 - Math.pow(1 - stepP, stepsK);
  const passPowK = Math.pow(stepP, stepsK);

  const plotPts = Array.from({ length: 20 }, (_, idx) => {
    const k = idx + 1;
    const x = 22 + (idx / 19) * 238;
    const yAt = 112 - (1 - Math.pow(1 - stepP, k)) * 92;
    const yPow = 112 - Math.pow(stepP, k) * 92;
    return { k, x, yAt, yPow };
  });
  const pathAt = plotPts.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.yAt.toFixed(1)}`).join(' ');
  const pathPow = plotPts.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.yPow.toFixed(1)}`).join(' ');
  const markerPt = plotPts[Math.min(19, Math.max(0, stepsK - 1))];

  return (
    <div className="lab-shell">
      <div className="lab-header">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {t.candidates.map((c, idx) => (
            <button
              key={c.id}
              className={`btn btn-sm ${candIdx === idx ? 'btn-active' : 'btn-ghost'}`}
              onClick={() => {
                setCandIdx(idx);
                setRevealedCount(0);
              }}
            >
              {c.name}
            </button>
          ))}
        </div>
        <button className="btn btn-primary btn-sm" onClick={runSuite}>
          <Play size={13} />
          {t.runSuiteBtn}
        </button>
      </div>

      <div className="lab-body grid-split">
        {/* Left: 12-Case Regression Matrix */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: '0.88rem', color: 'var(--fg-soft)' }}>{cand.desc}</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <span className="tag tag-solid">{t.passRate}: {passPct}%</span>
              <span className="tag">{t.regressions}: {regressions}</span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))', gap: 8 }}>
            {t.caseNames.map((name, idx) => {
              const ready = idx < revealedCount;
              const ok = displayedResults[idx];
              const isReg = ready && baseResults[idx] && !ok;
              return (
                <div
                  key={name}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 10,
                    border: `1px solid ${!ready ? 'var(--border)' : ok ? 'rgba(255,255,255,0.34)' : '#ffffff'}`,
                    background: !ready ? 'var(--bg-alt)' : ok ? 'rgba(255,255,255,0.06)' : '#ffffff',
                    color: !ready ? 'var(--fg-muted)' : ok ? '#ffffff' : '#050505',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    fontSize: '0.76rem',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: isReg ? 700 : 500 }}>
                    {name}
                  </span>
                  {ready && (ok ? <Check size={14} style={{ flexShrink: 0 }} /> : <X size={14} style={{ flexShrink: 0 }} />)}
                </div>
              );
            })}
          </div>

          <button
            className={`btn btn-sm ${judgeBias ? 'btn-active' : 'btn-ghost'}`}
            style={{ justifyContent: 'space-between' }}
            onClick={() => setJudgeBias((b) => !b)}
          >
            <span>{t.judgeBiasToggle}</span>
            <span className="mono">{judgeBias ? 'BIASED' : 'BINARY'}</span>
          </button>

          <div
            className="mono"
            style={{
              padding: '10px 14px',
              borderRadius: 10,
              background: judgeBias ? '#ffffff' : 'var(--bg-alt)',
              color: judgeBias ? '#050505' : 'var(--fg-soft)',
              border: '1px solid var(--border-strong)',
              fontSize: '0.74rem',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            {judgeBias && <AlertTriangle size={14} />}
            {judgeBias ? t.judgeBiasWarn : t.judgeRubricOk}
          </div>
        </div>

        {/* Right: Interactive pass@k vs pass^k Curve */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--fg-muted)', letterSpacing: '0.1em' }}>
            {t.curveTitle}
          </div>

          <svg viewBox="0 0 280 132" style={{ width: '100%', height: 'auto', display: 'block', background: '#050505', borderRadius: 10, border: '1px solid var(--border)' }}>
            <line x1={22} y1={112} x2={264} y2={112} stroke="rgba(255,255,255,0.22)" />
            <line x1={22} y1={20} x2={22} y2={112} stroke="rgba(255,255,255,0.22)" />
            {/* Vertical marker at k */}
            <line x1={markerPt.x} y1={20} x2={markerPt.x} y2={112} stroke="rgba(255,255,255,0.25)" strokeDasharray="3 4" />
            {/* pass@k (dashed upper curve) */}
            <path d={pathAt} fill="none" stroke="rgba(255,255,255,0.58)" strokeWidth={1.8} strokeDasharray="5 4" />
            {/* pass^k (solid bold decaying curve) */}
            <path d={pathPow} fill="none" stroke="#ffffff" strokeWidth={2.6} />

            <circle cx={markerPt.x} cy={markerPt.yAt} r={4} fill="#888" stroke="#fff" strokeWidth={1.5} />
            <circle cx={markerPt.x} cy={markerPt.yPow} r={5} fill="#ffffff" />

            <text x={26} y={16} fill="#999" fontSize={8} fontFamily="JetBrains Mono">100%</text>
            <text x={24} y={125} fill="#888" fontSize={8} fontFamily="JetBrains Mono">k=1</text>
            <text x={242} y={125} fill="#888" fontSize={8} fontFamily="JetBrains Mono">k=20</text>
          </svg>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: 6 }}>
              <span>{t.stepReliability}</span>
              <span className="mono" style={{ fontWeight: 700 }}>{Math.round(stepP * 100)}%</span>
            </div>
            <input type="range" className="mono-slider" min={0.5} max={0.99} step={0.01} value={stepP} onChange={(e) => setStepP(parseFloat(e.target.value))} />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: 6 }}>
              <span>{t.stepsCount}</span>
              <span className="mono" style={{ fontWeight: 700 }}>k = {stepsK}</span>
            </div>
            <input type="range" className="mono-slider" min={1} max={20} step={1} value={stepsK} onChange={(e) => setStepsK(parseInt(e.target.value, 10))} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div style={{ padding: '10px 12px', borderRadius: 8, background: 'var(--bg-alt)', border: '1px solid var(--border)' }}>
              <div className="mono" style={{ fontSize: '0.62rem', color: 'var(--fg-muted)' }}>{t.passAtKLabel}</div>
              <div className="mono" style={{ fontSize: '1.35rem', fontWeight: 700, marginTop: 3 }}>{(passAtK * 100).toFixed(1)}%</div>
            </div>
            <div style={{ padding: '10px 12px', borderRadius: 8, background: '#ffffff', color: '#050505' }}>
              <div className="mono" style={{ fontSize: '0.62rem', opacity: 0.7 }}>{t.passPowKLabel}</div>
              <div className="mono" style={{ fontSize: '1.35rem', fontWeight: 700, marginTop: 3 }}>{(passPowK * 100).toFixed(1)}%</div>
            </div>
          </div>

          {tier === 'advanced' && (
            <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--fg-muted)' }}>
              pass@{stepsK} = 1−(1−{stepP.toFixed(2)})^{stepsK} · pass^{stepsK} = {stepP.toFixed(2)}^{stepsK}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
