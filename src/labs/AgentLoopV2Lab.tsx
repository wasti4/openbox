import React, { useEffect, useRef, useState } from 'react';
import { Play, StepForward, RotateCcw, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { LabStrings } from '../types/locale';
import { AudienceTier } from '../types/curriculum';
import { observeElementVisibility, startManagedCanvasLoop } from '../utils/canvasLoop';

interface Props {
  t: LabStrings['ch08'];
  common: LabStrings['common'];
  tier: AudienceTier;
}

export const AgentLoopV2Lab: React.FC<Props> = ({ t, common }) => {
  const [scenIdx, setScenIdx] = useState(0);
  const [faultIdx, setFaultIdx] = useState(0); // 0 Healthy, 1 Bad Schema, 2 429, 3 Vague 500
  const [actionable, setActionable] = useState(true);
  const [stepCap, setStepCap] = useState(true);

  const [stepIdx, setStepIdx] = useState(-1);
  const [phaseIdx, setPhaseIdx] = useState(0); // 0=goal, 1=think, 2=call, 3=runtime, 4=observe, 5=done
  const [retries, setRetries] = useState(0);
  const [autoRun, setAutoRun] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scenario = t.scenarios[scenIdx] ?? t.scenarios[0];

  const isSpiral = faultIdx === 3 && !actionable && retries >= 2;

  const reset = () => {
    setAutoRun(false);
    setStepIdx(-1);
    setPhaseIdx(0);
    setRetries(0);
  };

  const advance = () => {
    if (phaseIdx === 5) {
      setAutoRun(false);
      return;
    }
    if (isSpiral && stepCap && retries >= 4) {
      setAutoRun(false);
      return;
    }
    if (phaseIdx === 0) {
      setStepIdx(0);
      setPhaseIdx(1);
      return;
    }
    if (phaseIdx < 4) {
      setPhaseIdx((p) => p + 1);
      return;
    }
    // phaseIdx === 4 (Observe)
    if (faultIdx > 0 && stepIdx === 0) {
      if (faultIdx === 3 && !actionable) {
        setRetries((r) => r + 1);
        setPhaseIdx(1);
        return;
      }
      const neededRetries = !actionable ? 2 : 1;
      if (retries < neededRetries) {
        setRetries((r) => r + 1);
        setPhaseIdx(1);
        return;
      }
    }
    if (stepIdx + 1 < scenario.steps.length) {
      setStepIdx((s) => s + 1);
      setPhaseIdx(1);
    } else {
      setPhaseIdx(5);
      setAutoRun(false);
    }
  };

  const advanceRef = useRef(advance);
  advanceRef.current = advance;

  useEffect(() => {
    if (!autoRun) return;
    const canvas = canvasRef.current;
    let id: number | null = null;

    const startTicker = () => {
      if (id === null) id = window.setInterval(() => advanceRef.current(), 820);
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
  }, [autoRun]);

  const curStep = stepIdx >= 0 ? scenario.steps[Math.min(stepIdx, scenario.steps.length - 1)] : null;
  const ctxTokens =
    3800 +
    retries * 1450 +
    scenario.steps.slice(0, Math.max(0, stepIdx + (phaseIdx >= 4 ? 1 : 0))).reduce((a, s) => a + s.tokens, 0);

  // Visibility-managed Orbital ReAct Telemetry Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cachedBg = ctx.createRadialGradient(
      canvas.width * 0.5,
      canvas.height * 0.5,
      12,
      canvas.width * 0.5,
      canvas.height * 0.5,
      canvas.width * 0.55
    );
    cachedBg.addColorStop(0, '#141414');
    cachedBg.addColorStop(1, '#050505');

    const render = (timeMs: number) => {
      const w = canvas.width;
      const h = canvas.height;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const orbitR = Math.min(w, h) * 0.31;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = cachedBg;
      ctx.fillRect(0, 0, w, h);

      // Orbital track
      ctx.strokeStyle = isSpiral ? 'rgba(255,255,255,0.65)' : 'rgba(255,255,255,0.16)';
      ctx.lineWidth = isSpiral ? 2 : 1.3;
      ctx.setLineDash(isSpiral ? [6, 5] : []);
      ctx.beginPath();
      ctx.arc(cx, cy, orbitR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Pulsing central Context Token Core (grows with ctxTokens!)
      const fillRatio = Math.min(1, ctxTokens / 16000);
      const coreR = 26 + fillRatio * 24 + Math.sin(timeMs * 0.004) * 2;
      const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, coreR * 1.9);
      glow.addColorStop(0, 'rgba(255,255,255,0.28)');
      glow.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, coreR * 1.9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0a0a0a';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(`${(ctxTokens / 1000).toFixed(1)}K`, cx, cy + 1);
      ctx.font = '500 8px "JetBrains Mono", monospace';
      ctx.fillStyle = '#999';
      ctx.fillText('CONTEXT', cx, cy + 13);

      // Active comet arc pulsing toward current phase
      const targetAngle = -Math.PI / 2 + (phaseIdx / 6) * Math.PI * 2;
      const cometAngle = targetAngle - 0.35 + ((timeMs * 0.002) % 0.35);
      const px = cx + Math.cos(cometAngle) * orbitR;
      const py = cy + Math.sin(cometAngle) * orbitR;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px, py, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // 6 Orbital Nodes
      t.nodes.forEach((label, idx) => {
        const ang = -Math.PI / 2 + (idx / 6) * Math.PI * 2;
        const nx = cx + Math.cos(ang) * orbitR;
        const ny = cy + Math.sin(ang) * orbitR;
        const active = idx === phaseIdx;

        if (active) {
          ctx.strokeStyle = 'rgba(255,255,255,0.55)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(nx, ny, 16 + Math.sin(timeMs * 0.007) * 3, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.fillStyle = active ? '#ffffff' : '#111111';
        ctx.strokeStyle = active ? '#ffffff' : 'rgba(255,255,255,0.34)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(nx, ny, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.font = '700 9px "JetBrains Mono", monospace';
        ctx.fillStyle = active ? '#050505' : '#cccccc';
        ctx.fillText(`0${idx + 1}`, nx, ny + 3);

        const lx = cx + Math.cos(ang) * (orbitR + 30);
        const ly = cy + Math.sin(ang) * (orbitR + 24);
        ctx.font = `${active ? '700' : '500'} 9.5px "JetBrains Mono", monospace`;
        ctx.fillStyle = active ? '#ffffff' : '#888888';
        ctx.fillText(label.slice(3), lx, ly + 3);
      });

      ctx.textAlign = 'left';
    };

    return startManagedCanvasLoop(canvas, render);
  }, [phaseIdx, ctxTokens, isSpiral, t.nodes]);

  const activeObs = (() => {
    if (!curStep || phaseIdx < 4) return '// awaiting runtime observation...';
    if (faultIdx > 0 && stepIdx === 0 && retries <= (faultIdx === 3 && !actionable ? 99 : 0)) {
      if (faultIdx === 1) return actionable ? '400 Schema Error: field "cmd" expects string, got array. Retry with {"cmd":"npm test"}.' : '400 Error';
      if (faultIdx === 2) return actionable ? '429 Rate Limit: retry_after=1s. Backing off cleanly...' : '429 Too Many Requests';
      return actionable ? '500 Tool Fault: database read-replica offline. Switch to log-archive tool.' : '500 Internal Server Error';
    }
    return curStep.obs;
  })();

  return (
    <div className="lab-shell">
      <div className="lab-header">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {t.scenarios.map((s, idx) => (
            <button key={s.id} className={`btn btn-sm ${scenIdx === idx ? 'btn-active' : 'btn-ghost'}`} onClick={() => { setScenIdx(idx); reset(); }}>
              {s.title}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-primary btn-sm" onClick={() => { if (phaseIdx === 5) reset(); setAutoRun((a) => !a); }}>
            <Play size={13} />
            {autoRun ? common.pause : common.play}
          </button>
          <button className="btn btn-sm" onClick={() => { setAutoRun(false); advance(); }}>
            <StepForward size={13} />
            {common.step}
          </button>
          <button className="btn btn-ghost btn-sm" onClick={reset}>
            <RotateCcw size={13} />
            {common.reset}
          </button>
        </div>
      </div>

      <div className="lab-body grid-split">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid var(--border-strong)', background: '#050505' }}>
            <canvas ref={canvasRef} width={580} height={330} style={{ width: '100%', height: 'auto', display: 'block' }} />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
            <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--fg-muted)' }}>{t.faultLabel}:</span>
            {t.faults.map((f, idx) => (
              <button key={f} className={`btn btn-sm ${faultIdx === idx ? 'btn-active' : 'btn-ghost'}`} onClick={() => { setFaultIdx(idx); reset(); }}>
                {f}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button className={`btn btn-sm ${actionable ? 'btn-active' : 'btn-ghost'}`} onClick={() => { setActionable((v) => !v); reset(); }}>
              {t.actionableErrors}: {actionable ? 'ON' : 'OFF'}
            </button>
            <button className={`btn btn-sm ${stepCap ? 'btn-active' : 'btn-ghost'}`} onClick={() => setStepCap((v) => !v)}>
              {t.stepCap}: {stepCap ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="glass-card" style={{ padding: 14 }}>
            <div className="mono" style={{ fontSize: '0.66rem', color: 'var(--fg-muted)', marginBottom: 4 }}>MISSION //</div>
            <div style={{ fontSize: '0.88rem' }}>{scenario.goal}</div>
          </div>

          {isSpiral && (
            <div className="mono" style={{ padding: '10px 14px', borderRadius: 10, background: '#ffffff', color: '#050505', fontSize: '0.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertTriangle size={15} />
              {t.spiralAlert}
            </div>
          )}

          <div className="glass-card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div>
              <div className="mono" style={{ fontSize: '0.66rem', color: 'var(--fg-muted)' }}>{t.thoughtLbl}</div>
              <div style={{ fontSize: '0.86rem', marginTop: 4 }}>{curStep ? curStep.thought : '—'}</div>
            </div>
            <div>
              <div className="mono" style={{ fontSize: '0.66rem', color: 'var(--fg-muted)' }}>{t.callLbl}</div>
              <pre className="mono" style={{ background: '#050505', border: '1px solid var(--border)', borderRadius: 7, padding: '8px 10px', fontSize: '0.74rem', marginTop: 4, whiteSpace: 'pre-wrap' }}>
                {curStep && phaseIdx >= 2 ? `${curStep.tool}(${curStep.args})` : '// waiting...'}
              </pre>
            </div>
            <div>
              <div className="mono" style={{ fontSize: '0.66rem', color: 'var(--fg-muted)' }}>{t.obsLbl}</div>
              <div className="mono" style={{ background: '#050505', border: '1px solid var(--border)', borderRadius: 7, padding: '8px 10px', fontSize: '0.74rem', marginTop: 4, color: '#ddd' }}>
                {activeObs}
              </div>
            </div>
          </div>

          {phaseIdx === 5 && (
            <div style={{ padding: '14px 16px', borderRadius: 12, background: '#ffffff', color: '#050505' }}>
              <div className="mono" style={{ fontSize: '0.68rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <CheckCircle2 size={14} />
                {t.resultLbl}
              </div>
              <p style={{ fontSize: '0.86rem', lineHeight: 1.5 }}>{scenario.final}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
