import React, { useEffect, useRef } from 'react';
import { startManagedCanvasLoop } from '../utils/canvasLoop';

interface TopographicSphereCanvasProps {
  theme?: 'dark' | 'light';
  size?: number;
  interactive?: boolean;
  className?: string;
}

const RINGS = 44;
const SEGMENTS = 96;

const PHI_SIN = new Float32Array(RINGS);
const PHI_COS = new Float32Array(RINGS);
const PHI_VAL = new Float32Array(RINGS);
for (let i = 1; i < RINGS; i++) {
  const phi = (i / RINGS) * Math.PI;
  PHI_VAL[i] = phi;
  PHI_SIN[i] = Math.sin(phi);
  PHI_COS[i] = Math.cos(phi);
}

const THETA_VAL = new Float32Array(SEGMENTS + 1);
const THETA_SIN = new Float32Array(SEGMENTS + 1);
const THETA_COS = new Float32Array(SEGMENTS + 1);
for (let j = 0; j <= SEGMENTS; j++) {
  const theta = (j / SEGMENTS) * Math.PI * 2;
  THETA_VAL[j] = theta;
  THETA_SIN[j] = Math.sin(theta);
  THETA_COS[j] = Math.cos(theta);
}

const ORBIT_COS = new Float32Array(91);
const ORBIT_SIN = new Float32Array(91);
for (let s = 0; s <= 90; s++) {
  const a = (s / 90) * Math.PI * 2;
  ORBIT_COS[s] = Math.cos(a);
  ORBIT_SIN[s] = Math.sin(a);
}

/**
 * Procedural 3D monochrome topographic contour sphere
 * Inspired by liquid-metal / wireframe generative AI aesthetics.
 */
