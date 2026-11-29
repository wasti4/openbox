import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Brain } from 'lucide-react';
import { LabStrings } from '../types/locale';
import { AudienceTier } from '../types/curriculum';
import { startManagedCanvasLoop } from '../utils/canvasLoop';

interface Props {
  t: LabStrings['ch07'];
  tier: AudienceTier;
}

export const ReasoningTreeLab: React.FC<Props> = ({ t, tier }) => {
  const [diffIdx, setDiffIdx] = useState(2); // 0 Routine, 1 Logic, 2 Hard Proof
  const [modeIdx, setModeIdx] = useState(2); // 0 Direct, 1 CoT, 2 Self-Verify Backtrack, 3 Best-of-N Tree
  const [budget, setBudget] = useState(2400);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const effBudget = modeIdx === 0 ? 0 : budget;
  const overthinking = diffIdx === 0 && effBudget >= 1200;

  // Realistic test-time compute accuracy curve
  const computeAcc = (d: number, m: number, b: number): number => {
    if (d === 0) {
      // Routine task: Direct already 97%, excessive budget slightly dips from self-doubt
      return m === 0 ? 97 : Math.max(91, Math.round(97 - Math.max(0, b - 1600) * 0.0008));
    }
    const base = d === 1 ? 48 : 24;
    const modeBoost = m === 0 ? 0 : m === 1 ? 22 : m === 2 ? 38 : 46;
    const scaleBoost = m === 0 ? 0 : Math.min(28, Math.log2(1 + b / 350) * (d === 2 ? 9.2 : 7.5));
    return Math.min(97, Math.round(base + modeBoost + scaleBoost));
  };

  const accuracy = computeAcc(diffIdx, modeIdx, effBudget);
  const latencySec = modeIdx === 0 ? 0.4 : +(0.7 + (effBudget / 1000) * (modeIdx === 3 ? 2.1 : 1.15)).toFixed(1);
  const relCost = modeIdx === 0 ? 1.0 : +(1 + (effBudget / 450) * (modeIdx === 3 ? 2.4 : 1.2)).toFixed(1);

  // Visibility-managed Generative Thought-Tree Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    interface TreeNode {
      x: number;
      y: number;
      parent?: number;
      kind: 'root' | 'active' | 'pruned' | 'backtrack' | 'verified';
      label?: string;
    }

    const buildTree = (w: number, h: number): TreeNode[] => {
      const root: TreeNode = { x: w * 0.1, y: h * 0.5, kind: 'root', label: t.nodeStart };
      if (modeIdx === 0) {
        return [
          root,
          { x: w * 0.85, y: h * 0.5, parent: 0, kind: accuracy > 75 ? 'verified' : 'pruned', label: accuracy > 75 ? t.nodeVerified : '?' },
        ];
      }
      if (modeIdx === 1) {
        const steps = Math.max(2, Math.min(5, Math.floor(effBudget / 900) + 2));
        const list: TreeNode[] = [root];
        for (let i = 1; i <= steps; i++) {
          list.push({
            x: w * (0.1 + (i / steps) * 0.78),
            y: h * (0.5 + Math.sin(i * 1.4) * 0.08),
            parent: i - 1,
            kind: i === steps ? (accuracy > 72 ? 'verified' : 'active') : 'active',
            label: i === steps && accuracy > 72 ? t.nodeVerified : undefined,
          });
        }
        return list;
      }
      const depthTier = effBudget < 600 ? 1 : effBudget < 1400 ? 2 : effBudget < 2400 ? 3 : 4;
      const nodesList: TreeNode[] = [
        root,
        { x: w * 0.3, y: h * 0.25, parent: 0, kind: 'pruned', label: t.nodePruned },
        { x: w * 0.3, y: h * 0.56, parent: 0, kind: 'active' },
      ];
      if (depthTier >= 2) {
        nodesList.push(
          { x: w * 0.52, y: h * 0.2, parent: 1, kind: 'pruned' },
          { x: w * 0.54, y: h * 0.44, parent: 2, kind: 'backtrack', label: t.nodeBacktrack },
          { x: w * 0.54, y: h * 0.74, parent: 2, kind: 'pruned', label: t.nodePruned }
        );
      }
      if (depthTier >= 3) {
        nodesList.push({ x: w * 0.74, y: h * 0.42, parent: 4, kind: 'active' });
      }
      if (depthTier >= 4) {
        nodesList.push({ x: w * 0.89, y: h * 0.44, parent: 6, kind: 'verified', label: t.nodeVerified });
      }
      if (modeIdx === 3 && depthTier >= 2) {
        const bStart = nodesList.length;
        nodesList.push(
          { x: w * 0.3, y: h * 0.82, parent: 0, kind: 'active' },
          { x: w * 0.54, y: h * 0.88, parent: bStart, kind: 'pruned' }
        );
        if (depthTier >= 3) nodesList.push({ x: w * 0.74, y: h * 0.7, parent: 4, kind: 'pruned' });
        if (depthTier >= 4) nodesList.push({ x: w * 0.89, y: h * 0.64, parent: 6, kind: 'active' });
      }
      return nodesList;
    };

    const cachedBg = ctx.createRadialGradient(
      canvas.width * 0.5,
      canvas.height * 0.5,
      20,
      canvas.width * 0.5,
      canvas.height * 0.5,
      canvas.width * 0.65
    );
    cachedBg.addColorStop(0, '#141414');
    cachedBg.addColorStop(1, '#050505');
    const nodes = buildTree(canvas.width, canvas.height);

    const render = (timeMs: number) => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = cachedBg;
      ctx.fillRect(0, 0, w, h);

      const wave = (timeMs * 0.0011) % 1;

      nodes.forEach((n, idx) => {
        if (n.parent === undefined) return;
        const p = nodes[n.parent];
        const isPruned = n.kind === 'pruned';
        ctx.save();
        if (isPruned) ctx.setLineDash([4, 5]);
        ctx.strokeStyle = isPruned ? 'rgba(255,255,255,0.22)' : n.kind === 'verified' ? '#ffffff' : 'rgba(255,255,255,0.72)';
        ctx.lineWidth = isPruned ? 1.1 : n.kind === 'verified' ? 2.6 : 1.8;
        ctx.beginPath();
        const midX = (p.x + n.x) * 0.5;
        ctx.moveTo(p.x, p.y);
        ctx.bezierCurveTo(midX, p.y, midX, n.y, n.x, n.y);
        ctx.stroke();
        ctx.restore();

        if (!isPruned) {
          const u = (wave + idx * 0.14) % 1;
          const bx = (1 - u) ** 3 * p.x + 3 * (1 - u) ** 2 * u * midX + 3 * (1 - u) * u ** 2 * midX + u ** 3 * n.x;
          const by = (1 - u) ** 3 * p.y + 3 * (1 - u) ** 2 * u * p.y + 3 * (1 - u) * u ** 2 * n.y + u ** 3 * n.y;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(bx, by, 2.7, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      for (const n of nodes) {
        const isPruned = n.kind === 'pruned';
        if (n.kind === 'verified' || n.kind === 'backtrack') {
          const rPulse = 10 + Math.sin(timeMs * 0.005) * 3.5;
          ctx.strokeStyle = 'rgba(255,255,255,0.5)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(n.x, n.y, rPulse, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = isPruned ? '#1e1e1e' : '#ffffff';
        ctx.strokeStyle = isPruned ? 'rgba(255,255,255,0.35)' : '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.kind === 'verified' ? 7 : 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        if (n.label) {
          ctx.font = '600 9.5px "JetBrains Mono", monospace';
          ctx.fillStyle = isPruned ? '#777' : '#ffffff';
          ctx.fillText(n.label, n.x - 16, n.y - 12);
        }
      }
    };

    return startManagedCanvasLoop(canvas, render);
  }, [modeIdx, effBudget, accuracy, t.nodeStart, t.nodePruned, t.nodeBacktrack, t.nodeVerified]);

  // Pareto curve points across thinking budget 0..6000
  const curvePts = [0, 500, 1200, 2400, 4000, 6000].map((b, i) => {
    const x = 18 + (i / 5) * 214;
    const acc = computeAcc(diffIdx, Math.max(1, modeIdx), b);
    const y = 84 - (acc / 100) * 68;
    return { x, y, b, acc };
  });
  const curvePath = curvePts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

  return (
    <div className="lab-shell">
      <div className="lab-header">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
          <Brain size={15} />
          <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--fg-muted)', marginRight: 4 }}>{t.difficultyLabel}:</span>
          {t.difficulties.map((d, idx) => (
            <button key={d} className={`btn btn-sm ${diffIdx === idx ? 'btn-active' : 'btn-ghost'}`} onClick={() => setDiffIdx(idx)}>
              {d}
            </button>
          ))}
        </div>
        <span className="tag tag-solid">{t.accuracy}: {accuracy}%</span>
      </div>

      <div className="lab-body grid-split">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid var(--border-strong)', background: '#050505' }}>
            <canvas ref={canvasRef} width={660} height={270} style={{ width: '100%', height: 'auto', display: 'block' }} />
          </div>

          {overthinking && (
            <div className="mono" style={{ padding: '10px 14px', borderRadius: 10, background: '#ffffff', color: '#050505', fontSize: '0.76rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertTriangle size={15} />
              {t.overthinkingWarn}
            </div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {t.modes.map((m, idx) => (
              <button key={m} className={`btn btn-sm ${modeIdx === idx ? 'btn-active' : 'btn-ghost'}`} onClick={() => setModeIdx(idx)}>
                {m}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.84rem' }}>
                <span>{t.budgetLabel}</span>
                <span className="mono" style={{ fontWeight: 700 }}>{effBudget.toLocaleString()} tok</span>
              </div>
              <input
                type="range"
                className="mono-slider"
                min={0}
                max={6000}
                step={200}
                disabled={modeIdx === 0}
                value={effBudget}
                onChange={(e) => setBudget(parseInt(e.target.value, 10))}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              <div style={{ padding: '10px', borderRadius: 8, background: 'var(--bg-alt)', border: '1px solid var(--border)' }}>
                <div className="mono" style={{ fontSize: '0.62rem', color: 'var(--fg-muted)' }}>{t.accuracy}</div>
                <div className="mono" style={{ fontSize: '1.2rem', fontWeight: 700 }}>{accuracy}%</div>
              </div>
              <div style={{ padding: '10px', borderRadius: 8, background: 'var(--bg-alt)', border: '1px solid var(--border)' }}>
                <div className="mono" style={{ fontSize: '0.62rem', color: 'var(--fg-muted)' }}>{t.latency}</div>
                <div className="mono" style={{ fontSize: '1.2rem', fontWeight: 700 }}>{latencySec}s</div>
              </div>
              <div style={{ padding: '10px', borderRadius: 8, background: 'var(--bg-alt)', border: '1px solid var(--border)' }}>
                <div className="mono" style={{ fontSize: '0.62rem', color: 'var(--fg-muted)' }}>{t.cost}</div>
                <div className="mono" style={{ fontSize: '1.2rem', fontWeight: 700 }}>{relCost}×</div>
              </div>
            </div>
          </div>

          {/* Accuracy vs Thinking Budget Pareto Plot */}
          <div className="glass-card" style={{ padding: 14 }}>
            <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--fg-muted)', marginBottom: 8 }}>
              {t.paretoTitle} {tier === 'advanced' ? '· Test-Time Scaling' : ''}
            </div>
            <svg viewBox="0 0 250 96" style={{ width: '100%', height: 'auto', display: 'block' }}>
              <line x1={18} y1={84} x2={236} y2={84} stroke="var(--border-strong)" strokeWidth={1} />
              <line x1={18} y1={14} x2={18} y2={84} stroke="var(--border-strong)" strokeWidth={1} />
              <path d={curvePath} fill="none" stroke="#ffffff" strokeWidth={2.2} strokeLinecap="round" />
              {curvePts.map((p, i) => (
                <circle key={i} cx={p.x} cy={p.y} r={3} fill="#ffffff" />
              ))}
              <text x={18} y={94} fill="#888" fontSize={8} fontFamily="JetBrains Mono">0 tok</text>
              <text x={200} y={94} fill="#888" fontSize={8} fontFamily="JetBrains Mono">6K tok</text>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};
