import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Dices, RotateCcw } from 'lucide-react';
import { LabStrings } from '../types/locale';
import { AudienceTier } from '../types/curriculum';
import { startManagedCanvasLoop } from '../utils/canvasLoop';

interface Props {
  t: LabStrings['ch02'];
  common: LabStrings['common'];
  tier: AudienceTier;
}

interface VecNode {
  id: string;
  pos: [number, number, number];
}

const NODES: VecNode[] = [
  { id: 'king', pos: [-0.95, 0.72, 0.48] },
  { id: 'queen', pos: [-0.9, 0.76, -0.58] },
  { id: 'prince', pos: [-0.6, 0.94, 0.34] },
  { id: 'man', pos: [-0.15, 0.25, 0.78] },
  { id: 'woman', pos: [-0.1, 0.29, -0.28] },
  { id: 'llm', pos: [0.68, 0.58, 0.28] },
  { id: 'chatbot', pos: [0.42, 0.16, 0.56] },
  { id: 'agent', pos: [0.96, 0.5, -0.44] },
  { id: 'tools', pos: [0.88, -0.1, -0.76] },
  { id: 'harness', pos: [1.0, 0.16, -0.52] },
  { id: 'mcp', pos: [0.76, -0.34, -0.68] },
  { id: 'rag', pos: [0.55, 0.74, -0.35] },
  { id: 'eval', pos: [0.92, 0.78, -0.1] },
  { id: 'code', pos: [0.18, -0.74, 0.32] },
  { id: 'bug', pos: [-0.28, -0.88, -0.15] },
  { id: 'patch', pos: [0.48, -0.68, -0.46] },
];

// Deterministic 110 ambient dust nebula particles
const DUST = Array.from({ length: 110 }, (_, i) => {
  const phi = Math.acos(1 - (2 * (i + 0.5)) / 110);
  const theta = Math.PI * (1 + Math.sqrt(5)) * i;
  const r = 0.85 + ((i * 37) % 45) / 100;
  return [r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta)] as [number, number, number];
});

const ARITH_EDGES: Record<string, { from: string; to: string }> = {
  royalty: { from: 'king', to: 'queen' },
  agent: { from: 'chatbot', to: 'agent' },
  code: { from: 'code', to: 'patch' },
};

const BASE_LOGITS = [4.2, 3.55, 2.9, 2.15, 1.3, 0.55, -0.2];

function cosineSim(a: [number, number, number], b: [number, number, number]): number {
  const dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  return dot / (Math.hypot(...a) * Math.hypot(...b) || 1);
}

function pseudoBpe(text: string): { text: string; id: number }[] {
  const parts: string[] = [];
  const chunks = text.match(/[\u4e00-\u9fff\u3040-\u30ff]|[A-Za-z0-9]+|[А-Яа-яЁё]+|[áéíóúñÁÉÍÓÚÑ]+|[^\s\w]/g) || [];
  for (const ch of chunks) {
    if (/^[А-Яа-яЁё]+$/.test(ch) && ch.length > 3) {
      // Show realistic Cyrillic subword splitting tax
      for (let i = 0; i < ch.length; i += 3) parts.push((i > 0 ? '##' : '') + ch.slice(i, i + 3));
    } else if (/^[A-Za-z]+$/.test(ch) && ch.length > 6) {
      parts.push(ch.slice(0, 4), '##' + ch.slice(4));
    } else {
      parts.push(ch);
    }
  }
  return parts.map((p) => {
    let h = 1103;
    for (let i = 0; i < p.length; i++) h = (h * 33 + p.charCodeAt(i)) % 48999;
    return { text: p, id: 1000 + h };
  });
}