export const TopographicSphereCanvas: React.FC<TopographicSphereCanvasProps> = ({
  theme = 'dark',
  interactive = true,
  className,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let cachedHalo: CanvasGradient | null = null;
    let cachedCoreGrad: CanvasGradient | null = null;

    const ringX = new Float32Array(SEGMENTS + 1);
    const ringY = new Float32Array(SEGMENTS + 1);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const baseRadius = Math.min(width, height) * 0.36;

      const halo = ctx.createRadialGradient(cx, cy, baseRadius * 0.15, cx, cy, baseRadius * 1.45);
      if (theme === 'dark') {
        halo.addColorStop(0, 'rgba(255, 255, 255, 0.11)');
        halo.addColorStop(0.55, 'rgba(255, 255, 255, 0.03)');
        halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else {
        halo.addColorStop(0, 'rgba(10, 10, 10, 0.11)');
        halo.addColorStop(0.55, 'rgba(10, 10, 10, 0.03)');
        halo.addColorStop(1, 'rgba(244, 244, 244, 0)');
      }
      cachedHalo = halo;

      const coreGrad = ctx.createRadialGradient(
        cx - baseRadius * 0.25,
        cy - baseRadius * 0.28,
        baseRadius * 0.08,
        cx,
        cy,
        baseRadius * 1.08
      );
      if (theme === 'dark') {
        coreGrad.addColorStop(0, 'rgba(34, 34, 34, 0.72)');
        coreGrad.addColorStop(0.7, 'rgba(8, 8, 8, 0.9)');
        coreGrad.addColorStop(1, 'rgba(5, 5, 5, 0)');
      } else {
        coreGrad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
        coreGrad.addColorStop(0.68, 'rgba(225, 225, 225, 0.55)');
        coreGrad.addColorStop(1, 'rgba(244, 244, 244, 0)');
      }
      cachedCoreGrad = coreGrad;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const onMove = (e: MouseEvent) => {
      if (!interactive) return;
      const rect = canvas.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointerRef.current.targetX = Math.max(-1.2, Math.min(1.2, nx));
      pointerRef.current.targetY = Math.max(-1.2, Math.min(1.2, ny));
      pointerRef.current.active = true;
    };

    const onLeave = () => {
      pointerRef.current.targetX = 0;
      pointerRef.current.targetY = 0;
      pointerRef.current.active = false;
    };

    canvas.addEventListener('mousemove', onMove);
    canvas.addEventListener('mouseleave', onLeave);

    const render = (timeMs: number) => {
      if (width <= 0 || height <= 0) return;
      const t = timeMs * 0.00055;
      const ptr = pointerRef.current;
      ptr.x += (ptr.targetX - ptr.x) * 0.06;
      ptr.y += (ptr.targetY - ptr.y) * 0.06;

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const baseRadius = Math.min(width, height) * 0.36;

      if (cachedHalo) {
        ctx.fillStyle = cachedHalo;
        ctx.fillRect(0, 0, width, height);
      }

      if (cachedCoreGrad) {
        ctx.beginPath();
        ctx.arc(cx, cy, baseRadius * 1.02, 0, Math.PI * 2);
        ctx.fillStyle = cachedCoreGrad;
        ctx.fill();
      }

      const rotY = t * 0.65 + ptr.x * 0.65;
      const rotX = 0.42 + Math.sin(t * 0.5) * 0.14 + ptr.y * 0.55;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      const fov = baseRadius * 3.8;
      const strokeRgb = theme === 'dark' ? '255, 255, 255' : '12, 12, 12';
      const ptrAmp = 0.04 + Math.hypot(ptr.x, ptr.y) * 0.06;

      for (let i = 1; i < RINGS; i++) {
        const phi = PHI_VAL[i];
        const sinPhi = PHI_SIN[i];
        const cosPhi = PHI_COS[i];
        const sinPhi2 = Math.sin(phi * 2.0 + ptr.y * 1.8) * ptrAmp;

        let avgZ = 0;

        for (let j = 0; j <= SEGMENTS; j++) {
          const theta = THETA_VAL[j];
          const sinTheta = THETA_SIN[j];
          const cosTheta = THETA_COS[j];

          const wave1 = Math.sin(phi * 3.0 + t * 1.8) * Math.cos(theta * 2.0 - t * 1.2) * 0.13;
          const wave2 = Math.sin(phi * 5.0 - theta * 3.0 + t * 1.4) * 0.065;
          const pointerWave = Math.cos(theta - ptr.x * 2.2) * sinPhi2;

          const r = baseRadius * (1 + wave1 + wave2 + pointerWave);

          const x0 = r * sinPhi * cosTheta;
          const y0 = r * cosPhi;
          const z0 = r * sinPhi * sinTheta;

          const x1 = x0 * cosY - z0 * sinY;
          const z1 = x0 * sinY + z0 * cosY;

          const y2 = y0 * cosX - z1 * sinX;
          const z2 = y0 * sinX + z1 * cosX;

          const scale = fov / (fov + z2 + baseRadius * 0.6);
          ringX[j] = cx + x1 * scale;
          ringY[j] = cy + y2 * scale;
          avgZ += z2;
        }

        avgZ /= SEGMENTS + 1;
        const depthNorm = Math.max(0, Math.min(1, 0.5 - avgZ / (baseRadius * 2.1)));
        const highlightBoost = i % 6 === 0 ? 0.34 : 0;
        const alpha = 0.08 + depthNorm * 0.52 + highlightBoost * depthNorm;

        ctx.beginPath();
        ctx.moveTo(ringX[0], ringY[0]);
        for (let k = 1; k <= SEGMENTS; k++) {
          ctx.lineTo(ringX[k], ringY[k]);
        }
        ctx.strokeStyle = `rgba(${strokeRgb}, ${Math.min(0.95, alpha).toFixed(3)})`;
        ctx.lineWidth = i % 6 === 0 ? 1.55 : 0.72 + depthNorm * 0.45;
        ctx.stroke();
      }

      ctx.strokeStyle = `rgba(${strokeRgb}, ${theme === 'dark' ? 0.09 : 0.1})`;
      ctx.lineWidth = 0.8;
      ctx.setLineDash([3, 7]);
      for (let m = 0; m < 3; m++) {
        const angleOffset = (m * Math.PI) / 3 + t * 0.3;
        const cosOff = Math.cos(angleOffset);
        const sinOff = Math.sin(angleOffset);
        const rr = baseRadius * 1.18;
        ctx.beginPath();
        for (let s = 0; s <= 90; s++) {
          const ca = ORBIT_COS[s];
          const sa = ORBIT_SIN[s];
          const x0 = rr * ca * cosOff;
          const y0 = rr * sa;
          const z0 = rr * ca * sinOff;

          const x1 = x0 * cosY - z0 * sinY;
          const z1 = x0 * sinY + z0 * cosY;
          const y2 = y0 * cosX - z1 * sinX;
          const z2 = y0 * sinX + z1 * cosX;
          const scale = fov / (fov + z2 + baseRadius * 0.6);
          const px = cx + x1 * scale;
          const py = cy + y2 * scale;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      ctx.setLineDash([]);
    };

    const stopLoop = startManagedCanvasLoop(canvas, render);
    return () => {
      stopLoop();
      ro.disconnect();
      canvas.removeEventListener('mousemove', onMove);
      canvas.removeEventListener('mouseleave', onLeave);
    };
  }, [theme, interactive]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
        cursor: interactive ? 'crosshair' : 'default',
      }}
    />
  );
};
