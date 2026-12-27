import { computed, onMounted, onUnmounted, ref, watch, type Ref } from 'vue';
import { prefersReducedMotion } from './motion';

/**
 * Tracks whether a DOM element is visible in the viewport AND the browser tab is active.
 * Pauses timers off-screen or when backgrounded and resumes cleanly on return.
 */
export function useInViewport(
  targetRef: Ref<HTMLElement | null>,
  threshold = 0.25
) {
  const inView = ref(false);
  const hasEntered = ref(false);
  let intersecting = false;
  let observer: IntersectionObserver | null = null;

  const syncVisibility = () => {
    const visible = intersecting && (typeof document === 'undefined' || !document.hidden);
    inView.value = visible;
    if (visible) hasEntered.value = true;
  };

  const disconnect = () => {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
  };

  const observeTarget = (el: HTMLElement | null) => {
    disconnect();
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      intersecting = true;
      inView.value = true;
      hasEntered.value = true;
      return;
    }

    observer = new IntersectionObserver(
      (entries) => {
        intersecting = entries.some((entry) => entry.isIntersecting);
        syncVisibility();
      },
      { threshold }
    );
    observer.observe(el);
  };

  onMounted(() => {
    observeTarget(targetRef.value);
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', syncVisibility);
    }
  });

  watch(targetRef, (el) => {
    observeTarget(el);
  });

  onUnmounted(() => {
    disconnect();
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', syncVisibility);
    }
  });

  return { inView, hasEntered };
}

export interface AutoPlayOptions {
  threshold?: number;
  defaultPlaying?: boolean;
}

/**
 * Shared Vue 3 viewport-aware auto-play composable:
 * - Plays automatically while visible in viewport
 * - Honors prefers-reduced-motion reactively
 * - Yields immediately on user interaction until resumed
 */
export function useAutoPlayState(
  targetRef: Ref<HTMLElement | null>,
  options: AutoPlayOptions = {}
) {
  const { inView, hasEntered } = useInViewport(targetRef, options.threshold ?? 0.22);
  const userStopped = ref(false);
  const playing = ref(options.defaultPlaying ?? true);
  const reducedMotion = ref(prefersReducedMotion());

  let mediaQuery: MediaQueryList | null = null;
  const handleMotionChange = (event: MediaQueryListEvent) => {
    reducedMotion.value = event.matches;
  };

  onMounted(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      reducedMotion.value = mediaQuery.matches;
      mediaQuery.addEventListener('change', handleMotionChange);
    }
  });

  onUnmounted(() => {
    mediaQuery?.removeEventListener('change', handleMotionChange);
  });

  const active = computed(
    () => inView.value && playing.value && !userStopped.value && !reducedMotion.value
  );

  const isPlaying = computed(() => playing.value && !userStopped.value);

  const yieldToUser = () => {
    userStopped.value = true;
    playing.value = false;
  };

  const resumeAutoPlay = () => {
    userStopped.value = false;
    playing.value = true;
  };

  return {
    inView,
    hasEntered,
    active,
    playing: isPlaying,
    reducedMotion,
    yieldToUser,
    resumeAutoPlay,
  };
}
