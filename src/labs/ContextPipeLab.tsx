import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Minimize2, Pin, Plus, RotateCcw } from 'lucide-react';
import { LabStrings } from '../types/locale';
import { AudienceTier } from '../types/curriculum';
import { startManagedCanvasLoop } from '../utils/canvasLoop';

interface Props {
  t: LabStrings['ch05'];
  common: LabStrings['common'];
  tier: AudienceTier;
}

const MAX_TOKENS = 128000;

export const ContextPipeLab: React.FC<Props> = ({ t, common }) => {
  const [enabledIds, setEnabledIds] = useState<string[]>(['sys', 'tools', 'docs', 'chat', 'user']);
  const [extraLogs, setExtraLogs] = useState(0);
  const [compacted, setCompacted] = useState(false);
  const [pinnedEdges, setPinnedEdges] = useState(false);
  const [timestampTop, setTimestampTop] = useState(false);
  const [clauses, setClauses] = useState<string[]>(['role', 'schema']);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const segments = useMemo(() => {
    const out: { id: string; role: string; tokens: number; noisy?: boolean }[] = [];
    for (const b of t.blocks) {
      if (!enabledIds.includes(b.id)) continue;
      if (compacted && (b.id === 'chat' || b.id === 'logs')) continue;
      out.push({ id: b.id, role: b.role, tokens: b.tokens, noisy: b.id === 'chat' || b.id === 'logs' });
    }
    if (compacted) {
      out.splice(Math.max(1, out.length - 1), 0, { id: 'summary', role: 'COMPACT 6K', tokens: 6000 });
    } else if (extraLogs > 0) {
      out.splice(Math.max(1, out.length - 1), 0, { id: 'extra', role: `+${extraLogs * 24}K LOGS`, tokens: extraLogs * 24000, noisy: true });
    }
    return out;
  }, [t.blocks, enabledIds, compacted, extraLogs]);

  const totalTokens = segments.reduce((a, s) => a + s.tokens, 0);
  const fillPct = (totalTokens / MAX_TOKENS) * 100;
  const overflow = totalTokens > MAX_TOKENS;
  const noiseRatio = Math.min(1, segments.filter((s) => s.noisy).reduce((a, s) => a + s.tokens, 0) / MAX_TOKENS);
  const sharpness = Math.min(99, Math.max(16, Math.round(96 - noiseRatio * 52 - (overflow ? 24 : 0) + (pinnedEdges ? 8 : 0))));
  const statusIdx = overflow ? 2 : sharpness < 62 ? 1 : 0;

  // Visibility-managed Particle Conduit Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const particles = Array.from({ length: 64 }, (_, i) => ({
      x: (i / 64) * 660,
      y: 26 + ((i * 29) % 44),
      speed: 0.7 + ((i * 17) % 10) * 0.14,
      r: 1.4 + (i % 3) * 0.7,
    }));

    const render = (timeMs: number) => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#070707';
      ctx.fillRect(0, 0, w, h);

      // Draw pressurized conduit tube
      const tubeX = 16;
      const tubeY = 24;
      const tubeW = w - 32;
      const tubeH = 54;

      ctx.strokeStyle = overflow ? '#ffffff' : 'rgba(255,255,255,0.28)';
      ctx.lineWidth = overflow ? 2 : 1.2;
      ctx.strokeRect(tubeX, tubeY, tubeW, tubeH);

      // Draw proportional token segments inside tube
      let cursorX = tubeX;
      const denom = Math.max(MAX_TOKENS, totalTokens);
      segments.forEach((seg, idx) => {
        const segW = Math.max(18, (seg.tokens / denom) * tubeW);
        const isEvicted = overflow && idx === 0;
        ctx.fillStyle = isEvicted
          ? 'rgba(255,255,255,0.08)'
          : seg.noisy
          ? 'rgba(255,255,255,0.16)'
          : idx === 0 || idx === segments.length - 1
          ? 'rgba(255,255,255,0.3)'
          : 'rgba(255,255,255,0.22)';
        ctx.fillRect(cursorX, tubeY + 1, segW - 1, tubeH - 2);

        if (segW > 38) {
          ctx.font = '600 9.5px "JetBrains Mono", monospace';
          ctx.fillStyle = isEvicted ? '#777' : '#ffffff';
          ctx.fillText(seg.role, cursorX + 6, tubeY + 31);
        }
        cursorX += segW;
      });

      // Flowing luminous token particles batched in 1 fill() pass
      const activeSpan = Math.min(tubeW, (totalTokens / MAX_TOKENS) * tubeW);
      ctx.fillStyle = 'rgba(255,255,255,0.68)';
      ctx.beginPath();
      for (const p of particles) {
        p.x += p.speed * (overflow ? 1.7 : 1);
        if (p.x > tubeX + activeSpan) p.x = tubeX + 2;
        const py = tubeY + ((p.y - 20) % (tubeH - 12)) + 6;
        ctx.moveTo(p.x + p.r, py);
        ctx.arc(p.x, py, p.r, 0, Math.PI * 2);
      }
      ctx.fill();

      // Overflow eviction sparks shattering on the left intake valve
      if (overflow) {
        for (let s = 0; s < 10; s++) {
          const phase = ((timeMs * 0.002 + s * 0.13) % 1);
          const sx = tubeX - phase * 14;
          const sy = tubeY + 8 + ((s * 19) % (tubeH - 16)) + Math.sin(phase * 6) * 5;
          ctx.fillStyle = `rgba(255,255,255,${(1 - phase).toFixed(2)})`;
          ctx.fillRect(sx, sy, 3, 3);
        }
      }

      // Prefix Cache Lock Bracket at top
      const lockEnd = Math.min(tubeW * 0.36, cursorX - tubeX);
      ctx.strokeStyle = timestampTop ? 'rgba(255,255,255,0.35)' : '#ffffff';
      ctx.setLineDash(timestampTop ? [4, 4] : []);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(tubeX, 16);
      ctx.lineTo(tubeX + lockEnd, 16);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '600 9px "JetBrains Mono", monospace';
      ctx.fillStyle = timestampTop ? '#888' : '#ffffff';
      ctx.fillText(timestampTop ? '✕ KV PREFIX BROKEN' : '✓ KV PREFIX LOCKED', tubeX, 11);

      // Pinned Rules Edge Brackets
      if (pinnedEdges) {
        ctx.fillStyle = '#ffffff';
        ctx.fillText('● PINNED START', tubeX, tubeY + tubeH + 12);
        ctx.textAlign = 'right';
        ctx.fillText('PINNED END ●', tubeX + tubeW, tubeY + tubeH + 12);
        ctx.textAlign = 'left';
      }

      // U-shaped Lost-in-the-Middle Attention Recall Curve beneath pipe
      const curveTop = 104;
      const curveBottom = h - 24;
      const curveH = curveBottom - curveTop;
      const startR = overflow ? 0.32 : 0.96;
      const midR = Math.max(0.16, 0.92 - noiseRatio * 0.62 - (overflow ? 0.16 : 0) + (pinnedEdges ? 0.08 : 0));
      const endR = 0.98;

      const yStart = curveBottom - startR * curveH;
      const yMid = curveBottom - midR * curveH;
      const yEnd = curveBottom - endR * curveH;

      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.beginPath();
      ctx.moveTo(tubeX, curveBottom);
      ctx.lineTo(tubeX + tubeW, curveBottom);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(tubeX, yStart);
      ctx.bezierCurveTo(tubeX + tubeW * 0.28, yStart, tubeX + tubeW * 0.32, yMid, tubeX + tubeW * 0.5, yMid);
      ctx.bezierCurveTo(tubeX + tubeW * 0.68, yMid, tubeX + tubeW * 0.72, yEnd, tubeX + tubeW, yEnd);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(tubeX + tubeW * 0.5, yMid, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '700 10.5px "JetBrains Mono", monospace';
      ctx.fillText(`MID RECALL ${Math.round(midR * 100)}%`, tubeX + tubeW * 0.5 - 42, yMid - 9);

      ctx.font = '500 9px "JetBrains Mono", monospace';
      ctx.fillStyle = '#888';
      ctx.fillText(t.zones[0], tubeX, h - 8);
      ctx.fillText(t.zones[1], tubeX + tubeW * 0.5 - 48, h - 8);
      ctx.fillText(t.zones[2], tubeX + tubeW - 92, h - 8);
    };

    return startManagedCanvasLoop(canvas, render);
  }, [segments, totalTokens, overflow, noiseRatio, pinnedEdges, timestampTop, t.zones]);

  const contractReliability = Math.min(98, 22 + t.clauses.filter((c) => clauses.includes(c.id)).reduce((a, c) => a + c.boost, 0));

  return (
    <div className="lab-shell">
      <div className="lab-header">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
          <span className="tag">128K · {totalTokens.toLocaleString()} ({Math.round(fillPct)}%)</span>
          <span className="tag">{t.sharpness}: {sharpness}%</span>
        </div>
        <span className={`tag ${overflow ? 'tag-solid' : ''}`}>
          {overflow && <AlertTriangle size={12} />}
          {t.statuses[statusIdx]}
        </span>
      </div>

      <div className="lab-body">
        <div style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid var(--border-strong)', background: '#070707', marginBottom: 16 }}>
          <canvas ref={canvasRef} width={680} height={215} style={{ width: '100%', height: 'auto', display: 'block' }} />
        </div>

        {overflow && (
          <div className="mono" style={{ padding: '10px 14px', borderRadius: 9, background: '#ffffff', color: '#050505', fontSize: '0.76rem', fontWeight: 600, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertTriangle size={14} />
            {t.evictedWarn}
          </div>
        )}

        <div className="grid-2">
          {/* Left: Context Controls */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {t.blocks.map((b) => {
                const locked = b.id === 'sys' || b.id === 'user';
                const on = enabledIds.includes(b.id) && !(compacted && (b.id === 'chat' || b.id === 'logs'));
                return (
                  <button
                    key={b.id}
                    disabled={locked}
                    onClick={() => {
                      setCompacted(false);
                      setEnabledIds((prev) => (prev.includes(b.id) ? prev.filter((x) => x !== b.id) : [...prev, b.id]));
                    }}
                    className={`btn btn-sm ${on ? 'btn-active' : 'btn-ghost'}`}
                  >
                    {b.name} ({b.tokens / 1000}K)
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
              <button className="btn btn-sm" onClick={() => { setCompacted(false); setExtraLogs((n) => Math.min(4, n + 1)); }}>
                <Plus size={13} />
                {t.addLogs}
              </button>
              <button className="btn btn-primary btn-sm" onClick={() => { setCompacted(true); setExtraLogs(0); }}>
                <Minimize2 size={13} />
                {t.compactBtn}
              </button>
              <button className={`btn btn-sm ${pinnedEdges ? 'btn-active' : 'btn-ghost'}`} onClick={() => setPinnedEdges((p) => !p)}>
                <Pin size={13} />
                {t.pinRulesBtn}
              </button>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setEnabledIds(['sys', 'tools', 'docs', 'chat', 'user']);
                  setExtraLogs(0);
                  setCompacted(false);
                  setPinnedEdges(false);
                  setTimestampTop(false);
                }}
              >
                <RotateCcw size={13} />
                {common.reset}
              </button>
            </div>

            <button
              className={`btn btn-sm ${timestampTop ? 'btn-active' : 'btn-ghost'}`}
              style={{ justifyContent: 'space-between', marginTop: 4 }}
              onClick={() => setTimestampTop((v) => !v)}
            >
              <span>{t.timestampTop}</span>
              <span className="mono">{timestampTop ? 'ON' : 'OFF'}</span>
            </button>
            <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--fg-muted)' }}>
              {timestampTop ? t.prefixBrokenNote : t.prefixStableNote}
            </div>
          </div>

          {/* Right: Prompt Contract Clause Forge */}
          <div className="glass-card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--fg-muted)' }}>{t.contractTitle}</span>
              <span className="tag tag-solid">{contractReliability}% RELIABILITY</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {t.clauses.map((c) => {
                const active = clauses.includes(c.id);
                return (
                  <button
                    key={c.id}
                    className={`btn btn-sm ${active ? 'btn-active' : 'btn-ghost'}`}
                    onClick={() => setClauses((prev) => (prev.includes(c.id) ? prev.filter((x) => x !== c.id) : [...prev, c.id]))}
                  >
                    {active ? '✓ ' : '+ '}
                    {c.label}
                  </button>
                );
              })}
            </div>
            <pre
              className="mono"
              style={{
                background: '#050505',
                border: '1px solid var(--border)',
                borderRadius: 8,
                padding: '10px 12px',
                fontSize: '0.72rem',
                color: '#e5e5e5',
                whiteSpace: 'pre-wrap',
                lineHeight: 1.55,
                margin: 0,
              }}
            >
              {t.clauses
                .filter((c) => clauses.includes(c.id))
                .map((c) => c.snippet)
                .join('\n') || '// Toggle contract clauses above to tighten specification...'}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
