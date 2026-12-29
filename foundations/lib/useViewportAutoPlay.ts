import { useEffect, useRef, useState, type RefObject } from 'react';
import { prefersReducedMotion } from './motionEngine';

/**
 * Tracks whether a component container is actively visible in the user's viewport
 * (and the browser tab is visible), so auto-playing demos start right when the
 * user navigates/scrolls to them, pause when off-screen or backgrounded, and
 * seamlessly resume when the user returns to the tab.
 */
export function useInViewport(
  ref: RefObject<HTMLElement | null>,
  threshold = 0.25
): { inView: boolean; hasEntered: boolean } {
  const [inView, setInView] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);
  const intersectingRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      intersectingRef.current = true;
      setInView(true);
      setHasEntered(true);
      return;
    }

    const syncVisibility = () => {
      const visible = intersectingRef.current && !document.hidden;
      setInView(visible);
      if (visible) setHasEntered(true);
    };

    const io = new IntersectionObserver(
      (entries) => {
        intersectingRef.current = entries.some((e) => e.isIntersecting);
        syncVisibility();
      },
      { threshold }
    );
    io.observe(el);

    document.addEventListener('visibilitychange', syncVisibility);

    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', syncVisibility);
    };
  }, [ref, threshold]);

  return { inView, hasEntered };
}

/**
 * Shared viewport-aware auto-play hook for living UI demos:
 * - Automatically tags its container with `data-self-autoplay="true"` so
 *   ViewportAutoStage never double-drives or hijacks bespoke choreography
 * - Automatically plays when visible in viewport & tab is active
 * - Reactively respects prefers-reduced-motion
 * - Yields immediately when the user interacts (clicks/drags/types)
 */
export function useAutoPlayState(
  ref: RefObject<HTMLElement | null>,
  options?: { threshold?: number; defaultPlaying?: boolean }
) {
  const { inView, hasEntered } = useInViewport(ref, options?.threshold ?? 0.22);
  const [userStopped, setUserStopped] = useState(false);
  const [playing, setPlaying] = useState(options?.defaultPlaying ?? true);
  const [reduced, setReduced] = useState(() => prefersReducedMotion());

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.setAttribute('data-self-autoplay', 'true');
    return () => {
      el.removeAttribute('data-self-autoplay');
    };
  }, [ref]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  const active = inView && playing && !userStopped && !reduced;

  const yieldToUser = () => {
    setUserStopped(true);
    setPlaying(false);
  };

  const resumeAutoPlay = () => {
    setUserStopped(false);
    setPlaying(true);
  };

  const toggle = () => {
    if (playing && !userStopped) {
      yieldToUser();
    } else {
      resumeAutoPlay();
    }
  };

  return {
    inView,
    hasEntered,
    active,
    isPlaying: active,
    playing: playing && !userStopped,
    setPlaying,
    toggle,
    yieldToUser,
    resumeAutoPlay,
  };
}
