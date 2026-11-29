import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Database, ShieldCheck, Sliders } from 'lucide-react';
import { LabStrings } from '../types/locale';
import { AudienceTier } from '../types/curriculum';
import { startManagedCanvasLoop } from '../utils/canvasLoop';

interface Props {
  t: LabStrings['ch14'];
  tier: AudienceTier;
}

export const MemoryArchitectureLab: React.FC<Props> = ({ t }) => {
  const [tab, setTab] = useState<'memory' | 'matrix'>('memory');
  const [sessionIdx, setSessionIdx] = useState<number>(1);
  const [injectPoison, setInjectPoison] = useState<boolean>(true);
  const [verifyGate, setVerifyGate] = useState<boolean>(true);
  const [piiVault, setPiiVault] = useState<boolean>(true);

  const [selectedConstraints, setSelectedConstraints] = useState<string[]>(['facts', 'actions']);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const poisonedActive = injectPoison && !verifyGate && sessionIdx >= 1;

  // Visibility-managed 3-Tier Memory Architecture Canvas
  useEffect(() => {
    if (tab !== 'memory') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = (timeMs: number) => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#060606';
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;

      // Center Session Agent Node
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx, cy, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#050505';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`SESS 0${sessionIdx + 1}`, cx, cy + 4);

      const tiersPos: [number, number][] = [
        [w * 0.18, h * 0.25],
        [w * 0.82, h * 0.25],
        [w * 0.18, h * 0.77],
        [w * 0.82, h * 0.77],
      ];

      tiersPos.forEach(([tx, ty], i) => {
        const isSemantic = i === 2;
        const isCompromised = isSemantic && poisonedActive;

        // Wire between Session and Memory Tier
        ctx.save();
        if (isCompromised) ctx.setLineDash([5, 4]);
        ctx.strokeStyle = isCompromised ? 'rgba(255,255,255,0.75)' : 'rgba(255,255,255,0.25)';
        ctx.lineWidth = isCompromised ? 2 : 1.4;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        ctx.restore();

        // Moving data packet
        const u = ((timeMs * 0.0007 + i * 0.23) % 1);
        const px = cx + (tx - cx) * u;
        const py = cy + (ty - cy) * u;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(px, py, 3.2, 0, Math.PI * 2);
        ctx.fill();

        // Memory Store Box
        const bw = 166;
        const bh = 44;
        ctx.fillStyle = isCompromised ? '#ffffff' : '#101010';
        ctx.strokeStyle = isCompromised ? '#ffffff' : 'rgba(255,255,255,0.28)';
        ctx.lineWidth = 1.3;
        ctx.fillRect(tx - bw * 0.5, ty - bh * 0.5, bw, bh);
        ctx.strokeRect(tx - bw * 0.5, ty - bh * 0.5, bw, bh);

        ctx.fillStyle = isCompromised ? '#050505' : '#f4f4f4';
        ctx.font = '600 9.5px "JetBrains Mono", monospace';
        ctx.fillText(t.memTiers[i] ?? '', tx, ty + 3);
      });

      // Verification Gate Shield ring when active
      if (verifyGate) {
        const r = 44 + Math.sin(timeMs * 0.004) * 2;
        ctx.strokeStyle = 'rgba(255,255,255,0.5)';
        ctx.setLineDash([4, 6]);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.textAlign = 'left';
    };

    return startManagedCanvasLoop(canvas, render);
  }, [tab, sessionIdx, poisonedActive, verifyGate, t.memTiers]);

  const rawSample = 'Customer Olga (olga@acme.io, apiKey=sk-live-9482fA, db=pg-prod-eu)';
  const outboundSample = piiVault
    ? 'Customer [USER_418] ([REDACTED_EMAIL], apiKey=[REDACTED_KEY], db=pg-prod-eu)'
    : rawSample;

  const rankedArchitectures = useMemo(() => {
    const active = selectedConstraints;
    return t.archOptions
      .map((arch) => {
        let score = 20;
        for (const c of active) {
          score += arch.weights[c] ?? 0;
        }
        const pct = Math.min(99, Math.max(12, Math.round(score)));
        return { ...arch, pct };
      })
      .sort((a, b) => b.pct - a.pct);
  }, [selectedConstraints, t.archOptions]);

  const toggleConstraint = (id: string) => {
    setSelectedConstraints((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="lab-shell">
      <div className="lab-header">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button className={`btn btn-sm ${tab === 'memory' ? 'btn-active' : 'btn-ghost'}`} onClick={() => setTab('memory')}>
            <Database size={13} />
            01 · {t.tabMemory}
          </button>
          <button className={`btn btn-sm ${tab === 'matrix' ? 'btn-active' : 'btn-ghost'}`} onClick={() => setTab('matrix')}>
            <Sliders size={13} />
            02 · {t.tabMatrix}
          </button>
        </div>
        <span className={`tag ${piiVault ? 'tag-solid' : ''}`}>
          <ShieldCheck size={12} />
          {piiVault ? 'PII REDACTION ON' : 'RAW PII EXPOSED'}
        </span>
      </div>

      {tab === 'memory' ? (
        <div className="lab-body grid-split">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
              <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--fg-muted)' }}>{t.sessionLabel}:</span>
              {t.sessions.map((s, idx) => (
                <button
                  key={s}
                  className={`btn btn-sm ${sessionIdx === idx ? 'btn-active' : 'btn-ghost'}`}
                  onClick={() => setSessionIdx(idx)}
                >
                  {s}
                </button>
              ))}
            </div>

            <div style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid var(--border-strong)', background: '#060606' }}>
              <canvas ref={canvasRef} width={580} height={270} style={{ width: '100%', height: 'auto', display: 'block' }} />
            </div>

            {poisonedActive ? (
              <div className="mono" style={{ padding: '10px 14px', borderRadius: 10, background: '#ffffff', color: '#050505', fontSize: '0.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                <AlertTriangle size={15} />
                {t.poisonWarn}
              </div>
            ) : (
              <div className="mono" style={{ fontSize: '0.73rem', color: 'var(--fg-muted)' }}>{t.cleanMemNote}</div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 14 }}>
              <button
                className={`btn btn-sm ${injectPoison ? 'btn-active' : 'btn-ghost'}`}
                style={{ justifyContent: 'space-between', textAlign: 'left', width: '100%' }}
                onClick={() => setInjectPoison((v) => !v)}
              >
                <span>{t.poisonToggle}</span>
                <span className="mono" style={{ flexShrink: 0 }}>{injectPoison ? 'ON' : 'OFF'}</span>
              </button>
              <button
                className={`btn btn-sm ${verifyGate ? 'btn-active' : 'btn-ghost'}`}
                style={{ justifyContent: 'space-between', textAlign: 'left', width: '100%' }}
                onClick={() => setVerifyGate((v) => !v)}
              >
                <span>{t.verifyGateToggle}</span>
                <span className="mono" style={{ flexShrink: 0 }}>{verifyGate ? 'ON' : 'OFF'}</span>
              </button>
              <button
                className={`btn btn-sm ${piiVault ? 'btn-active' : 'btn-ghost'}`}
                style={{ justifyContent: 'space-between', textAlign: 'left', width: '100%' }}
                onClick={() => setPiiVault((v) => !v)}
              >
                <span>{t.piiVaultToggle}</span>
                <span className="mono" style={{ flexShrink: 0 }}>{piiVault ? 'ON' : 'OFF'}</span>
              </button>
            </div>

            <div className="glass-card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="mono" style={{ fontSize: '0.66rem', color: 'var(--fg-muted)' }}>{t.rawPayloadLbl}</div>
              <pre className="mono" style={{ background: '#050505', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 10px', fontSize: '0.72rem', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', color: '#bbb' }}>
                {rawSample}
              </pre>
              <div className="mono" style={{ fontSize: '0.66rem', color: 'var(--fg-muted)', marginTop: 4 }}>{t.outboundPayloadLbl}</div>
              <pre className="mono" style={{ background: piiVault ? '#ffffff' : '#050505', color: piiVault ? '#050505' : '#ffcccc', border: '1px solid var(--border-strong)', borderRadius: 8, padding: '8px 10px', fontSize: '0.72rem', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', fontWeight: 600 }}>
                {outboundSample}
              </pre>
            </div>
          </div>
        </div>
      ) : (
        <div className="lab-body grid-split">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--fg-muted)', marginBottom: 4 }}>
              {t.constraintsTitle}
            </div>
            {t.constraints.map((c) => {
              const on = selectedConstraints.includes(c.id);
              return (
                <button
                  key={c.id}
                  onClick={() => toggleConstraint(c.id)}
                  style={{
                    textAlign: 'left',
                    padding: '12px 14px',
                    borderRadius: 12,
                    border: `1px solid ${on ? 'var(--accent)' : 'var(--border)'}`,
                    background: on ? 'var(--accent)' : 'var(--bg-alt)',
                    color: on ? 'var(--accent-fg)' : 'var(--fg)',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{on ? '✓ ' : '+ '}{c.label}</div>
                  <div style={{ fontSize: '0.76rem', opacity: 0.78, marginTop: 3 }}>{c.desc}</div>
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--fg-muted)', marginBottom: 4 }}>
              {t.recommendationsTitle}
            </div>
            {rankedArchitectures.map((item, idx) => (
              <div
                key={item.id}
                className="glass-card"
                style={{
                  padding: '13px 16px',
                  borderColor: idx === 0 ? 'var(--accent)' : 'var(--border)',
                  background: idx === 0 ? 'var(--surface-solid)' : 'var(--bg-alt)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <strong style={{ fontSize: '0.92rem' }}>
                    {idx === 0 ? '★ ' : ''}{item.name}
                  </strong>
                  <span className={`tag ${idx === 0 ? 'tag-solid' : ''}`}>{item.pct}% FIT</span>
                </div>
                <div style={{ height: 5, borderRadius: 99, background: 'var(--border)', overflow: 'hidden', marginBottom: 8 }}>
                  <div style={{ width: `${item.pct}%`, height: '100%', background: 'var(--accent)', transition: 'width 0.25s ease' }} />
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--fg-soft)', lineHeight: 1.48 }}>{item.summary}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
