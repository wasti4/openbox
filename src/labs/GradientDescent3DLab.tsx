import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, StepForward } from 'lucide-react';
import { LabStrings } from '../types/locale';
import { AudienceTier } from '../types/curriculum';
import { observeElementVisibility, startManagedCanvasLoop } from '../utils/canvasLoop';

interface Props {
  t: LabStrings['ch01'];
  common: LabStrings['common'];
  tier: AudienceTier;
}

type LandscapeKind = 0 | 1 | 2;

function evalLoss(x: number, y: number, kind: LandscapeKind): number {
  if (kind === 0) {
    // Dual basin: global minimum (-0.85, 0.5) & local trap (0.95, -0.7)
    const bowl = 0.25 * (x * x + y * y);
    const globalWell = -1.65 * Math.exp(-((x + 0.85) ** 2 + (y - 0.5) ** 2) / 0.52);
    const localWell = -0.95 * Math.exp(-((x - 0.95) ** 2 + (y + 0.7) ** 2) / 0.36);
    return bowl + globalWell + localWell + 1.65;
  }
  if (kind === 1) {
    // Saddle plateau + valley drop
    const saddle = 0.28 * (x * x - 0.55 * y * y) + 0.08 * (y ** 4);
    const sink = -1.1 * Math.exp(-((x + 0.2) ** 2 + (y - 1.35) ** 2) / 0.65);
    return Math.max(0.05, saddle + sink + 1.35);
  }
  // Narrow ill-conditioned ravine (Rosenbrock-like)
  return Math.min(4.2, 0.12 * (x + 1.0) ** 2 + 1.15 * (y - 0.35 * x * x + 0.3) ** 2 + 0.18);
}

function evalGrad(x: number, y: number, kind: LandscapeKind): [number, number] {
  const eps = 1e-4;
  return [
    (evalLoss(x + eps, y, kind) - evalLoss(x - eps, y, kind)) / (2 * eps),
    (evalLoss(x, y + eps, kind) - evalLoss(x, y - eps, kind)) / (2 * eps),
  ];
}

const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));
const W1 = [
  [1.1, -0.4, 0.7, 0.85],
  [0.65, 1.25, -0.3, 0.5],
  [0.5, 0.75, 1.15, -0.25],
];
const W2 = [0.95, 1.05, 0.8, 0.6];

interface OptState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  mx: number;
  my: number;
  sx: number;
  sy: number;
  trail: { x: number; y: number; z: number }[];
  alive: boolean;
}

const DOMAIN = 2.0;