export const EmbeddingNebulaLab: React.FC<Props> = ({ t, common }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rotRef = useRef({ rx: 0.3, ry: -0.52, dragging: false, lastX: 0, lastY: 0 });
  const projRef = useRef<{ id: string; x: number; y: number }[]>([]);

  const [selectedId, setSelectedId] = useState('agent');
  const [arithId, setArithId] = useState<string>('agent');
  const [promptIdx, setPromptIdx] = useState(0);
  const [customPrompt, setCustomPrompt] = useState<string | null>(null);
  const [temp, setTemp] = useState(0.65);
  const [topP, setTopP] = useState(0.9);
  const [sampled, setSampled] = useState<string[]>([]);

  const activeText = customPrompt ?? t.samplePrompts[promptIdx] ?? t.samplePrompts[0];
  const tokens = useMemo(() => pseudoBpe(activeText), [activeText]);

  const neighbors = useMemo(() => {
    const sel = NODES.find((n) => n.id === selectedId) ?? NODES[0];
    return NODES.filter((n) => n.id !== sel.id)
      .map((n) => ({ id: n.id, sim: cosineSim(sel.pos, n.pos) }))
      .sort((a, b) => b.sim - a.sim)
      .slice(0, 4);
  }, [selectedId]);

  const dist = useMemo(() => {
    const safeT = Math.max(0.05, temp);
    const exps = BASE_LOGITS.map((z) => Math.exp(z / safeT));
    const sum = exps.reduce((a, b) => a + b, 0);
    let cum = 0;
    return t.candidates.map((word, idx) => {
      const prob = exps[idx] / sum;
      const inNucleus = idx === 0 || cum < topP;
      cum += prob;
      return { word, prob, inNucleus };
    });
  }, [t.candidates, temp, topP]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cachedBg = ctx.createRadialGradient(
      canvas.width * 0.5,
      canvas.height * 0.5,
      10,
      canvas.width * 0.5,
      canvas.height * 0.5,
      canvas.width * 0.6
    );
    cachedBg.addColorStop(0, '#141414');
    cachedBg.addColorStop(1, '#050505');

    const nearDustX = new Float32Array(DUST.length);
    const nearDustY = new Float32Array(DUST.length);
    const nearDustR = new Float32Array(DUST.length);
    const farDustX = new Float32Array(DUST.length);
    const farDustY = new Float32Array(DUST.length);
    const farDustR = new Float32Array(DUST.length);

    const project = (p: [number, number, number], w: number, h: number, rx: number, ry: number) => {
      const cy = Math.cos(ry);
      const sy = Math.sin(ry);
      const cx = Math.cos(rx);
      const sx = Math.sin(rx);
      const x1 = p[0] * cy - p[2] * sy;
      const z1 = p[0] * sy + p[2] * cy;
      const y2 = p[1] * cx - z1 * sx;
      const z2 = p[1] * sx + z1 * cx;
      const sc = 3.4 / (3.4 + z2 + 0.45);
      const rad = Math.min(w, h) * 0.36;
      return { x: w * 0.5 + x1 * rad * sc, y: h * 0.5 - y2 * rad * sc, z: z2, sc };
    };

    const draw = (timeMs: number) => {
      const w = canvas.width;
      const h = canvas.height;
      if (!rotRef.current.dragging) rotRef.current.ry += 0.0024;
      const { rx, ry } = rotRef.current;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = cachedBg;
      ctx.fillRect(0, 0, w, h);

      // Ambient 3D particle dust cloud batched into 2 alpha passes (near/far)
      let nearN = 0;
      let farN = 0;
      for (let i = 0; i < DUST.length; i++) {
        const pr = project(DUST[i], w, h, rx, ry);
        const r = Math.max(0.8, 1.4 * pr.sc);
        if (pr.z < 0) {
          nearDustX[nearN] = pr.x;
          nearDustY[nearN] = pr.y;
          nearDustR[nearN] = r;
          nearN++;
        } else {
          farDustX[farN] = pr.x;
          farDustY[farN] = pr.y;
          farDustR[farN] = r;
          farN++;
        }
      }
      if (farN > 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.beginPath();
        for (let i = 0; i < farN; i++) {
          ctx.moveTo(farDustX[i] + farDustR[i], farDustY[i]);
          ctx.arc(farDustX[i], farDustY[i], farDustR[i], 0, Math.PI * 2);
        }
        ctx.fill();
      }
      if (nearN > 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.34)';
        ctx.beginPath();
        for (let i = 0; i < nearN; i++) {
          ctx.moveTo(nearDustX[i] + nearDustR[i], nearDustY[i]);
          ctx.arc(nearDustX[i], nearDustY[i], nearDustR[i], 0, Math.PI * 2);
        }
        ctx.fill();
      }

      // Wireframe equatorial rings
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 0.9;
      for (let r = 0; r < 2; r++) {
        ctx.beginPath();
        for (let i = 0; i <= 48; i++) {
          const a = (i / 48) * Math.PI * 2;
          const pt: [number, number, number] = r === 0 ? [Math.cos(a), 0, Math.sin(a)] : [Math.cos(a), Math.sin(a), 0];
          const pr = project(pt, w, h, rx, ry);
          if (i === 0) ctx.moveTo(pr.x, pr.y);
          else ctx.lineTo(pr.x, pr.y);
        }
        ctx.stroke();
      }

      const projected = NODES.map((n) => ({ ...n, pr: project(n.pos, w, h, rx, ry) })).sort((a, b) => b.pr.z - a.pr.z);
      projRef.current = projected.map((n) => ({ id: n.id, x: n.pr.x, y: n.pr.y }));

      // Sweeping cosine radar cone around selected node
      const selNode = projected.find((n) => n.id === selectedId);
      if (selNode) {
        const sweep = (timeMs * 0.0018) % (Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,255,255,0.16)';
        ctx.setLineDash([4, 5]);
        ctx.beginPath();
        ctx.arc(selNode.pr.x, selNode.pr.y, 44, sweep, sweep + 1.8);
        ctx.stroke();
        ctx.setLineDash([]);

        for (const nb of neighbors) {
          const other = projected.find((n) => n.id === nb.id);
          if (!other) continue;
          const alpha = Math.max(0.18, (nb.sim + 1) / 2);
          ctx.strokeStyle = `rgba(255,255,255,${(alpha * 0.5).toFixed(2)})`;
          ctx.lineWidth = 1.2;
          ctx.setLineDash([3, 4]);
          ctx.beginPath();
          ctx.moveTo(selNode.pr.x, selNode.pr.y);
          ctx.lineTo(other.pr.x, other.pr.y);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }

      // Luminous arithmetic displacement rail
      const edge = ARITH_EDGES[arithId];
      if (edge) {
        const a = projected.find((n) => n.id === edge.from);
        const b = projected.find((n) => n.id === edge.to);
        if (a && b) {
          ctx.strokeStyle = 'rgba(255,255,255,0.28)';
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(a.pr.x, a.pr.y);
          ctx.lineTo(b.pr.x, b.pr.y);
          ctx.stroke();

          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(a.pr.x, a.pr.y);
          ctx.lineTo(b.pr.x, b.pr.y);
          ctx.stroke();

          const tPulse = (timeMs * 0.0008) % 1;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(a.pr.x + (b.pr.x - a.pr.x) * tPulse, a.pr.y + (b.pr.y - a.pr.y) * tPulse, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Nodes
      for (const n of projected) {
        const isSel = n.id === selectedId;
        const depthA = Math.max(0.35, Math.min(1, 0.78 - n.pr.z * 0.32));
        if (isSel) {
          const g = ctx.createRadialGradient(n.pr.x, n.pr.y, 2, n.pr.x, n.pr.y, 24);
          g.addColorStop(0, 'rgba(255,255,255,0.75)');
          g.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(n.pr.x, n.pr.y, 24, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = isSel ? '#ffffff' : `rgba(255,255,255,${depthA.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(n.pr.x, n.pr.y, isSel ? 7 : 4.2 * n.pr.sc, 0, Math.PI * 2);
        ctx.fill();

        const lbl = t.words[n.id] ?? n.id;
        ctx.font = `${isSel ? '600 12.5px' : '400 11px'} "Inter", "Noto Sans SC", "Noto Sans JP", sans-serif`;
        ctx.fillStyle = isSel ? '#ffffff' : `rgba(225,225,225,${(depthA * 0.92).toFixed(2)})`;
        ctx.fillText(lbl, n.pr.x + 10, n.pr.y + 4);
      }
    };

    return startManagedCanvasLoop(canvas, draw);
  }, [selectedId, arithId, neighbors, t.words]);

  const handleSample = () => {
    const pool = dist.filter((d) => d.inNucleus);
    const total = pool.reduce((a, b) => a + b.prob, 0);
    let r = Math.random() * total;
    let pick = pool[0]?.word ?? '';
    for (const d of pool) {
      r -= d.prob;
      if (r <= 0) {
        pick = d.word;
        break;
      }
    }
    setSampled((prev) => [...prev.slice(-6), pick]);
  };

  const tempHint = temp <= 0.3 ? t.tempHints[0] : temp <= 0.95 ? t.tempHints[1] : t.tempHints[2];

  return (
    <div className="lab-shell">
      <div className="lab-body grid-2">
        {/* Left: 3D Semantic Nebula */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid var(--border)', background: '#050505' }}>
            <canvas
              ref={canvasRef}
              width={600}
              height={370}
              onPointerDown={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const cx = ((e.clientX - rect.left) / rect.width) * e.currentTarget.width;
                const cy = ((e.clientY - rect.top) / rect.height) * e.currentTarget.height;
                for (const p of projRef.current) {
                  if (Math.hypot(cx - p.x, cy - p.y) < 18) {
                    setSelectedId(p.id);
                    return;
                  }
                }
                rotRef.current.dragging = true;
                rotRef.current.lastX = e.clientX;
                rotRef.current.lastY = e.clientY;
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (!rotRef.current.dragging) return;
                rotRef.current.ry += (e.clientX - rotRef.current.lastX) * 0.008;
                rotRef.current.rx = Math.max(-1.1, Math.min(1.1, rotRef.current.rx + (e.clientY - rotRef.current.lastY) * 0.008));
                rotRef.current.lastX = e.clientX;
                rotRef.current.lastY = e.clientY;
              }}
              onPointerUp={() => { rotRef.current.dragging = false; }}
              onPointerLeave={() => { rotRef.current.dragging = false; }}
              style={{ width: '100%', height: 'auto', display: 'block', cursor: 'grab', touchAction: 'none' }}
            />
          </div>
          <p className="mono" style={{ fontSize: '0.72rem', color: 'var(--fg-muted)' }}>{t.hintNebula}</p>

          <div className="glass-card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div>
              <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--fg-muted)', marginBottom: 8 }}>{t.arithTitle}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {t.arithmetics.map((a) => (
                  <button
                    key={a.id}
                    className={`btn btn-sm ${arithId === a.id ? 'btn-active' : 'btn-ghost'}`}
                    onClick={() => {
                      setArithId(a.id);
                      if (ARITH_EDGES[a.id]) setSelectedId(ARITH_EDGES[a.id].to);
                    }}
                  >
                    {a.label} ≈ {a.result}
                  </button>
                ))}
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--fg-soft)', marginTop: 8 }}>
                {t.arithmetics.find((a) => a.id === arithId)?.desc}
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10 }}>
              <div className="mono" style={{ fontSize: '0.66rem', color: 'var(--fg-muted)', marginBottom: 6 }}>
                {t.neighborsLabel} · [{t.words[selectedId] ?? selectedId}]
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {neighbors.map((nb) => (
                  <button
                    key={nb.id}
                    onClick={() => setSelectedId(nb.id)}
                    className="tag"
                    style={{ cursor: 'pointer' }}
                  >
                    {t.words[nb.id] ?? nb.id} · {nb.sim.toFixed(2)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: BPE Tokenizer + Temperature Softmax Forge */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--fg-muted)' }}>{t.bpeTitle}</span>
            <span className="tag tag-solid">{tokens.length} {t.tokensLabel}</span>
          </div>

          <div style={{ display: 'flex', gap: 6 }}>
            {['EN', 'RU', 'ZH'].map((code, idx) => (
              <button
                key={code}
                className={`btn btn-sm ${customPrompt === null && promptIdx === idx ? 'btn-active' : 'btn-ghost'}`}
                onClick={() => {
                  setPromptIdx(idx);
                  setCustomPrompt(null);
                }}
              >
                {code}
              </button>
            ))}
          </div>

          <textarea
            rows={2}
            value={activeText}
            onChange={(e) => setCustomPrompt(e.target.value)}
            style={{
              width: '100%',
              background: 'var(--bg-alt)',
              color: 'var(--fg)',
              border: '1px solid var(--border-strong)',
              borderRadius: 10,
              padding: '10px 12px',
              fontSize: '0.88rem',
              fontFamily: 'var(--font-sans)',
              resize: 'none',
            }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, padding: 10, borderRadius: 10, background: 'var(--bg-alt)', border: '1px solid var(--border)' }}>
            {tokens.slice(0, 26).map((tk, i) => (
              <span key={i} style={{ padding: '3px 7px', borderRadius: 5, border: '1px solid var(--border-strong)', fontSize: '0.76rem', display: 'inline-flex', gap: 5 }}>
                <span>{tk.text}</span>
                <span className="mono" style={{ fontSize: '0.6rem', opacity: 0.5 }}>{tk.id}</span>
              </span>
            ))}
          </div>

          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 14 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 5 }}>
                <span>{t.tempLabel}</span>
                <span className="mono">{temp.toFixed(2)}</span>
              </div>
              <input type="range" className="mono-slider" min={0.05} max={1.8} step={0.05} value={temp} onChange={(e) => setTemp(parseFloat(e.target.value))} />
              <div style={{ fontSize: '0.72rem', color: 'var(--fg-muted)', marginTop: 4 }}>{tempHint}</div>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 5 }}>
                <span>{t.topPLabel}</span>
                <span className="mono">{topP.toFixed(2)}</span>
              </div>
              <input type="range" className="mono-slider" min={0.25} max={1.0} step={0.05} value={topP} onChange={(e) => setTopP(parseFloat(e.target.value))} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {dist.map((item) => (
                <div key={item.word} style={{ display: 'grid', gridTemplateColumns: '84px 1fr 44px', alignItems: 'center', gap: 8, opacity: item.inNucleus ? 1 : 0.25 }}>
                  <span className="mono" style={{ fontSize: '0.76rem', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.word}</span>
                  <div style={{ height: 8, background: 'var(--bg-alt)', borderRadius: 99, overflow: 'hidden' }}>
                    <div style={{ width: `${Math.max(2, item.prob * 100)}%`, height: '100%', background: 'var(--accent)', transition: 'width 0.25s ease' }} />
                  </div>
                  <span className="mono" style={{ fontSize: '0.7rem', textAlign: 'right' }}>{(item.prob * 100).toFixed(1)}%</span>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
              <button className="btn btn-primary btn-sm" onClick={handleSample}>
                <Dices size={13} />
                {t.sampleBtn}
              </button>
              <button className="btn btn-ghost btn-sm" onClick={() => setSampled([])}>
                <RotateCcw size={13} />
                {common.reset}
              </button>
              {sampled.map((w, i) => (
                <span key={i} className="tag tag-solid">{w}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
