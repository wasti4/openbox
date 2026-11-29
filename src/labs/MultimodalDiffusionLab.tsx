import React, { useEffect, useRef, useState } from 'react';
import { Eye, Sparkles, Play, Pause, RotateCcw } from 'lucide-react';
import { LabStrings } from '../types/locale';
import { AudienceTier } from '../types/curriculum';
import { observeElementVisibility, startManagedCanvasLoop } from '../utils/canvasLoop';

interface Props {
  t: LabStrings['ch13'];
  tier: AudienceTier;
}

const IMG_SIZE = 224;

// Deterministic 180 particles representing Gaussian noise -> crisp OPENBOX emblem formation
const DIFF_PARTICLES = Array.from({ length: 180 }, (_, i) => {
  const s1 = Math.sin(i * 12.9898) * 43758.5453;
  const s2 = Math.sin(i * 78.233 + 1.4) * 24634.6345;
  const nx = (s1 - Math.floor(s1)) * 2 - 1;
  const ny = (s2 - Math.floor(s2)) * 2 - 1;

  // Target shape: clean geometric nested hex + orbital ring emblem
  const group = i % 3;
  let tx = 0;
  let ty = 0;
  const ang = (i / 180) * Math.PI * 2 * (group === 0 ? 1 : group === 1 ? 2 : 3);
  if (group === 0) {
    tx = Math.cos(ang) * 0.72;
    ty = Math.sin(ang) * 0.72;
  } else if (group === 1) {
    // Diamond core
    const step = (i % 60) / 60;
    const side = Math.floor(step * 4);
    const f = (step * 4) % 1;
    const pts = [
      [0, -0.44],
      [0.44, 0],
      [0, 0.44],
      [-0.44, 0],
    ];
    const p0 = pts[side % 4];
    const p1 = pts[(side + 1) % 4];
    tx = p0[0] + (p1[0] - p0[0]) * f;
    ty = p0[1] + (p1[1] - p0[1]) * f;
  } else {
    tx = Math.cos(ang) * 0.19;
    ty = Math.sin(ang) * 0.19;
  }

  return { nx, ny, tx, ty, r: 1.5 + (i % 3) * 0.6 };
});

