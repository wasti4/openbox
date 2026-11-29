let introOverlayActive = true;
const introListeners = new Set<() => void>();

export function setIntroOverlayActive(active: boolean): void {
  if (introOverlayActive === active) return;
  introOverlayActive = active;
  introListeners.forEach((cb) => cb());
}

export function isIntroOverlayActive(): boolean {
  return introOverlayActive;
}

export function observeElementVisibility(
  el: Element,
  onChange: (visible: boolean) => void,
  rootMargin = '140px 0px'
): () => void {
  let inViewport = false;
  let lastState: boolean | null = null;

  const evaluate = () => {
    const visible = inViewport && !document.hidden && !introOverlayActive;
    if (visible !== lastState) {
      lastState = visible;
      onChange(visible);
    }
  };

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.target === el) {
          inViewport = entry.isIntersecting;
          evaluate();
        }
      }
    },
    { rootMargin, threshold: 0.01 }
  );
  io.observe(el);

  const onVisibilityChange = () => evaluate();
  document.addEventListener('visibilitychange', onVisibilityChange);
  introListeners.add(evaluate);

  return () => {
    io.disconnect();
    document.removeEventListener('visibilitychange', onVisibilityChange);
    introListeners.delete(evaluate);
  };
}

export function startManagedCanvasLoop(
  canvas: HTMLCanvasElement,
  draw: (timeMs: number, dtSec: number) => void,
  options?: { alwaysVisible?: boolean; rootMargin?: string }
): () => void {
  const alwaysVisible = Boolean(options?.alwaysVisible);
  const rootMargin = options?.rootMargin ?? '140px 0px';

  let inViewport = alwaysVisible;
  let tabVisible = !document.hidden;
  let introOk = alwaysVisible || !introOverlayActive;
  let animId = 0;
  let lastTime = 0;
  let disposed = false;

  const shouldRun = () => !disposed && inViewport && tabVisible && introOk;

  const tick = (timeMs: number) => {
    if (!shouldRun()) {
      animId = 0;
      return;
    }
    const dtSec = lastTime > 0 ? Math.min(0.05, Math.max(0.001, (timeMs - lastTime) / 1000)) : 1 / 60;
    lastTime = timeMs;
    draw(timeMs, dtSec);
    if (shouldRun()) {
      animId = window.requestAnimationFrame(tick);
    } else {
      animId = 0;
    }
  };

  const syncState = () => {
    if (shouldRun()) {
      if (animId === 0) {
        lastTime = 0;
        draw(performance.now(), 1 / 60);
        animId = window.requestAnimationFrame(tick);
      }
    } else if (animId !== 0) {
      window.cancelAnimationFrame(animId);
      animId = 0;
    }
  };

  let io: IntersectionObserver | null = null;
  if (!alwaysVisible) {
    io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === canvas) {
            inViewport = entry.isIntersecting;
            syncState();
          }
        }
      },
      { rootMargin, threshold: 0.01 }
    );
    io.observe(canvas);
  }

  const onVisibilityChange = () => {
    tabVisible = !document.hidden;
    syncState();
  };

  const onIntroChange = () => {
    introOk = alwaysVisible || !introOverlayActive;
    syncState();
  };

  document.addEventListener('visibilitychange', onVisibilityChange);
  introListeners.add(onIntroChange);

  // Render 1 initial frame immediately so mounted canvases are never blank
  draw(performance.now(), 1 / 60);
  syncState();

  return () => {
    disposed = true;
    if (animId !== 0) {
      window.cancelAnimationFrame(animId);
      animId = 0;
    }
    io?.disconnect();
    document.removeEventListener('visibilitychange', onVisibilityChange);
    introListeners.delete(onIntroChange);
  };
}
