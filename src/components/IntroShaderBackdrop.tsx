import React, { useEffect, useRef } from 'react';
import { startManagedCanvasLoop } from '../utils/canvasLoop';

const VERT_SRC = `#version 300 es
in vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG_SRC = `#version 300 es
precision highp float;

uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_mouseActive;
uniform float u_speed;
uniform vec2 u_pulsePos;
uniform float u_pulseAge;
uniform float u_reduced;

out vec4 outColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.04 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

float fieldHeight(vec2 uv, float t, vec2 mUv, float mActive, float speed, vec2 pUv, float pAge) {
  vec2 q = vec2(
    fbm(uv * 2.1 + vec2(t * 0.09, -t * 0.06)),
    fbm(uv * 2.1 + vec2(-t * 0.07, t * 0.08) + vec2(5.2, 1.3))
  );
  float base = fbm(uv * 2.35 + q * 1.35 + vec2(0.0, t * 0.05));

  // Zero-lag gravitational lens warp under cursor
  vec2 d = uv - mUv;
  float dist = length(d);
  float well = exp(-dist * dist * (7.5 - min(2.5, speed * 0.15))) * mActive;
  float ripple = sin(dist * 24.0 - t * 3.8) * exp(-dist * 4.5) * (0.045 + min(0.06, speed * 0.008)) * mActive;

  // Expanding concentric shockwave on clicks / wizard transitions
  float wave = 0.0;
  if (pAge >= 0.0 && pAge < 1.6) {
    float pd = length(uv - pUv);
    float radius = pAge * 1.15;
    float ring = exp(-pow((pd - radius) * 14.0, 2.0)) * (1.0 - pAge / 1.6);
    wave = ring * 0.24;
  }

  return base + well * 0.34 + ripple + wave;
}

