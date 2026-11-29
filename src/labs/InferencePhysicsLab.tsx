import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Cpu } from 'lucide-react';
import { LabStrings } from '../types/locale';
import { AudienceTier } from '../types/curriculum';
import { startManagedCanvasLoop } from '../utils/canvasLoop';

interface Props {
  t: LabStrings['ch04'];
  tier: AudienceTier;
}

type QuantMode = 'FP16' | 'INT8' | 'INT4';

export const InferencePhysicsLab: React.FC<Props> = ({ t, tier }) => {
  const [promptK, setPromptK] = useState(24); // thousands of tokens
  const [outputToks, setOutputToks] = useState(320);
  const [batchSize, setBatchSize] = useState(4);
  const [kvCache, setKvCache] = useState(true);
  const [prefixCache, setPrefixCache] = useState(true);
  const [quant, setQuant] = useState<QuantMode>('INT8');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Realistic Roofline inference math (modeled on a 32B GQA Transformer on 80GB HBM GPU)
  const weightsGb = quant === 'FP16' ? 62 : quant === 'INT8' ? 32 : 17;
  const kvBytesPerTokKb = quant === 'INT4' ? 48 : quant === 'INT8' ? 64 : 96; // GQA KV footprint
  const totalSeqK = promptK + outputToks / 1000;
  const kvGb = kvCache ? (totalSeqK * 1000 * kvBytesPerTokKb * batchSize) / (1024 * 1024) : 0.4;
  const totalVram = weightsGb + kvGb;
  const oom = totalVram > 80;

  const effectivePrefixHit = kvCache && prefixCache;
  const effectivePrefillK = effectivePrefixHit ? promptK * 0.15 : promptK;
  const quantSpeedup = quant === 'INT4' ? 2.1 : quant === 'INT8' ? 1.45 : 1.0;
  const ttftMs = Math.round((95 + effectivePrefillK * 68 + effectivePrefillK * effectivePrefillK * 0.42) / (quantSpeedup * 0.85));

  // Decode TPOT: HBM bandwidth-bound with KV cache; catastrophic O(N^2) without KV cache
  const baseTpotMs = (28 + (kvGb / 80) * 18) / quantSpeedup;
  const tpotMs = kvCache ? Math.round(baseTpotMs) : Math.round(baseTpotMs * (1 + promptK * 0.9));

  // Estimated API call cost ($) — Output tokens cost 4× Input tokens
  const inputRatePerM = effectivePrefixHit ? 0.45 : 3.0;
  const outputRatePerM = 12.0;
  const inCost = (promptK / 1000) * inputRatePerM;
  const outCost = (outputToks / 1_000_000) * outputRatePerM;
  const estCost = inCost + outCost;

  // Honest Quantization Quality Retention metric
  const qualityRetention =
    quant === 'FP16'
      ? 100
      : quant === 'INT8'
      ? 99.2
      : Math.max(84, +(94.8 - promptK * 0.075).toFixed(1));
  const qualitySub =
    quant === 'FP16' ? t.qualityRef : quant === 'INT8' ? t.qualityMinor : t.qualityDropWarn;

  // Visibility-managed Oscilloscope Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const splitX = Math.min(canvas.width * 0.52, Math.max(canvas.width * 0.16, (ttftMs / (ttftMs + 2200)) * canvas.width * 0.65));
    const cachedPrefillGrad = ctx.createLinearGradient(16, 0, splitX, 0);
    cachedPrefillGrad.addColorStop(0, effectivePrefixHit ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.22)');
    cachedPrefillGrad.addColorStop(1, 'rgba(255,255,255,0.08)');

    const render = (timeMs: number) => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#060606';
      ctx.fillRect(0, 0, w, h);

      // Batched architectural oscilloscope grid in 1 stroke call
      ctx.strokeStyle = 'rgba(255,255,255,0.045)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let gx = 40; gx < w; gx += 40) {
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
      }
      for (let gy = 30; gy < h; gy += 30) {
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
      }
      ctx.stroke();

      // Phase divider line
      ctx.strokeStyle = 'rgba(255,255,255,0.32)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(splitX, 16);
      ctx.lineTo(splitX, h - 18);
      ctx.stroke();
      ctx.setLineDash([]);

      // PREFILL ZONE (Left): parallel luminous wavefront burst
      ctx.fillStyle = cachedPrefillGrad;
      ctx.fillRect(16, 30, Math.max(8, splitX - 20), h - 56);

      // Animated parallel Prefill matrix lanes
      const lanes = 7;
      const sweepPos = ((timeMs * 0.0012) % 1) * (splitX - 24);
      for (let l = 0; l < lanes; l++) {
        const ly = 44 + (l / (lanes - 1)) * (h - 86);
        ctx.strokeStyle = effectivePrefixHit && l < 5 ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.68)';
        ctx.lineWidth = effectivePrefixHit && l < 5 ? 1 : 2;
        ctx.beginPath();
        ctx.moveTo(20, ly);
        ctx.lineTo(splitX - 6, ly);
        ctx.stroke();

        // Parallel compute pulse
        if (!effectivePrefixHit || l >= 5) {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(20 + sweepPos, ly, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // DECODE ZONE (Right): discrete sequential token ticks
      const tickSpacing = Math.max(12, Math.min(54, tpotMs * 0.65));
      const speedPxPerMs = kvCache ? 0.09 * quantSpeedup : 0.018;
      const scrollOffset = (timeMs * speedPxPerMs) % tickSpacing;

      for (let x = splitX + 12 + scrollOffset; x < w - 16; x += tickSpacing) {
        const pulseH = kvCache ? 48 : 22 + Math.sin(x * 0.2) * 14;
        const midY = h * 0.52;
        ctx.strokeStyle = kvCache ? 'rgba(255,255,255,0.88)' : 'rgba(255,255,255,0.45)';
        ctx.lineWidth = kvCache ? 2.2 : 1.4;
        ctx.beginPath();
        ctx.moveTo(x, midY - pulseH / 2);
        ctx.lineTo(x, midY + pulseH / 2);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(x, midY - pulseH / 2, 2.5, 0, Math.PI * 2);
        ctx.fill();

        // If KV-Cache is OFF, draw backward O(N^2) recomputation drag arcs!
        if (!kvCache) {
          ctx.strokeStyle = 'rgba(255,255,255,0.16)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x, midY + 14);
          ctx.quadraticCurveTo((x + 20) / 2, h - 14, 24, midY + 14);
          ctx.stroke();
        }
      }

      // Labels (left-aligned PREFILL and right-aligned DECODE so they never overlap even on fast Prefix Cache hits)
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      ctx.fillText(`PREFILL (${ttftMs}ms TTFT)`, 20, 20);
      ctx.textAlign = 'right';
      ctx.fillText(`DECODE (${tpotMs}ms/tok · ${Math.round(1000 / Math.max(1, tpotMs))} tok/s)`, w - 20, 20);
      ctx.textAlign = 'left';
    };

    return startManagedCanvasLoop(canvas, render);
  }, [ttftMs, tpotMs, kvCache, effectivePrefixHit, quantSpeedup]);

  const weightsPct = Math.min(100, (weightsGb / 80) * 100);
  const kvPct = Math.min(100 - weightsPct, (kvGb / 80) * 100);

  return (
    <div className="lab-shell">
      <div className="lab-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Cpu size={16} />
          <span className="mono" style={{ fontSize: '0.72rem', letterSpacing: '0.14em' }}>
            {t.prefillDeck}
          </span>
        </div>
        <span className={`tag ${effectivePrefixHit ? 'tag-solid' : ''}`}>
          {effectivePrefixHit ? t.prefixLocked : t.prefixMiss}
        </span>
      </div>

      <div className="lab-body">
        {/* Live 5-Gauge Telemetry Strip */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: 12, marginBottom: 20 }}>
          <div className="glass-card" style={{ padding: '14px 16px' }}>
            <div className="mono" style={{ fontSize: '0.66rem', color: 'var(--fg-muted)' }}>{t.ttft}</div>
            <div className="mono" style={{ fontSize: '1.42rem', fontWeight: 700, marginTop: 4 }}>
              {ttftMs >= 1000 ? `${(ttftMs / 1000).toFixed(2)}s` : `${ttftMs}ms`}
            </div>
          </div>
          <div className="glass-card" style={{ padding: '14px 16px' }}>
            <div className="mono" style={{ fontSize: '0.66rem', color: 'var(--fg-muted)' }}>{t.tpot}</div>
            <div className="mono" style={{ fontSize: '1.42rem', fontWeight: 700, marginTop: 4 }}>
              {tpotMs}ms
            </div>
          </div>
          <div className="glass-card" style={{ padding: '14px 16px', borderColor: oom ? '#ffffff' : 'var(--border)' }}>
            <div className="mono" style={{ fontSize: '0.66rem', color: 'var(--fg-muted)' }}>{t.vramUsed}</div>
            <div className="mono" style={{ fontSize: '1.42rem', fontWeight: 700, marginTop: 4 }}>
              {totalVram.toFixed(1)} / 80 GB
            </div>
          </div>
          <div className="glass-card" style={{ padding: '14px 16px', borderColor: quant === 'INT4' ? 'rgba(255,255,255,0.42)' : 'var(--border)' }}>
            <div className="mono" style={{ fontSize: '0.66rem', color: 'var(--fg-muted)' }}>{t.qualityLabel}</div>
            <div className="mono" style={{ fontSize: '1.42rem', fontWeight: 700, marginTop: 4 }}>
              {qualityRetention}%
            </div>
            <div className="mono" style={{ fontSize: '0.62rem', color: 'var(--fg-muted)', marginTop: 2 }}>
              {quant}
            </div>
          </div>
          <div className="glass-card" style={{ padding: '14px 16px' }}>
            <div className="mono" style={{ fontSize: '0.66rem', color: 'var(--fg-muted)' }}>{t.estCost}</div>
            <div className="mono" style={{ fontSize: '1.42rem', fontWeight: 700, marginTop: 4 }}>
              ${estCost.toFixed(4)}
            </div>
            <div className="mono" style={{ fontSize: '0.6rem', color: 'var(--fg-muted)', marginTop: 2 }}>
              {t.costBreakdown}: ${inCost.toFixed(4)} / ${outCost.toFixed(4)}
            </div>
          </div>
        </div>

        <div className="grid-split">
          {/* Left: Oscilloscope + VRAM Rack */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid var(--border-strong)', background: '#060606' }}>
              <canvas ref={canvasRef} width={660} height={210} style={{ width: '100%', height: 'auto', display: 'block' }} />
            </div>

            {!kvCache && (
              <div className="mono" style={{ padding: '10px 14px', borderRadius: 10, background: '#ffffff', color: '#050505', fontSize: '0.76rem', display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
                <AlertTriangle size={15} />
                {t.noKvWarning}
              </div>
            )}

            {quant === 'INT4' && (
              <div className="mono" style={{ padding: '10px 14px', borderRadius: 10, background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.35)', color: '#f4f4f4', fontSize: '0.74rem', display: 'flex', alignItems: 'flex-start', gap: 8, lineHeight: 1.5 }}>
                <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{qualitySub}</span>
              </div>
            )}

            {/* Deck 2: GPU VRAM Allocation Rack */}
            <div className="glass-card" style={{ padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--fg-muted)' }}>{t.vramDeck}</span>
                <span className="mono" style={{ fontSize: '0.72rem', fontWeight: 700 }}>
                  {oom ? 'OOM · EXCEEDS 80GB HBM!' : `${Math.round((totalVram / 80) * 100)}% USED`}
                </span>
              </div>
              <div style={{ height: 36, borderRadius: 8, border: '1px solid var(--border-strong)', background: '#050505', display: 'flex', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${weightsPct}%`,
                    background: '#ffffff',
                    color: '#050505',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.66rem',
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 700,
                    transition: 'width 0.3s ease',
                  }}
                >
                  {t.weightsTag} ({weightsGb}GB)
                </div>
                <div
                  style={{
                    width: `${kvPct}%`,
                    background: 'repeating-linear-gradient(45deg, rgba(255,255,255,0.42), rgba(255,255,255,0.42) 5px, rgba(255,255,255,0.18) 5px, rgba(255,255,255,0.18) 10px)',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.64rem',
                    fontFamily: 'var(--font-mono)',
                    transition: 'width 0.3s ease',
                    overflow: 'hidden',
                  }}
                >
                  {kvPct > 10 ? `${t.kvTag} (${kvGb.toFixed(1)}GB)` : ''}
                </div>
              </div>
              {tier === 'advanced' && (
                <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--fg-muted)', marginTop: 8 }}>
                  Roofline: Prefill = Compute-Bound GEMM · Decode = HBM Bandwidth-Bound GEMV ({quant})
                </div>
              )}
            </div>
          </div>

          {/* Right: Hardware Controls */}
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.84rem' }}>
                <span>{t.promptLen}</span>
                <span className="mono" style={{ fontWeight: 600 }}>{promptK}K tok</span>
              </div>
              <input type="range" className="mono-slider" min={2} max={128} step={2} value={promptK} onChange={(e) => setPromptK(parseInt(e.target.value, 10))} />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.84rem' }}>
                <span>{t.outputLen}</span>
                <span className="mono" style={{ fontWeight: 600 }}>{outputToks} tok</span>
              </div>
              <input type="range" className="mono-slider" min={64} max={2048} step={64} value={outputToks} onChange={(e) => setOutputToks(parseInt(e.target.value, 10))} />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.84rem' }}>
                <span>{t.batchSize}</span>
                <span className="mono" style={{ fontWeight: 600 }}>×{batchSize}</span>
              </div>
              <input type="range" className="mono-slider" min={1} max={16} step={1} value={batchSize} onChange={(e) => setBatchSize(parseInt(e.target.value, 10))} />
            </div>

            <div>
              <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--fg-muted)', marginBottom: 8 }}>{t.quantLabel}</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
                {(['FP16', 'INT8', 'INT4'] as QuantMode[]).map((q) => (
                  <button key={q} className={`btn btn-sm ${quant === q ? 'btn-active' : 'btn-ghost'}`} onClick={() => setQuant(q)}>
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, borderTop: '1px solid var(--border)', paddingTop: 12 }}>
              <button className={`btn btn-sm ${kvCache ? 'btn-active' : 'btn-ghost'}`} style={{ justifyContent: 'space-between', textAlign: 'left', width: '100%' }} onClick={() => setKvCache((v) => !v)}>
                <span>{t.kvCache}</span>
                <span className="mono" style={{ flexShrink: 0 }}>{kvCache ? 'ON' : 'OFF'}</span>
              </button>
              <button
                className={`btn btn-sm ${effectivePrefixHit ? 'btn-active' : 'btn-ghost'}`}
                style={{ justifyContent: 'space-between', textAlign: 'left', width: '100%' }}
                disabled={!kvCache}
                onClick={() => setPrefixCache((v) => !v)}
              >
                <span>{t.prefixCache}</span>
                <span className="mono" style={{ flexShrink: 0 }}>{!kvCache ? 'N/A' : prefixCache ? 'HIT' : 'MISS'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
