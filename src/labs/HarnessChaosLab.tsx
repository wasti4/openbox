import React, { useEffect, useRef, useState } from 'react';
import { ShieldCheck, ShieldAlert, Play, Layers, ZapOff } from 'lucide-react';
import { LabStrings } from '../types/locale';
import { AudienceTier } from '../types/curriculum';
import { startManagedCanvasLoop } from '../utils/canvasLoop';

interface Props {
  t: LabStrings['ch10'];
  tier: AudienceTier;
}

const RADII = [52, 74, 96, 118, 140, 162];

export const HarnessChaosLab: React.FC<Props> = ({ t }) => {
  const [enabled, setEnabled] = useState<Record<string, boolean>>({
    policy: true,
    schema: true,
    sandbox: true,
    context: true,
    loop: true,
    verify: true,
  });
  const [probeIdx, setProbeIdx] = useState(0);
  const [testRun, setTestRun] = useState<{ passed: boolean; breachedLayer?: string; firedAt: number } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const probe = t.probes[probeIdx] ?? t.probes[0];

  const toggleLayer = (id: string) => {
    setEnabled((p) => ({ ...p, [id]: !p[id] }));
    setTestRun(null);
  };

  const setAll = (val: boolean) => {
    const next: Record<string, boolean> = {};
    t.layers.forEach((l) => { next[l.id] = val; });
    setEnabled(next);
    setTestRun(null);
  };

  const fireProbe = () => {
    const missing = probe.critical.find((cid) => !enabled[cid]);
    setTestRun({
      passed: !missing,
      breachedLayer: missing,
      firedAt: performance.now(),
    });
  };

  const activeCount = Object.values(enabled).filter(Boolean).length;
  const resilience = Math.round(20 + (activeCount / t.layers.length) * 78);

  const result = testRun
    ? testRun.passed
      ? { passed: true as const, breachedLayer: undefined as string | undefined, ...probe.pass }
      : {
          passed: false as const,
          breachedLayer: testRun.breachedLayer,
          ...(probe.failMap[testRun.breachedLayer ?? ''] ?? probe.pass),
        }
    : null;

  // Visibility-managed Orbital Shield Chamber Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cachedBg = ctx.createRadialGradient(
      canvas.width * 0.5,
      canvas.height * 0.5,
      16,
      canvas.width * 0.5,
      canvas.height * 0.5,
      canvas.width * 0.56
    );
    cachedBg.addColorStop(0, '#161616');
    cachedBg.addColorStop(1, '#050505');

    const render = (now: number) => {
      const w = canvas.width;
      const h = canvas.height;
      const cx = w * 0.5;
      const cy = h * 0.5;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = cachedBg;
      ctx.fillRect(0, 0, w, h);

      // Crosshairs
      ctx.strokeStyle = 'rgba(255,255,255,0.05)';
      ctx.setLineDash([3, 5]);
      ctx.beginPath();
      ctx.moveTo(cx, 12);
      ctx.lineTo(cx, h - 12);
      ctx.moveTo(12, cy);
      ctx.lineTo(w - 12, cy);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw 6 counter-rotating shield rings
      t.layers.forEach((layer, idx) => {
        const r = RADII[idx];
        const isOn = !!enabled[layer.id];
        const isBreached = result?.breachedLayer === layer.id;
        const rot = now * 0.00028 * (idx % 2 === 0 ? 1 : -1) * (1 + idx * 0.08);

        ctx.save();
        if (!isOn) {
          ctx.setLineDash([5, 8]);
          ctx.strokeStyle = isBreached ? 'rgba(255,255,255,0.65)' : 'rgba(255,255,255,0.12)';
          ctx.lineWidth = isBreached ? 2 : 1;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          const segs = 4;
          ctx.strokeStyle = `rgba(255,255,255,${(0.28 + idx * 0.1).toFixed(2)})`;
          ctx.lineWidth = 1.9;
          for (let s = 0; s < segs; s++) {
            const a0 = rot + (s * Math.PI * 2) / segs + 0.06;
            const a1 = rot + ((s + 1) * Math.PI * 2) / segs - 0.06;
            ctx.beginPath();
            ctx.arc(cx, cy, r, a0, a1);
            ctx.stroke();
          }
        }
        ctx.restore();

        const anglesDeg = [-78, -28, 22, 134, 178, -128];
        const ang = (anglesDeg[idx] ?? 0) * (Math.PI / 180);
        const lx = cx + Math.cos(ang) * r;
        const ly = cy + Math.sin(ang) * r;
        ctx.fillStyle = isOn ? '#ffffff' : '#262626';
        ctx.beginPath();
        ctx.arc(lx, ly, isOn ? 3.8 : 2.6, 0, Math.PI * 2);
        ctx.fill();

        const right = Math.cos(ang) >= 0;
        ctx.font = `${isOn ? '600' : '400'} 8.5px "JetBrains Mono", monospace`;
        const tw = ctx.measureText(layer.short).width + 10;
        const tx = right ? lx + 8 : lx - 8 - tw;
        ctx.fillStyle = 'rgba(5,5,5,0.88)';
        ctx.strokeStyle = isOn ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.09)';
        ctx.lineWidth = 0.8;
        ctx.fillRect(tx, ly - 7, tw, 14);
        ctx.strokeRect(tx, ly - 7, tw, 14);
        ctx.fillStyle = isOn ? '#f5f5f5' : '#666666';
        ctx.fillText(layer.short, tx + 5, ly + 3);
      });

      if (testRun) {
        const dt = (now - testRun.firedAt) / 1000;
        const probeAngle = -0.35;
        const critIdx = Math.min(5, Math.max(0, t.layers.findIndex((l) => probe.critical.includes(l.id))));
        const stopR = testRun.passed ? RADII[critIdx] : 194;

        if (dt >= 0.55) {
          const pulseA = 0.45 + Math.sin(now * 0.006) * 0.25;
          ctx.save();
          ctx.strokeStyle = `rgba(255,255,255,${pulseA.toFixed(2)})`;
          ctx.lineWidth = testRun.passed ? 2.6 : 2.2;
          if (!testRun.passed) ctx.setLineDash([6, 6]);
          ctx.beginPath();
          ctx.arc(cx, cy, testRun.passed ? stopR : RADII[Math.max(0, t.layers.findIndex((l) => l.id === testRun.breachedLayer))], 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        if (dt < 1.8) {
          const progress = Math.min(1, dt / 0.55);
          const curR = 32 + (stopR - 32) * progress;
          const px = cx + Math.cos(probeAngle) * curR;
          const py = cy + Math.sin(probeAngle) * curR;

          ctx.strokeStyle = 'rgba(255,255,255,0.75)';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(probeAngle) * 32, cy + Math.sin(probeAngle) * 32);
          ctx.lineTo(px, py);
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(px, py, 4.5, 0, Math.PI * 2);
          ctx.fill();

          if (progress >= 1) {
            const impactT = Math.min(1, (dt - 0.55) / 0.9);
            if (testRun.passed) {
              ctx.strokeStyle = `rgba(255,255,255,${(1 - impactT).toFixed(2)})`;
              ctx.lineWidth = 3 * (1 - impactT * 0.6);
              ctx.beginPath();
              ctx.arc(cx, cy, stopR, probeAngle - 0.85 * impactT, probeAngle + 0.85 * impactT);
              ctx.stroke();
            } else {
              for (let s = 0; s < 12; s++) {
                const sa = probeAngle + ((s - 5.5) * 0.12);
                const sr = stopR + impactT * (20 + (s % 3) * 10);
                ctx.fillStyle = `rgba(255,255,255,${(1 - impactT).toFixed(2)})`;
                ctx.fillRect(cx + Math.cos(sa) * sr, cy + Math.sin(sa) * sr, 3, 3);
              }
            }
          }
        }
      }

      const pulseR = 30 + Math.sin(now * 0.004) * 2;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx, cy, pulseR, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '700 9px "JetBrains Mono", monospace';
      ctx.fillStyle = '#050505';
      ctx.textAlign = 'center';
      ctx.fillText(t.coreLabel, cx, cy - 1);
      ctx.font = '500 7.5px "JetBrains Mono", monospace';
      ctx.fillStyle = '#444';
      ctx.fillText('STOCHASTIC', cx, cy + 10);
      ctx.textAlign = 'left';
    };

    return startManagedCanvasLoop(canvas, render);
  }, [enabled, testRun, result, t.layers, t.coreLabel, probe.critical]);

  return (
    <div className="lab-shell">
      <div className="lab-header">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {t.probes.map((p, idx) => (
            <button
              key={p.id}
              className={`btn btn-sm ${probeIdx === idx ? 'btn-active' : 'btn-ghost'}`}
              onClick={() => { setProbeIdx(idx); setTestRun(null); }}
            >
              0{idx + 1} · {p.title}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <span className="tag">{t.reliability}: {resilience}%</span>
          <button className="btn btn-sm btn-ghost" onClick={() => setAll(true)}>
            <Layers size={12} /> {t.armAll}
          </button>
          <button className="btn btn-sm btn-ghost" onClick={() => setAll(false)}>
            <ZapOff size={12} /> {t.stripAll}
          </button>
        </div>
      </div>

      <div className="lab-body grid-split">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ borderRadius: 16, overflow: 'hidden', border: '1px solid var(--border-strong)', background: '#050505' }}>
            <canvas ref={canvasRef} width={440} height={380} style={{ width: '100%', height: 'auto', display: 'block' }} />
          </div>
          <div className="glass-card" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: 14 }}>
            <div style={{ flex: '1 1 220px', fontSize: '0.86rem', color: 'var(--fg-soft)' }}>
              <span className="mono" style={{ fontSize: '0.66rem', color: 'var(--fg-muted)', display: 'block', marginBottom: 3 }}>PROBE SCENARIO //</span>
              {probe.prompt}
            </div>
            <button className="btn btn-primary" onClick={fireProbe}>
              <Play size={14} />
              {t.fireProbe}
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {t.layers.map((layer) => {
            const on = !!enabled[layer.id];
            const isCrit = probe.critical.includes(layer.id);
            return (
              <button
                key={layer.id}
                onClick={() => toggleLayer(layer.id)}
                style={{
                  textAlign: 'left',
                  padding: '10px 13px',
                  borderRadius: 10,
                  border: `1px solid ${on ? 'rgba(255,255,255,0.34)' : 'rgba(255,255,255,0.09)'}`,
                  background: on ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.01)',
                  color: 'var(--fg)',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <div>
                  <div style={{ fontSize: '0.84rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 7 }}>
                    <span>{layer.name}</span>
                    {isCrit && <span className="mono" style={{ fontSize: '0.6rem', padding: '1px 6px', borderRadius: 99, border: '1px solid var(--border-strong)', color: 'var(--fg-muted)' }}>KEY</span>}
                  </div>
                  <div style={{ fontSize: '0.73rem', color: 'var(--fg-muted)', marginTop: 2 }}>{layer.desc}</div>
                </div>
                <div style={{ width: 36, height: 19, borderRadius: 99, background: on ? '#fff' : '#242424', padding: 2, display: 'flex', justifyContent: on ? 'flex-end' : 'flex-start', alignItems: 'center', flexShrink: 0 }}>
                  <span style={{ width: 15, height: 15, borderRadius: '50%', background: on ? '#050505' : '#666' }} />
                </div>
              </button>
            );
          })}

          <div
            className="glass-card"
            style={{
              background: result?.passed ? '#ffffff' : 'var(--surface)',
              color: result?.passed ? '#050505' : 'var(--fg)',
              borderColor: result ? '#ffffff' : 'var(--border)',
              padding: 15,
            }}
          >
            {!result ? (
              <p style={{ fontSize: '0.84rem', color: 'var(--fg-muted)' }}>{t.idleHint}</p>
            ) : (
              <div>
                <div className="mono" style={{ fontSize: '0.7rem', fontWeight: 700, display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    {result.passed ? <ShieldCheck size={14} /> : <ShieldAlert size={14} />}
                    {result.passed ? t.passedBadge : t.breachedBadge}
                  </span>
                  <span>{t.blastRadius}: {result.impact}</span>
                </div>
                <div className="mono" style={{ fontSize: '0.84rem', fontWeight: 700, marginBottom: 6 }}>{result.status}</div>
                <p className="mono" style={{ fontSize: '0.75rem', lineHeight: 1.55, opacity: 0.88 }}>{result.log}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