export const MultimodalDiffusionLab: React.FC<Props> = ({ t, tier }) => {
  const [tab, setTab] = useState<'vision' | 'diffusion'>('vision');
  const [patchSize, setPatchSize] = useState<number>(16);
  const [diffStep, setDiffStep] = useState<number>(36); // 0..50
  const [cfgScale, setCfgScale] = useState<number>(7.0);
  const [playing, setPlaying] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const patchesPerSide = Math.floor(IMG_SIZE / patchSize);
  const visualTokens = patchesPerSide * patchesPerSide;
  const prefillCostMs = Math.round(18 + visualTokens * 0.24);
  const ocrScore = patchSize === 8 ? 97 : patchSize === 16 ? 88 : 54;

  // Diffusion status classification
  const diffStatusText =
    cfgScale < 3.0 ? t.diffusionStatusLow : cfgScale <= 10.0 ? t.diffusionStatusSweet : t.diffusionStatusBurn;

  // Step auto-player when Diffusion tab is playing & visible
  useEffect(() => {
    if (!playing || tab !== 'diffusion') return;
    const canvas = canvasRef.current;
    let id: number | null = null;

    const tick = () => {
      setDiffStep((prev) => {
        if (prev >= 50) {
          setPlaying(false);
          return 50;
        }
        return prev + 1;
      });
    };

    const startTicker = () => {
      if (id === null) id = window.setInterval(tick, 95);
    };
    const stopTicker = () => {
      if (id !== null) {
        window.clearInterval(id);
        id = null;
      }
    };

    if (!canvas) {
      startTicker();
      return stopTicker;
    }

    const stopVis = observeElementVisibility(canvas, (visible) => {
      if (visible) startTicker();
      else stopTicker();
    });

    return () => {
      stopVis();
      stopTicker();
    };
  }, [playing, tab]);

  // 60fps Visibility-managed Canvas
  useEffect(() => {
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

      if (tab === 'vision') {
        // Left: Synthetic architectural diagram + crisp text inside 224x224 frame
        const boxSize = Math.min(224, h - 48);
        const bx = 28;
        const by = (h - boxSize) * 0.5;

        ctx.fillStyle = '#0f0f0f';
        ctx.fillRect(bx, by, boxSize, boxSize);

        // Draw crisp scene objects inside image frame
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(bx + boxSize * 0.38, by + boxSize * 0.42, boxSize * 0.22, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.fillRect(bx + boxSize * 0.52, by + boxSize * 0.48, boxSize * 0.34, boxSize * 0.3);
        ctx.strokeRect(bx + boxSize * 0.52, by + boxSize * 0.48, boxSize * 0.34, boxSize * 0.3);

        // Small fine text test target
        ctx.fillStyle = patchSize === 32 ? 'rgba(255,255,255,0.32)' : '#ffffff';
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.fillText('ERR-4092 · 98.4%', bx + 16, by + 28);
        ctx.font = '500 8px "JetBrains Mono", monospace';
        ctx.fillText('FINE_OCR_TARGET', bx + 16, by + boxSize - 16);

        // Overlay Patch Grid
        const cells = patchesPerSide;
        const cellPx = boxSize / cells;
        const activeCell = Math.floor((timeMs * 0.004) % (cells * cells));
        const activeR = Math.floor(activeCell / cells);
        const activeC = activeCell % cells;

        ctx.strokeStyle = 'rgba(255,255,255,0.24)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        for (let i = 0; i <= cells; i++) {
          ctx.moveTo(bx + i * cellPx, by);
          ctx.lineTo(bx + i * cellPx, by + boxSize);
          ctx.moveTo(bx, by + i * cellPx);
          ctx.lineTo(bx + boxSize, by + i * cellPx);
        }
        ctx.stroke();

        // Active Patch Scanner Box
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx + activeC * cellPx, by + activeR * cellPx, cellPx, cellPx);

        // Bridge wire to Vision Token sequence on the right
        const seqX = bx + boxSize + 44;
        const seqW = w - seqX - 24;
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(bx + activeC * cellPx + cellPx, by + activeR * cellPx + cellPx * 0.5);
        ctx.lineTo(seqX, h * 0.34);
        ctx.stroke();
        ctx.setLineDash([]);

        // Draw flattened Visual Token Matrix on right
        ctx.fillStyle = '#ffffff';
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillText(`LINEAR PROJECTION → ${visualTokens} VISUAL TOKENS`, seqX, 34);

        const cols = patchSize === 8 ? 18 : patchSize === 16 ? 14 : 7;
        const tileW = Math.min(18, (seqW - 20) / cols - 4);
        const maxDraw = Math.min(visualTokens, cols * 7);
        for (let i = 0; i < maxDraw; i++) {
          const r = Math.floor(i / cols);
          const c = i % cols;
          const isCur = i === activeCell % maxDraw;
          const lum = isCur ? 1 : 0.14 + ((i * 37) % 10) * 0.04;
          ctx.fillStyle = `rgba(255,255,255,${lum.toFixed(2)})`;
          ctx.fillRect(seqX + c * (tileW + 4), 52 + r * (tileW + 4), tileW, tileW);
        }

        // Shared Transformer Residual Stream Bar at bottom right
        const barY = h - 54;
        ctx.strokeStyle = 'rgba(255,255,255,0.3)';
        ctx.strokeRect(seqX, barY, seqW, 28);
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.fillRect(seqX + 2, barY + 2, seqW * 0.62, 24);
        ctx.fillStyle = '#ffffff';
        ctx.font = '600 9.5px "JetBrains Mono", monospace';
        ctx.fillText(`[IMG ×${visualTokens}] + [TEXT PROMPT] → TRANSFORMER`, seqX + 10, barY + 18);
      } else {
        // Tab 2: Iterative Denoising Diffusion Engine
        const cx = w * 0.5;
        const cy = h * 0.52;
        const scaleR = Math.min(w, h) * 0.38;

        const progress = diffStep / 50; // 0 = pure noise, 1 = clean signal
        const cfgNorm = cfgScale / 7.5;
        const focus = Math.pow(progress, 1.35) * Math.min(1.18, 0.35 + cfgNorm * 0.72);
        const clampFocus = Math.min(1, focus);
        const overcooked = Math.max(0, (cfgScale - 10.5) / 4.5) * progress;

        // Subtle telemetry top bar
        ctx.fillStyle = '#ffffff';
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillText(`STEP ${diffStep}/50 · σ_noise=${(1 - clampFocus).toFixed(2)} · CFG=${cfgScale.toFixed(1)}`, 20, 22);

        // Clean reference contour fading in as denoising completes
        if (clampFocus > 0.25) {
          const ringAlpha = Math.max(0, (clampFocus - 0.25) * 0.55);
          ctx.strokeStyle = `rgba(255,255,255,${ringAlpha.toFixed(2)})`;
          ctx.lineWidth = 1.4 + overcooked * 2.8;
          ctx.beginPath();
          ctx.arc(cx, cy, scaleR * 0.72, 0, Math.PI * 2);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(cx, cy - scaleR * 0.44);
          ctx.lineTo(cx + scaleR * 0.44, cy);
          ctx.lineTo(cx, cy + scaleR * 0.44);
          ctx.lineTo(cx - scaleR * 0.44, cy);
          ctx.closePath();
          ctx.stroke();
        }

        // Batched particle cloud coalescing from Gaussian noise to crisp geometry
        ctx.fillStyle = overcooked > 0.2 ? '#ffffff' : 'rgba(255,255,255,0.86)';
        ctx.beginPath();
        for (let i = 0; i < DIFF_PARTICLES.length; i++) {
          const p = DIFF_PARTICLES[i];
          const jitter =
            overcooked > 0.15 ? Math.sin(timeMs * 0.02 + i) * overcooked * 7 : 0;
          const px = cx + (p.nx * (1 - clampFocus) + p.tx * clampFocus) * scaleR + jitter;
          const py = cy + (p.ny * (1 - clampFocus) + p.ty * clampFocus) * scaleR + jitter;
          const pr = p.r * (1 + overcooked * 0.7);
          ctx.moveTo(px + pr, py);
          ctx.arc(px, py, pr, 0, Math.PI * 2);
        }
        ctx.fill();
      }
    };

    return startManagedCanvasLoop(canvas, render);
  }, [tab, patchSize, patchesPerSide, visualTokens, diffStep, cfgScale]);

  return (
    <div className="lab-shell">
      <div className="lab-header">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button className={`btn btn-sm ${tab === 'vision' ? 'btn-active' : 'btn-ghost'}`} onClick={() => setTab('vision')}>
            <Eye size={13} />
            01 · {t.tabVision}
          </button>
          <button className={`btn btn-sm ${tab === 'diffusion' ? 'btn-active' : 'btn-ghost'}`} onClick={() => setTab('diffusion')}>
            <Sparkles size={13} />
            02 · {t.tabDiffusion}
          </button>
        </div>
        <span className="tag tag-solid">
          {tab === 'vision' ? `${visualTokens} TOKENS` : diffStatusText}
        </span>
      </div>

      <div className="lab-body grid-split">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid var(--border-strong)', background: '#060606' }}>
            <canvas ref={canvasRef} width={620} height={280} style={{ width: '100%', height: 'auto', display: 'block' }} />
          </div>
          <p className="mono" style={{ fontSize: '0.73rem', color: 'var(--fg-muted)', lineHeight: 1.5 }}>
            {tab === 'vision' ? t.visionHint : t.diffusionHint}
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {tab === 'vision' ? (
            <>
              <div className="glass-card" style={{ padding: 16 }}>
                <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--fg-muted)', marginBottom: 10 }}>
                  {t.patchSizeLabel} (224×224 px)
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                  {t.patchSizes.map((sz) => (
                    <button
                      key={sz}
                      className={`btn btn-sm ${patchSize === sz ? 'btn-active' : 'btn-ghost'}`}
                      onClick={() => setPatchSize(sz)}
                    >
                      {sz}×{sz} px
                    </button>
                  ))}
                </div>
              </div>

              <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--fg-muted)' }}>{t.visualTokensLabel}</span>
                  <span className="mono" style={{ fontSize: '1.3rem', fontWeight: 700 }}>{visualTokens}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--fg-muted)' }}>{t.prefillCostLabel}</span>
                  <span className="mono" style={{ fontSize: '1.15rem', fontWeight: 700 }}>{prefillCostMs} ms</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--fg-muted)' }}>{t.ocrAccuracyLabel}</span>
                  <span className="mono" style={{ fontSize: '1.15rem', fontWeight: 700 }}>{ocrScore}%</span>
                </div>
              </div>

              {tier === 'advanced' && (
                <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--fg-muted)', padding: '10px 12px', border: '1px solid var(--border)', borderRadius: 10 }}>
                  N_patches = (224 / {patchSize})² = {visualTokens} · Attention scales O(N²) over concatenated [IMG + TEXT]
                </div>
              )}
            </>
          ) : (
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: 16 }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: 6 }}>
                  <span>{t.stepLabel}</span>
                  <span className="mono" style={{ fontWeight: 700 }}>{diffStep} / 50</span>
                </div>
                <input
                  type="range"
                  className="mono-slider"
                  min={0}
                  max={50}
                  step={1}
                  value={diffStep}
                  onChange={(e) => {
                    setPlaying(false);
                    setDiffStep(parseInt(e.target.value, 10));
                  }}
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: 6 }}>
                  <span>{t.cfgLabel}</span>
                  <span className="mono" style={{ fontWeight: 700 }}>{cfgScale.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  className="mono-slider"
                  min={1.0}
                  max={15.0}
                  step={0.5}
                  value={cfgScale}
                  onChange={(e) => setCfgScale(parseFloat(e.target.value))}
                />
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    if (diffStep >= 50) setDiffStep(0);
                    setPlaying((p) => !p);
                  }}
                >
                  {playing ? <Pause size={13} /> : <Play size={13} />}
                  {playing ? t.pauseBtn : t.playBtn}
                </button>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setPlaying(false);
                    setDiffStep(0);
                  }}
                >
                  <RotateCcw size={13} />
                  {t.resetBtn}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
