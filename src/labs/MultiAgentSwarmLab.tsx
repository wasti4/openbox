import React, { useEffect, useRef, useState } from 'react';
import { LabStrings } from '../types/locale';
import { AudienceTier } from '../types/curriculum';
import { startManagedCanvasLoop } from '../utils/canvasLoop';

interface Props {
  t: LabStrings['ch12'];
  tier: AudienceTier;
}

export const MultiAgentSwarmLab: React.FC<Props> = ({ t }) => {
  const [topoIdx, setTopoIdx] = useState(2); // 0 Monolith, 1 Sequential, 2 Orchestrator-Workers, 3 Generator-Critic
  const [complexity, setComplexity] = useState(4); // 1..5
  const [compression, setCompression] = useState(75); // 20..95%
  const [noisyWorker, setNoisyWorker] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Realistic multi-agent tradeoff model
  const compFactor = (100 - compression) / 80; // lower compression = bloat
  const peakContext =
    topoIdx === 0
      ? Math.min(99, Math.round(28 + complexity * 15))
      : topoIdx === 1
      ? Math.min(82, Math.round(24 + complexity * 8 + compFactor * 22))
      : topoIdx === 2
      ? Math.min(62, Math.round(14 + complexity * 5 + compFactor * 18))
      : Math.min(66, Math.round(16 + complexity * 6 + compFactor * 16));

  const totalTokensK =
    topoIdx === 0
      ? Math.round(14 + complexity * 16)
      : topoIdx === 1
      ? Math.round(22 + complexity * 20)
      : topoIdx === 2
      ? Math.round(34 + complexity * 26)
      : Math.round(30 + complexity * 24);

  const latencySec =
    topoIdx === 0
      ? +(6 + complexity * 4.5).toFixed(1)
      : topoIdx === 1
      ? +(8 + complexity * 5.2).toFixed(1)
      : topoIdx === 2
      ? +(4.5 + complexity * 2.1).toFixed(1) // parallel speedup!
      : +(7 + complexity * 3.4).toFixed(1);

  const accuracy = (() => {
    let base =
      topoIdx === 0
        ? Math.max(46, 94 - complexity * 8)
        : topoIdx === 1
        ? Math.max(58, 92 - complexity * 4 - compFactor * 14)
        : topoIdx === 2
        ? Math.max(66, 96 - complexity * 2 - compFactor * 12)
        : Math.max(76, 98 - complexity * 1.5 - compFactor * 8);
    if (noisyWorker) {
      if (topoIdx === 3) base -= 3; // Fresh Critic catches noisy worker!
      else if (topoIdx === 2) base -= 14;
      else base -= 24;
    }
    return Math.min(98, Math.max(38, Math.round(base)));
  })();

  // Visibility-managed Swarm Topology Canvas (Stark White surface-light palette!)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    interface SNode {
      x: number;
      y: number;
      label: string;
      fill: number;
      faulty?: boolean;
    }

    const wInit = canvas.width;
    const hInit = canvas.height;

    // Cache static dot-grid onto offscreen canvas once per effect
    const gridBg = document.createElement('canvas');
    gridBg.width = wInit;
    gridBg.height = hInit;
    const gCtx = gridBg.getContext('2d');
    if (gCtx) {
      gCtx.fillStyle = '#ffffff';
      gCtx.fillRect(0, 0, wInit, hInit);
      gCtx.fillStyle = 'rgba(8,8,8,0.08)';
      for (let gx = 20; gx < wInit; gx += 28) {
        for (let gy = 20; gy < hInit; gy += 28) {
          gCtx.fillRect(gx, gy, 1.5, 1.5);
        }
      }
    }

    let nodes: SNode[] = [];
    let edges: [number, number][] = [];

    if (topoIdx === 0) {
      nodes = [{ x: wInit * 0.5, y: hInit * 0.5, label: t.roles.monolith, fill: peakContext, faulty: noisyWorker }];
    } else if (topoIdx === 1) {
      nodes = [
        { x: wInit * 0.18, y: hInit * 0.5, label: t.roles.researcher, fill: Math.min(90, 26 + complexity * 10), faulty: noisyWorker },
        { x: wInit * 0.5, y: hInit * 0.5, label: t.roles.builder, fill: peakContext },
        { x: wInit * 0.82, y: hInit * 0.5, label: t.roles.critic, fill: Math.max(18, peakContext - 14) },
      ];
      edges = [[0, 1], [1, 2]];
    } else if (topoIdx === 2) {
      nodes = [
        { x: wInit * 0.5, y: hInit * 0.24, label: t.roles.orchestrator, fill: Math.max(14, peakContext - 18) },
        { x: wInit * 0.2, y: hInit * 0.74, label: t.roles.researcher, fill: Math.min(82, 34 + complexity * 8), faulty: noisyWorker },
        { x: wInit * 0.5, y: hInit * 0.74, label: t.roles.builder, fill: peakContext },
        { x: wInit * 0.8, y: hInit * 0.74, label: t.roles.critic, fill: 24 },
      ];
      edges = [[0, 1], [0, 2], [0, 3]];
    } else {
      nodes = [
        { x: wInit * 0.2, y: hInit * 0.5, label: t.roles.researcher, fill: 42 },
        { x: wInit * 0.52, y: hInit * 0.34, label: t.roles.builder, fill: peakContext, faulty: noisyWorker },
        { x: wInit * 0.52, y: hInit * 0.74, label: t.roles.critic, fill: 22 },
        { x: wInit * 0.84, y: hInit * 0.5, label: t.roles.orchestrator, fill: 18 },
      ];
      edges = [[0, 1], [1, 2], [2, 1], [2, 3]];
    }

    const render = (timeMs: number) => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(gridBg, 0, 0);

      // Draw animated message packet conduits
      edges.forEach(([aIdx, bIdx], ei) => {
        const a = nodes[aIdx];
        const b = nodes[bIdx];
        ctx.strokeStyle = 'rgba(8,8,8,0.28)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        const u = (timeMs * 0.00075 + ei * 0.27) % 1;
        const px = a.x + (b.x - a.x) * u;
        const py = a.y + (b.y - a.y) * u;
        ctx.fillStyle = '#080808';
        ctx.beginPath();
        ctx.arc(px, py, 3.8, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw Agent Nodes with circular Context Saturation Rings
      for (const n of nodes) {
        const r = topoIdx === 0 ? 54 : 36;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(n.x, n.y, r + 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(8,8,8,0.12)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = n.faulty ? 'rgba(8,8,8,0.45)' : '#080808';
        ctx.setLineDash(n.faulty ? [4, 4] : []);
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(n.x, n.y, r, -Math.PI / 2, -Math.PI / 2 + (n.fill / 100) * Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.textAlign = 'center';
        ctx.font = '700 12px "JetBrains Mono", monospace';
        ctx.fillStyle = '#080808';
        ctx.fillText(`${n.fill}%`, n.x, n.y + 4);
        ctx.font = '600 10.5px "Inter", "Noto Sans SC", "Noto Sans JP", sans-serif';
        ctx.fillText(n.label, n.x, n.y + r + 18);

        if (noisyWorker && topoIdx === 3 && n.label === t.roles.critic) {
          ctx.fillStyle = '#080808';
          ctx.fillRect(n.x - 32, n.y - r - 20, 64, 15);
          ctx.fillStyle = '#ffffff';
          ctx.font = '700 8.5px "JetBrains Mono", monospace';
          ctx.fillText('✓ CAUGHT', n.x, n.y - r - 9);
        }
      }
      ctx.textAlign = 'left';
    };

    return startManagedCanvasLoop(canvas, render);
  }, [topoIdx, peakContext, complexity, noisyWorker, t.roles]);

  return (
    <div className="lab-shell">
      <div className="lab-header">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {t.topologies.map((label, idx) => (
            <button key={label} className={`btn btn-sm ${topoIdx === idx ? 'btn-active' : 'btn-ghost'}`} onClick={() => setTopoIdx(idx)}>
              {label}
            </button>
          ))}
        </div>
        <span className="tag tag-solid">{t.accuracyLabel}: {accuracy}%</span>
      </div>

      <div className="lab-body grid-split">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid var(--border-strong)', background: '#ffffff' }}>
            <canvas ref={canvasRef} width={600} height={290} style={{ width: '100%', height: 'auto', display: 'block' }} />
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--fg-soft)', lineHeight: 1.55 }}>{t.topologyNotes[topoIdx]}</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="glass-card" style={{ padding: '12px 14px' }}>
              <div className="mono" style={{ fontSize: '0.64rem', color: 'var(--fg-muted)' }}>{t.peakContext}</div>
              <div className="mono" style={{ fontSize: '1.35rem', fontWeight: 700, marginTop: 3 }}>{peakContext}%</div>
            </div>
            <div className="glass-card" style={{ padding: '12px 14px' }}>
              <div className="mono" style={{ fontSize: '0.64rem', color: 'var(--fg-muted)' }}>{t.totalTokens}</div>
              <div className="mono" style={{ fontSize: '1.35rem', fontWeight: 700, marginTop: 3 }}>{totalTokensK}K</div>
            </div>
            <div className="glass-card" style={{ padding: '12px 14px' }}>
              <div className="mono" style={{ fontSize: '0.64rem', color: 'var(--fg-muted)' }}>{t.latencyLabel}</div>
              <div className="mono" style={{ fontSize: '1.35rem', fontWeight: 700, marginTop: 3 }}>{latencySec}s</div>
            </div>
            <div className="glass-card" style={{ padding: '12px 14px', background: '#080808', color: '#ffffff' }}>
              <div className="mono" style={{ fontSize: '0.64rem', opacity: 0.7 }}>{t.accuracyLabel}</div>
              <div className="mono" style={{ fontSize: '1.35rem', fontWeight: 700, marginTop: 3 }}>{accuracy}%</div>
            </div>
          </div>

          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: 16 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: 6 }}>
                <span>{t.complexityLabel}</span>
                <span className="mono">LVL {complexity}/5</span>
              </div>
              <input type="range" className="mono-slider" min={1} max={5} step={1} value={complexity} onChange={(e) => setComplexity(parseInt(e.target.value, 10))} />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: 6 }}>
                <span>{t.compressionLabel}</span>
                <span className="mono">{compression}%</span>
              </div>
              <input type="range" className="mono-slider" min={20} max={95} step={5} value={compression} onChange={(e) => setCompression(parseInt(e.target.value, 10))} />
            </div>

            <button
              className={`btn btn-sm ${noisyWorker ? 'btn-active' : 'btn-ghost'}`}
              style={{ justifyContent: 'space-between' }}
              onClick={() => setNoisyWorker((v) => !v)}
            >
              <span>{t.noisyWorkerToggle}</span>
              <span className="mono">{noisyWorker ? 'FAULT ON' : 'CLEAN'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
