/**
 * Agent UI Mix Pro — Vanilla ES Module Core Helpers (Zero Dependencies)
 * Works natively in any browser via <script type="module"> with zero bundler.
 */

const LN2_4 = 4 * Math.LN2;

/** Respect OS reduced-motion preferences */
export function prefersReducedMotion() {
  return typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Generates a Fritsch-Carlson monotone cubic spline SVG path string (`M ... C ...`)
 * so trend charts curve gracefully with zero overshoot or jagged corners.
 * @param {Array<{ x: number, y: number }>} points
 * @returns {string}
 */
export function buildSmoothPath(points) {
  if (!points || points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  if (points.length === 2) {
    return `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)} L ${points[1].x.toFixed(2)} ${points[1].y.toFixed(2)}`;
  }

  const n = points.length;
  const dx = new Array(n - 1);
  const dy = new Array(n - 1);
  const m = new Array(n - 1);

  for (let i = 0; i < n - 1; i++) {
    dx[i] = points[i + 1].x - points[i].x;
    dy[i] = points[i + 1].y - points[i].y;
    m[i] = dx[i] !== 0 ? dy[i] / dx[i] : 0;
  }

  const tangents = new Array(n).fill(0);
  tangents[0] = m[0];
  tangents[n - 1] = m[n - 2];

  for (let i = 1; i < n - 1; i++) {
    tangents[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  }

  for (let i = 0; i < n - 1; i++) {
    if (Math.abs(m[i]) < 1e-6) {
      tangents[i] = 0;
      tangents[i + 1] = 0;
    } else {
      const a = tangents[i] / m[i];
      const b = tangents[i + 1] / m[i];
      const h = Math.hypot(a, b);
      if (h > 3) {
        const t = 3 / h;
        tangents[i] = t * a * m[i];
        tangents[i + 1] = t * b * m[i];
      }
    }
  }

  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const seg = dx[i] / 3;
    const cp1x = p0.x + seg;
    const cp1y = p0.y + tangents[i] * seg;
    const cp2x = p1.x - seg;
    const cp2y = p1.y - tangents[i + 1] * seg;
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
  }
  return d;
}

/**
 * Copies text to the clipboard with a graceful hidden-textarea fallback
 * for non-HTTPS local previews or restricted iframes.
 * @param {string} text
 * @returns {Promise<boolean>}
 */
export async function copyText(text) {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Viewport & visibility-aware autoplay coordinator.
 * Starts when scrolled into view, pauses offscreen or when tab is hidden,
 * respects prefers-reduced-motion, and immediately yields when the user interacts.
 * @param {HTMLElement} el
 * @param {(state: { active: boolean, inView: boolean }) => void} onChange
 * @param {{ threshold?: number, yieldOnPointerDown?: boolean }} [options]
 */
export function observeViewportAutoPlay(el, onChange, options = {}) {
  const threshold = options.threshold ?? 0.22;
  const yieldOnPointerDown = options.yieldOnPointerDown ?? true;
  let intersecting = false;
  let inView = false;
  let userYielded = false;
  let playing = true;

  const isActive = () => inView && playing && !userYielded && !prefersReducedMotion();

  const emit = () => {
    inView = intersecting && !document.hidden;
    onChange({ active: isActive(), inView });
  };

  let observer = null;
  if (typeof IntersectionObserver !== 'undefined' && el) {
    observer = new IntersectionObserver(
      (entries) => {
        intersecting = entries.some((entry) => entry.isIntersecting);
        emit();
      },
      { threshold }
    );
    observer.observe(el);
  } else {
    intersecting = true;
    emit();
  }

  const onVisibility = () => emit();
  const yieldToUser = () => {
    if (userYielded) return;
    userYielded = true;
    playing = false;
    emit();
  };
  const resume = () => {
    userYielded = false;
    playing = true;
    emit();
  };

  document.addEventListener('visibilitychange', onVisibility);
  if (yieldOnPointerDown && el) {
    el.addEventListener('pointerdown', yieldToUser, { passive: true });
  }

  return {
    isActive,
    isInView: () => inView,
    yieldToUser,
    resume,
    destroy() {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      if (yieldOnPointerDown && el) {
        el.removeEventListener('pointerdown', yieldToUser);
      }
    },
  };
}

/**
 * Frame-rate-independent critically damped spring (Daniel Holden analytical solver).
 * Zero overshoot, identical physical trajectory at 60Hz/120Hz/240Hz, 0 idle RAF ticks.
 * @param {number} initial
 * @param {{ halfLife?: number, precision?: number, onUpdate?: (value: number) => void }} [options]
 */
export function createSpringValue(initial = 0, options = {}) {
  let halfLife = options.halfLife ?? 0.085;
  const precision = options.precision ?? 0.002;
  const listeners = new Set(options.onUpdate ? [options.onUpdate] : []);

  let x = initial;
  let v = 0;
  let goal = initial;
  let rafId = 0;
  let lastTs = 0;

  const notify = (val) => {
    listeners.forEach((fn) => fn(val));
  };

  const stop = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  const tick = (ts) => {
    const dt = Math.min(0.1, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;

    if (halfLife < 1e-4) {
      x = goal;
      v = 0;
    } else {
      const y = LN2_4 / halfLife;
      const j0 = x - goal;
      const j1 = v + j0 * y;
      const decay = Math.exp(-y * dt);
      x = decay * (j0 + j1 * dt) + goal;
      v = decay * (v - j1 * y * dt);
    }

    if (Math.abs(x - goal) < precision && Math.abs(v) < precision * 10) {
      x = goal;
      v = 0;
      rafId = 0;
      notify(x);
      return;
    }

    notify(x);
    rafId = requestAnimationFrame(tick);
  };

  return {
    get: () => x,
    set(nextGoal, nextHalfLife) {
      if (typeof nextHalfLife === 'number') halfLife = nextHalfLife;
      goal = nextGoal;
      if (prefersReducedMotion()) {
        stop();
        x = goal;
        v = 0;
        notify(x);
        return;
      }
      if (!rafId) {
        lastTs = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    },
    snap(value) {
      stop();
      x = value;
      goal = value;
      v = 0;
      notify(x);
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    destroy() {
      stop();
      listeners.clear();
    },
  };
}