void main() {
  float minDim = min(u_res.x, u_res.y);
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / minDim;
  vec2 mUv = (u_mouse - 0.5 * u_res) / minDim;
  vec2 pUv = (u_pulsePos - 0.5 * u_res) / minDim;

  float t = u_reduced > 0.5 ? 0.0 : u_time;

  float h = fieldHeight(uv, t, mUv, u_mouseActive, u_speed, pUv, u_pulseAge);
  float eps = 0.006;
  float hx = fieldHeight(uv + vec2(eps, 0.0), t, mUv, u_mouseActive, u_speed, pUv, u_pulseAge);
  float hy = fieldHeight(uv + vec2(0.0, eps), t, mUv, u_mouseActive, u_speed, pUv, u_pulseAge);

  vec3 normal = normalize(vec3((h - hx) * 18.0, (h - hy) * 18.0, 1.0));
  vec2 lightDirXY = u_mouseActive > 0.5 ? normalize(mUv - uv + vec2(0.0001)) : vec2(0.4, 0.7);
  vec3 lightDir = normalize(vec3(lightDirXY * 0.75, 0.65));
  float spec = pow(max(dot(reflect(-lightDir, normal), vec3(0.0, 0.0, 1.0)), 0.0), 14.0);
  float rim = max(dot(normal, lightDir), 0.0);

  // Ultra-crisp topographic contour isolines + harmonic sub-lines
  float bands = h * 13.0;
  float distToLine = abs(fract(bands - 0.5) - 0.5) / max(fwidth(bands), 0.001);
  float iso = 1.0 - smoothstep(0.0, 1.35, distToLine);

  float subBands = h * 26.0;
  float distSub = abs(fract(subBands - 0.5) - 0.5) / max(fwidth(subBands), 0.001);
  float isoSub = (1.0 - smoothstep(0.0, 1.2, distSub)) * 0.25;

  // Fine architectural crosshair grid
  vec2 gUv = gl_FragCoord.xy / 64.0;
  vec2 gDist = abs(fract(gUv - 0.5) - 0.5) / max(fwidth(gUv), 0.001);
  float grid = (1.0 - min(min(gDist.x, gDist.y), 1.0)) * 0.045;

  float cursorDist = length(uv - mUv);
  float prox = exp(-cursorDist * cursorDist * 4.2) * u_mouseActive;

  // Pulse ring highlight
  float pulseGlow = 0.0;
  if (u_pulseAge >= 0.0 && u_pulseAge < 1.6) {
    float pd = length(uv - pUv);
    float radius = u_pulseAge * 1.15;
    pulseGlow = exp(-pow((pd - radius) * 20.0, 2.0)) * (1.0 - u_pulseAge / 1.6) * 0.42;
  }

  float lum = 0.018;
  lum += grid;
  lum += rim * 0.055;
  lum += spec * (0.08 + prox * 0.16);
  lum += iso * (0.095 + prox * 0.34);
  lum += isoSub * (0.04 + prox * 0.16);
  lum += prox * 0.085;
  lum += pulseGlow;

  // Soft obsidian vignette for crystal-clear foreground card contrast
  float radial = length((gl_FragCoord.xy / u_res) - 0.5);
  lum *= smoothstep(0.95, 0.22, radial);

  outColor = vec4(vec3(min(0.95, lum)), 1.0);
}
`;

export function triggerIntroShaderPulse(clientX?: number, clientY?: number): void {
  window.dispatchEvent(
    new CustomEvent('openbox-shader-pulse', {
      detail: {
        x: clientX ?? window.innerWidth * 0.5,
        y: clientY ?? window.innerHeight * 0.5,
      },
    })
  );
}

/**
 * Full-screen WebGL2 Liquid-Mercury Topographic Neural Manifold + 0ms Cursor Lens
 * Falls back cleanly to a 2D concentric topographic contour renderer if WebGL2 is unavailable.
 */
export const IntroShaderBackdrop: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const mouse = {
      x: width * 0.5,
      y: height * 0.5,
      lastX: width * 0.5,
      lastY: height * 0.5,
      lastMs: 0,
      instSpeed: 0,
      smoothSpeed: 0,
      active: false,
    };
    const pulse = {
      x: width * 0.5,
      y: height * 0.5,
      startMs: -99999,
    };

    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance',
    });

    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      const dtMove = Math.max(4, now - mouse.lastMs);
      const dist = mouse.active ? Math.hypot(e.clientX - mouse.lastX, e.clientY - mouse.lastY) : 0;
      mouse.instSpeed = (dist / dtMove) * 16.67;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.lastX = e.clientX;
      mouse.lastY = e.clientY;
      mouse.lastMs = now;
      mouse.active = true;
    };
    const onLeave = () => {
      mouse.active = false;
      mouse.instSpeed = 0;
    };
    const onPulseEvent = (ev: Event) => {
      const ce = ev as CustomEvent<{ x: number; y: number }>;
      pulse.x = ce.detail?.x ?? width * 0.5;
      pulse.y = ce.detail?.y ?? height * 0.5;
      pulse.startMs = performance.now();
    };
    const onPointerDown = (e: PointerEvent) => {
      pulse.x = e.clientX;
      pulse.y = e.clientY;
      pulse.startMs = performance.now();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('openbox-shader-pulse', onPulseEvent);

    // Try WebGL2 pipeline first
    if (gl) {
      const compile = (type: number, src: string): WebGLShader | null => {
        const sh = gl.createShader(type);
        if (!sh) return null;
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
          gl.deleteShader(sh);
          return null;
        }
        return sh;
      };

      const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
      const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
      const prog = vs && fs ? gl.createProgram() : null;
      let compiled = false;

      if (prog && vs && fs) {
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        compiled = Boolean(gl.getProgramParameter(prog, gl.LINK_STATUS));
      }

      if (compiled && prog) {
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const locPos = gl.getAttribLocation(prog, 'a_pos');
        gl.enableVertexAttribArray(locPos);
        gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);

        const uRes = gl.getUniformLocation(prog, 'u_res');
        const uTime = gl.getUniformLocation(prog, 'u_time');
        const uMouse = gl.getUniformLocation(prog, 'u_mouse');
        const uMouseActive = gl.getUniformLocation(prog, 'u_mouseActive');
        const uSpeed = gl.getUniformLocation(prog, 'u_speed');
        const uPulsePos = gl.getUniformLocation(prog, 'u_pulsePos');
        const uPulseAge = gl.getUniformLocation(prog, 'u_pulseAge');
        const uReduced = gl.getUniformLocation(prog, 'u_reduced');

        const resizeGl = () => {
          dpr = Math.min(window.devicePixelRatio || 1, 1.5);
          width = window.innerWidth;
          height = window.innerHeight;
          canvas.width = Math.max(1, Math.floor(width * dpr));
          canvas.height = Math.max(1, Math.floor(height * dpr));
          gl.viewport(0, 0, canvas.width, canvas.height);
        };
        resizeGl();
        window.addEventListener('resize', resizeGl);

        const renderGl = (timeMs: number, dtSec: number) => {
          const decayTarget = performance.now() - mouse.lastMs > 45 ? 0 : mouse.instSpeed;
          mouse.smoothSpeed += (decayTarget - mouse.smoothSpeed) * (1 - Math.exp(-dtSec * 14));

          const pulseAge = pulse.startMs > 0 ? (timeMs - pulse.startMs) / 1000 : -1;

          gl.useProgram(prog);
          gl.uniform2f(uRes, canvas.width, canvas.height);
          gl.uniform1f(uTime, timeMs * 0.001);
          gl.uniform2f(uMouse, mouse.x * dpr, (height - mouse.y) * dpr);
          gl.uniform1f(uMouseActive, mouse.active ? 1.0 : 0.0);
          gl.uniform1f(uSpeed, mouse.smoothSpeed);
          gl.uniform2f(uPulsePos, pulse.x * dpr, (height - pulse.y) * dpr);
          gl.uniform1f(uPulseAge, pulseAge);
          gl.uniform1f(uReduced, reducedMotion ? 1.0 : 0.0);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        };

        const stopLoop = startManagedCanvasLoop(canvas, renderGl, { alwaysVisible: true });
        return () => {
          stopLoop();
          window.removeEventListener('resize', resizeGl);
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerleave', onLeave);
          window.removeEventListener('pointerdown', onPointerDown);
          window.removeEventListener('openbox-shader-pulse', onPulseEvent);
          gl.deleteBuffer(buf);
          gl.deleteProgram(prog);
          if (vs) gl.deleteShader(vs);
          if (fs) gl.deleteShader(fs);
        };
      }
    }

    // Graceful 2D Canvas Topographic Fallback (if WebGL2 context unavailable)
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) {
      return () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerleave', onLeave);
        window.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('openbox-shader-pulse', onPulseEvent);
      };
    }

    const resize2d = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize2d();
    window.addEventListener('resize', resize2d);

    const render2d = (timeMs: number) => {
      ctx2d.fillStyle = '#050505';
      ctx2d.fillRect(0, 0, width, height);
      const t = timeMs * 0.0006;
      const cx = mouse.active ? mouse.x : width * 0.5;
      const cy = mouse.active ? mouse.y : height * 0.5;

      for (let i = 1; i <= 14; i++) {
        const r = i * 54;
        ctx2d.strokeStyle = `rgba(255,255,255,${Math.max(0.03, 0.22 - i * 0.013).toFixed(3)})`;
        ctx2d.lineWidth = i % 3 === 0 ? 1.2 : 0.7;
        ctx2d.beginPath();
        for (let a = 0; a <= 64; a++) {
          const ang = (a / 64) * Math.PI * 2;
          const warp = Math.sin(ang * 3 + t + i * 0.4) * 14 + Math.cos(ang * 5 - t) * 7;
          const px = cx + Math.cos(ang) * (r + warp);
          const py = cy + Math.sin(ang) * (r + warp);
          if (a === 0) ctx2d.moveTo(px, py);
          else ctx2d.lineTo(px, py);
        }
        ctx2d.stroke();
      }
    };

    const stop2d = startManagedCanvasLoop(canvas, render2d, { alwaysVisible: true });
    return () => {
      stop2d();
      window.removeEventListener('resize', resize2d);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('openbox-shader-pulse', onPulseEvent);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  );
};