export const GradientDescent3DLab: React.FC<Props> = ({ t, common, tier }) => {
  const [tab, setTab] = useState<'terrain' | 'network'>('terrain');
  const [landscape, setLandscape] = useState<LandscapeKind>(0);
  const [lr, setLr] = useState(0.18);
  const [momentum, setMomentum] = useState(0.75);
  const [running, setRunning] = useState(false);
  const [steps, setSteps] = useState(0);
  const [bestLoss, setBestLoss] = useState(() => evalLoss(1.35, 1.15, 0));
  const [status, setStatus] = useState<'ready' | 'running' | 'converged' | 'trap' | 'diverged'>('ready');
  const [lossCurves, setLossCurves] = useState<{ sgd: number[]; mom: number[]; adam: number[] }>({
    sgd: [],
    mom: [],
    adam: [],
  });

  // Neural tab states
  const [nnPreset, setNnPreset] = useState(0);
  const [nnInputs, setNnInputs] = useState<[number, number, number]>([0.75, 0.45, 0.35]);
  const [nnGain, setNnGain] = useState(1.0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const camRef = useRef({ yaw: -0.68, pitch: 0.62, dragging: false, lastX: 0, lastY: 0, moved: false });
  const meshHitRef = useRef<{ wx: number; wy: number; sx: number; sy: number }[]>([]);

  const makeOpt = useCallback(
    (x0: number, y0: number, kind: LandscapeKind): OptState => ({
      x: x0,
      y: y0,
      vx: 0,
      vy: 0,
      mx: 0,
      my: 0,
      sx: 0,
      sy: 0,
      trail: [{ x: x0, y: y0, z: evalLoss(x0, y0, kind) }],
      alive: true,
    }),
    []
  );

  const optsRef = useRef<{ sgd: OptState; mom: OptState; adam: OptState; tStep: number }>({
    sgd: makeOpt(1.35, 1.15, 0),
    mom: makeOpt(1.35, 1.15, 0),
    adam: makeOpt(1.35, 1.15, 0),
    tStep: 0,
  });

  const resetAll = useCallback(
    (x0 = 1.35, y0 = 1.15, kind: LandscapeKind = landscape) => {
      setRunning(false);
      optsRef.current = {
        sgd: makeOpt(x0, y0, kind),
        mom: makeOpt(x0, y0, kind),
        adam: makeOpt(x0, y0, kind),
        tStep: 0,
      };
      const l0 = evalLoss(x0, y0, kind);
      setSteps(0);
      setBestLoss(l0);
      setLossCurves({ sgd: [l0], mom: [l0], adam: [l0] });
      setStatus('ready');
    },
    [landscape, makeOpt]
  );

  const stepOptimizers = useCallback(() => {
    const o = optsRef.current;
    o.tStep += 1;
    const tStep = o.tStep;

    // 1. Vanilla SGD
    if (o.sgd.alive) {
      const [gx, gy] = evalGrad(o.sgd.x, o.sgd.y, landscape);
      o.sgd.x -= lr * 0.6 * gx;
      o.sgd.y -= lr * 0.6 * gy;
      if (Math.abs(o.sgd.x) > DOMAIN * 1.15 || Math.abs(o.sgd.y) > DOMAIN * 1.15) o.sgd.alive = false;
      else o.sgd.trail = [...o.sgd.trail.slice(-85), { x: o.sgd.x, y: o.sgd.y, z: evalLoss(o.sgd.x, o.sgd.y, landscape) }];
    }

    // 2. Momentum
    if (o.mom.alive) {
      const [gx, gy] = evalGrad(o.mom.x, o.mom.y, landscape);
      o.mom.vx = momentum * o.mom.vx - lr * 0.55 * gx;
      o.mom.vy = momentum * o.mom.vy - lr * 0.55 * gy;
      o.mom.x += o.mom.vx;
      o.mom.y += o.mom.vy;
      if (Math.abs(o.mom.x) > DOMAIN * 1.15 || Math.abs(o.mom.y) > DOMAIN * 1.15) o.mom.alive = false;
      else o.mom.trail = [...o.mom.trail.slice(-85), { x: o.mom.x, y: o.mom.y, z: evalLoss(o.mom.x, o.mom.y, landscape) }];
    }

    // 3. Adam
    if (o.adam.alive) {
      const [gx, gy] = evalGrad(o.adam.x, o.adam.y, landscape);
      const b1 = 0.85;
      const b2 = 0.99;
      o.adam.mx = b1 * o.adam.mx + (1 - b1) * gx;
      o.adam.my = b1 * o.adam.my + (1 - b1) * gy;
      o.adam.sx = b2 * o.adam.sx + (1 - b2) * gx * gx;
      o.adam.sy = b2 * o.adam.sy + (1 - b2) * gy * gy;
      const mhx = o.adam.mx / (1 - b1 ** tStep);
      const mhy = o.adam.my / (1 - b1 ** tStep);
      const shx = o.adam.sx / (1 - b2 ** tStep);
      const shy = o.adam.sy / (1 - b2 ** tStep);
      o.adam.x -= (lr * 0.45 * mhx) / (Math.sqrt(shx) + 1e-4);
      o.adam.y -= (lr * 0.45 * mhy) / (Math.sqrt(shy) + 1e-4);
      if (Math.abs(o.adam.x) > DOMAIN * 1.15 || Math.abs(o.adam.y) > DOMAIN * 1.15) o.adam.alive = false;
      else o.adam.trail = [...o.adam.trail.slice(-85), { x: o.adam.x, y: o.adam.y, z: evalLoss(o.adam.x, o.adam.y, landscape) }];
    }

    const lSgd = o.sgd.alive ? evalLoss(o.sgd.x, o.sgd.y, landscape) : 4.2;
    const lMom = o.mom.alive ? evalLoss(o.mom.x, o.mom.y, landscape) : 4.2;
    const lAdam = o.adam.alive ? evalLoss(o.adam.x, o.adam.y, landscape) : 4.2;
    const minL = Math.min(lSgd, lMom, lAdam);

    setSteps(tStep);
    setBestLoss(minL);
    setLossCurves((prev) => ({
      sgd: [...prev.sgd.slice(-55), lSgd],
      mom: [...prev.mom.slice(-55), lMom],
      adam: [...prev.adam.slice(-55), lAdam],
    }));

    if (!o.sgd.alive && !o.mom.alive && !o.adam.alive) {
      setStatus('diverged');
      setRunning(false);
    } else if (minL < 0.34 && tStep > 10) {
      setStatus('converged');
      if (tStep > 45) setRunning(false);
    } else if (tStep > 95) {
      setStatus(minL < 0.45 ? 'converged' : 'trap');
      setRunning(false);
    }
  }, [landscape, lr, momentum]);

  useEffect(() => {
    if (!running) return;
    setStatus('running');
    const canvas = canvasRef.current;
    let id: number | null = null;

    const startTicker = () => {
      if (id === null) id = window.setInterval(stepOptimizers, 55);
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
  }, [running, stepOptimizers]);

  // Visibility-managed 3D Wireframe Canvas renderer with precomputed height grid
  useEffect(() => {
    if (tab !== 'terrain') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const GRID = 26;
    const STRIDE = GRID + 1;
    const heightGrid = new Float32Array(STRIDE * STRIDE);
    for (let r = 0; r <= GRID; r++) {
      const wy = ((r / GRID) * 2 - 1) * DOMAIN;
      for (let c = 0; c <= GRID; c++) {
        const wx = ((c / GRID) * 2 - 1) * DOMAIN;
        heightGrid[r * STRIDE + c] = evalLoss(wx, wy, landscape);
      }
    }

    const cachedBg = ctx.createRadialGradient(
      canvas.width * 0.5,
      canvas.height * 0.48,
      20,
      canvas.width * 0.5,
      canvas.height * 0.5,
      canvas.width * 0.65
    );
    cachedBg.addColorStop(0, '#131313');
    cachedBg.addColorStop(1, '#050505');

    const projSx = new Float32Array(STRIDE * STRIDE);
    const projSy = new Float32Array(STRIDE * STRIDE);
    const projDepth = new Float32Array(STRIDE * STRIDE);
    const quads = Array.from({ length: GRID * GRID }, () => ({ r: 0, c: 0, depth: 0, avgZ: 0 }));

    const project3D = (wx: number, wy: number, wz: number, w: number, h: number) => {
      const { yaw, pitch } = camRef.current;
      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);

      const x1 = wx * cy - wy * sy;
      const y1 = wx * sy + wy * cy;
      const zCentered = (wz - 1.35) * 0.72;
      const y2 = y1 * cp - zCentered * sp;
      const z2 = y1 * sp + zCentered * cp;

      const fov = 5.4;
      const scale = fov / (fov + y2 + 2.8);
      const unit = Math.min(w, h) * 0.255;
      return {
        sx: w * 0.5 + x1 * unit * scale,
        sy: h * 0.54 - z2 * unit * scale,
        depth: y2,
        scale,
      };
    };

    const render = (timeMs: number) => {
      const w = canvas.width;
      const h = canvas.height;
      if (!camRef.current.dragging && !running) {
        camRef.current.yaw += 0.0014;
      }

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = cachedBg;
      ctx.fillRect(0, 0, w, h);

      const { yaw, pitch } = camRef.current;
      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);
      const fov = 5.4;
      const unit = Math.min(w, h) * 0.255;

      const hitPts: { wx: number; wy: number; sx: number; sy: number }[] = [];
      for (let r = 0; r <= GRID; r++) {
        const wy = ((r / GRID) * 2 - 1) * DOMAIN;
        for (let c = 0; c <= GRID; c++) {
          const idx = r * STRIDE + c;
          const wx = ((c / GRID) * 2 - 1) * DOMAIN;
          const wz = heightGrid[idx];
          const x1 = wx * cy - wy * sy;
          const y1 = wx * sy + wy * cy;
          const zCentered = (wz - 1.35) * 0.72;
          const y2 = y1 * cp - zCentered * sp;
          const z2 = y1 * sp + zCentered * cp;
          const scale = fov / (fov + y2 + 2.8);
          const sx = w * 0.5 + x1 * unit * scale;
          const syPos = h * 0.54 - z2 * unit * scale;
          projSx[idx] = sx;
          projSy[idx] = syPos;
          projDepth[idx] = y2;
          if (r % 2 === 0 && c % 2 === 0) hitPts.push({ wx, wy, sx, sy: syPos });
        }
      }
      meshHitRef.current = hitPts;

      let qIdx = 0;
      for (let r = 0; r < GRID; r++) {
        for (let c = 0; c < GRID; c++) {
          const iA = r * STRIDE + c;
          const iB = iA + 1;
          const iD = (r + 1) * STRIDE + c + 1;
          const iE = (r + 1) * STRIDE + c;
          const q = quads[qIdx++];
          q.r = r;
          q.c = c;
          q.depth = (projDepth[iA] + projDepth[iB] + projDepth[iD] + projDepth[iE]) * 0.25;
          q.avgZ = (heightGrid[iA] + heightGrid[iB] + heightGrid[iD] + heightGrid[iE]) * 0.25;
        }
      }
      quads.sort((p, q) => q.depth - p.depth);

      ctx.lineWidth = 0.75;
      for (let i = 0; i < quads.length; i++) {
        const q = quads[i];
        const iA = q.r * STRIDE + q.c;
        const iB = iA + 1;
        const iD = (q.r + 1) * STRIDE + q.c + 1;
        const iE = (q.r + 1) * STRIDE + q.c;
        const hNorm = Math.max(0, Math.min(1, (q.avgZ - 0.15) / 2.6));
        const fillLum = Math.floor(8 + hNorm * 30);
        ctx.beginPath();
        ctx.moveTo(projSx[iA], projSy[iA]);
        ctx.lineTo(projSx[iB], projSy[iB]);
        ctx.lineTo(projSx[iD], projSy[iD]);
        ctx.lineTo(projSx[iE], projSy[iE]);
        ctx.closePath();
        ctx.fillStyle = `rgba(${fillLum},${fillLum},${fillLum},0.82)`;
        ctx.fill();
        ctx.strokeStyle = `rgba(255,255,255,${(0.06 + hNorm * 0.2).toFixed(2)})`;
        ctx.stroke();
      }

      // Global Min pulsing beacon
      const gmPos: [number, number] = landscape === 0 ? [-0.85, 0.5] : landscape === 1 ? [-0.2, 1.35] : [-1.0, 0.05];
      const gmZ = evalLoss(gmPos[0], gmPos[1], landscape);
      const gmP = project3D(gmPos[0], gmPos[1], gmZ, w, h);
      const pulse = 8 + Math.sin(timeMs * 0.005) * 3;
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(gmP.sx, gmP.sy, pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(5,5,5,0.82)';
      const gmW = ctx.measureText(t.globalMin).width + 10;
      ctx.fillRect(gmP.sx - gmW / 2, gmP.sy + 13, gmW, 16);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(t.globalMin, gmP.sx - gmW / 2 + 5, gmP.sy + 24);

      // Local Trap marker on Dual Basin landscape
      if (landscape === 0) {
        const ltZ = evalLoss(0.95, -0.7, landscape);
        const ltP = project3D(0.95, -0.7, ltZ, w, h);
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.48)';
        ctx.setLineDash([3, 3]);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(ltP.sx, ltP.sy, 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        const ltW = ctx.measureText(t.localTrap).width + 10;
        ctx.fillStyle = 'rgba(5,5,5,0.78)';
        ctx.fillRect(ltP.sx - ltW / 2, ltP.sy + 12, ltW, 16);
        ctx.fillStyle = 'rgba(255,255,255,0.7)';
        ctx.fillText(t.localTrap, ltP.sx - ltW / 2 + 5, ltP.sy + 23);
      }

      // Draw 3 optimizer trails & glowing orbs
      const drawTrail = (opt: OptState, dash: number[], width: number, orbR: number, alpha: number) => {
        if (opt.trail.length > 1) {
          ctx.save();
          ctx.setLineDash(dash);
          ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
          ctx.lineWidth = width;
          ctx.beginPath();
          opt.trail.forEach((pt, idx) => {
            const pr = project3D(pt.x, pt.y, pt.z + 0.05, w, h);
            if (idx === 0) ctx.moveTo(pr.sx, pr.sy);
            else ctx.lineTo(pr.sx, pr.sy);
          });
          ctx.stroke();
          ctx.restore();
        }
        if (opt.alive) {
          const head = opt.trail[opt.trail.length - 1];
          const pr = project3D(head.x, head.y, head.z + 0.07, w, h);
          const glow = ctx.createRadialGradient(pr.sx, pr.sy, 1, pr.sx, pr.sy, orbR * 3.4);
          glow.addColorStop(0, `rgba(255,255,255,${alpha})`);
          glow.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(pr.sx, pr.sy, orbR * 3.4, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(pr.sx, pr.sy, orbR, 0, Math.PI * 2);
          ctx.fill();
        }
      };

      drawTrail(optsRef.current.sgd, [], 1.5, 4.2, 0.55);
      drawTrail(optsRef.current.mom, [5, 4], 2.0, 4.8, 0.8);
      drawTrail(optsRef.current.adam, [2, 2], 2.5, 5.8, 1.0);
    };

    return startManagedCanvasLoop(canvas, render);
  }, [tab, landscape, running, t.globalMin, t.localTrap]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    camRef.current.dragging = true;
    camRef.current.moved = false;
    camRef.current.lastX = e.clientX;
    camRef.current.lastY = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!camRef.current.dragging) return;
    const dx = e.clientX - camRef.current.lastX;
    const dy = e.clientY - camRef.current.lastY;
    if (Math.hypot(dx, dy) > 3) camRef.current.moved = true;
    camRef.current.yaw += dx * 0.008;
    camRef.current.pitch = Math.max(0.28, Math.min(1.18, camRef.current.pitch + dy * 0.007));
    camRef.current.lastX = e.clientX;
    camRef.current.lastY = e.clientY;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const wasClick = !camRef.current.moved;
    camRef.current.dragging = false;
    if (wasClick) {
      const rect = e.currentTarget.getBoundingClientRect();
      const cx = ((e.clientX - rect.left) / rect.width) * e.currentTarget.width;
      const cy = ((e.clientY - rect.top) / rect.height) * e.currentTarget.height;
      let best = { wx: 1.35, wy: 1.15, d2: Infinity };
      for (const pt of meshHitRef.current) {
        const d2 = (pt.sx - cx) ** 2 + (pt.sy - cy) ** 2;
        if (d2 < best.d2) best = { wx: pt.wx, wy: pt.wy, d2 };
      }
      resetAll(best.wx, best.wy, landscape);
    }
  };

  const statusText = {
    ready: t.statusReady,
    running: t.statusRunning,
    converged: t.statusConverged,
    trap: t.statusTrap,
    diverged: t.statusDiverged,
  }[status];

  // Sparkline helper
  const makeSpark = (arr: number[]) =>
    arr
      .map((val, i) => {
        const x = (i / Math.max(1, arr.length - 1)) * 220;
        const y = 46 - (Math.max(0, Math.min(3.8, val)) / 3.8) * 40;
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');

  // Neural forward pass
  const preset = t.nnPresets[nnPreset] ?? t.nnPresets[0];
  const hidden = [0, 1, 2, 3].map((h) =>
    sigmoid((nnInputs[0] * W1[0][h] + nnInputs[1] * W1[1][h] + nnInputs[2] * W1[2][h]) * nnGain * 2.1 - 1.75)
  );
  const outProb = sigmoid((hidden.reduce((a, v, i) => a + v * W2[i], 0) - 1.55) * 2.4);
  const triggered = outProb >= 0.55;

  return (
    <div className="lab-shell">
      <div className="lab-header">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <button className={`btn btn-sm ${tab === 'terrain' ? 'btn-active' : 'btn-ghost'}`} onClick={() => setTab('terrain')}>
            01 · {t.tabTerrain}
          </button>
          <button className={`btn btn-sm ${tab === 'network' ? 'btn-active' : 'btn-ghost'}`} onClick={() => setTab('network')}>
            02 · {t.tabNetwork}
          </button>
        </div>
        {tab === 'terrain' && (
          <span className={`tag ${status === 'converged' ? 'tag-solid' : ''}`}>
            <span className="live-dot" />
            {statusText}
          </span>
        )}
      </div>

      {tab === 'terrain' ? (
        <div className="lab-body grid-split">
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
              {t.landscapes.map((label, idx) => (
                <button
                  key={label}
                  className={`btn btn-sm ${landscape === idx ? 'btn-active' : 'btn-ghost'}`}
                  onClick={() => {
                    const k = idx as LandscapeKind;
                    setLandscape(k);
                    resetAll(1.35, 1.15, k);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <div style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid var(--border)', background: '#050505' }}>
              <canvas
                ref={canvasRef}
                width={660}
                height={420}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={() => { camRef.current.dragging = false; }}
                style={{ width: '100%', height: 'auto', display: 'block', cursor: 'grab', touchAction: 'none' }}
              />
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10, marginTop: 10 }}>
              <p className="mono" style={{ fontSize: '0.72rem', color: 'var(--fg-muted)' }}>{t.hintTerrain}</p>
              <div className="mono" style={{ display: 'flex', gap: 12, fontSize: '0.68rem', color: 'var(--fg-soft)' }}>
                <span>— {t.optSgd}</span>
                <span>-- {t.optMom}</span>
                <span>● {t.optAdam}</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 7, fontSize: '0.84rem' }}>
                  <span>{t.lr}</span>
                  <span className="mono" style={{ fontWeight: 600 }}>{lr.toFixed(2)}</span>
                </div>
                <input type="range" className="mono-slider" min={0.03} max={0.95} step={0.01} value={lr} onChange={(e) => setLr(parseFloat(e.target.value))} />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 7, fontSize: '0.84rem' }}>
                  <span>{t.momentum}</span>
                  <span className="mono" style={{ fontWeight: 600 }}>{momentum.toFixed(2)}</span>
                </div>
                <input type="range" className="mono-slider" min={0} max={0.95} step={0.02} value={momentum} onChange={(e) => setMomentum(parseFloat(e.target.value))} />
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    if (status === 'diverged') resetAll();
                    setRunning((r) => !r);
                  }}
                >
                  {running ? <Pause size={14} /> : <Play size={14} />}
                  {running ? common.pause : common.play}
                </button>
                <button className="btn btn-sm" onClick={() => { setRunning(false); stepOptimizers(); }}>
                  <StepForward size={14} />
                  {common.step}
                </button>
                <button className="btn btn-ghost btn-sm" onClick={() => resetAll()}>
                  <RotateCcw size={14} />
                  {common.reset}
                </button>
              </div>
            </div>

            <div className="glass-card">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
                <div>
                  <div className="mono" style={{ fontSize: '0.66rem', color: 'var(--fg-muted)' }}>{t.loss}</div>
                  <div className="mono" style={{ fontSize: '1.45rem', fontWeight: 700 }}>{bestLoss.toFixed(3)}</div>
                </div>
                <div>
                  <div className="mono" style={{ fontSize: '0.66rem', color: 'var(--fg-muted)' }}>{t.steps}</div>
                  <div className="mono" style={{ fontSize: '1.45rem', fontWeight: 700 }}>{steps}</div>
                </div>
              </div>
              <svg viewBox="0 0 220 50" style={{ width: '100%', height: 50, overflow: 'visible' }}>
                <line x1={0} y1={46} x2={220} y2={46} stroke="var(--border)" strokeWidth={1} />
                <path d={makeSpark(lossCurves.sgd)} fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth={1.3} />
                <path d={makeSpark(lossCurves.mom)} fill="none" stroke="rgba(255,255,255,0.72)" strokeWidth={1.6} strokeDasharray="4 3" />
                <path d={makeSpark(lossCurves.adam)} fill="none" stroke="#ffffff" strokeWidth={2.2} />
              </svg>
              {tier === 'advanced' && (
                <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--fg-muted)', marginTop: 8 }}>
                  η={lr.toFixed(2)} · β1=0.85 · β2=0.99 · 3-way Hessian curvature race
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="lab-body grid-split">
          <div style={{ borderRadius: 14, border: '1px solid var(--border)', background: '#080808', padding: 14 }}>
            <svg viewBox="0 0 520 290" style={{ width: '100%', height: 'auto', display: 'block' }}>
              {[66, 145, 224].map((iy, i) =>
                [46, 112, 178, 244].map((hy, h) => {
                  const s = Math.min(1, nnInputs[i] * Math.abs(W1[i][h]) * nnGain * 0.85);
                  return (
                    <g key={`${i}-${h}`}>
                      <line x1={74} y1={iy} x2={260} y2={hy} stroke={`rgba(255,255,255,${(0.08 + s * 0.65).toFixed(2)})`} strokeWidth={0.8 + s * 2.2} strokeDasharray={W1[i][h] < 0 ? '4 4' : undefined} />
                      {s > 0.25 && (
                        <circle r={2.3} fill="#fff">
                          <animateMotion dur={`${(2.2 - s).toFixed(2)}s`} repeatCount="indefinite" path={`M 74 ${iy} L 260 ${hy}`} />
                        </circle>
                      )}
                    </g>
                  );
                })
              )}
              {[46, 112, 178, 244].map((hy, h) => {
                const s = Math.min(1, hidden[h] * W2[h]);
                return (
                  <g key={`o-${h}`}>
                    <line x1={260} y1={hy} x2={446} y2={145} stroke={`rgba(255,255,255,${(0.1 + s * 0.78).toFixed(2)})`} strokeWidth={1 + s * 2.6} />
                    {s > 0.2 && (
                      <circle r={2.6} fill="#fff">
                        <animateMotion dur={`${(2.0 - s * 0.8).toFixed(2)}s`} repeatCount="indefinite" path={`M 260 ${hy} L 446 145`} />
                      </circle>
                    )}
                  </g>
                );
              })}
              {[66, 145, 224].map((iy, i) => (
                <g key={`in-${i}`}>
                  <circle cx={74} cy={iy} r={21} fill={`rgba(255,255,255,${(0.06 + nnInputs[i] * 0.24).toFixed(2)})`} stroke="#fff" strokeWidth={1.4} />
                  <text x={74} y={iy + 4} textAnchor="middle" fill="#fff" fontSize={11} fontFamily="JetBrains Mono">{nnInputs[i].toFixed(2)}</text>
                </g>
              ))}
              {[46, 112, 178, 244].map((hy, h) => (
                <g key={`h-${h}`}>
                  <circle cx={260} cy={hy} r={18} fill={`rgba(255,255,255,${(0.05 + hidden[h] * 0.3).toFixed(2)})`} stroke="#fff" strokeWidth={1.3} />
                  <text x={260} y={hy + 4} textAnchor="middle" fill="#fff" fontSize={10} fontFamily="JetBrains Mono">{hidden[h].toFixed(2)}</text>
                </g>
              ))}
              <circle cx={446} cy={145} r={35} fill={triggered ? '#fff' : 'rgba(255,255,255,0.08)'} stroke="#fff" strokeWidth={2} />
              <text x={446} y={150} textAnchor="middle" fill={triggered ? '#050505' : '#fff'} fontSize={15} fontFamily="JetBrains Mono" fontWeight={700}>
                {Math.round(outProb * 100)}%
              </text>
            </svg>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {t.nnPresets.map((p, idx) => (
                <button key={p.id} className={`btn btn-sm ${nnPreset === idx ? 'btn-active' : 'btn-ghost'}`} onClick={() => setNnPreset(idx)}>
                  {p.name}
                </button>
              ))}
            </div>
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {preset.inputs.map((lbl, idx) => (
                <div key={idx}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.84rem' }}>
                    <span>{lbl}</span>
                    <span className="mono">{Math.round(nnInputs[idx] * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    className="mono-slider"
                    min={0}
                    max={1}
                    step={0.05}
                    value={nnInputs[idx]}
                    onChange={(e) => {
                      const next = [...nnInputs] as [number, number, number];
                      next[idx] = parseFloat(e.target.value);
                      setNnInputs(next);
                    }}
                  />
                </div>
              ))}
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.84rem' }}>
                  <span>{t.nnGain}</span>
                  <span className="mono">{nnGain.toFixed(2)}×</span>
                </div>
                <input type="range" className="mono-slider" min={0.4} max={1.8} step={0.05} value={nnGain} onChange={(e) => setNnGain(parseFloat(e.target.value))} />
              </div>
            </div>
            <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--fg-muted)' }}>{preset.outLabel}</div>
                <div className="mono" style={{ fontSize: '0.8rem', fontWeight: 600, marginTop: 4 }}>{triggered ? t.nnHigh : t.nnLow}</div>
              </div>
              <div className="mono" style={{ fontSize: '1.6rem', fontWeight: 700 }}>{Math.round(outProb * 100)}%</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
