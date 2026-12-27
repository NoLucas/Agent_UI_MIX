import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { AudioLines, Hand, Mic, MicOff, RotateCcw } from 'lucide-react';
import { cn, EASE_OUT_FAST, prefersReducedMotion, SPRING_CRISP, useOlaValue } from '../../foundations/lib/utils';
import { useAutoPlayState } from '../../foundations/lib/useViewportAutoPlay';
import {
  AnimatedCount,
  BlurSwapLabel,
  Button,
  Kbd,
  ShimmerText,
  Tooltip,
} from '../../foundations/components/ui/primitives';

type VoiceMode = 'idle' | 'listening' | 'thinking' | 'speaking';

interface ModeConfig {
  id: VoiceMode;
  label: string;
  dotClass: string;
  barFillClass: string;
  caption: string;
  statusHint: string;
  baseDb: number;
}

const MODES: ModeConfig[] = [
  {
    id: 'idle',
    label: 'Idle',
    dotClass: 'bg-zinc-400 dark:bg-zinc-500',
    barFillClass: 'fill-zinc-400/70 dark:fill-zinc-500/70',
    caption: 'Voice channel ready. Select Listening or speak naturally to begin a turn.',
    statusHint: 'Standby · 24kHz PCM',
    baseDb: -60,
  },
  {
    id: 'listening',
    label: 'Listening',
    dotClass: 'bg-emerald-500',
    barFillClass: 'fill-emerald-500/85 dark:fill-emerald-400/85',
    caption:
      'Check the P95 latency regression on the billing worker and draft a rollback plan for edge-v4.',
    statusHint: 'Capturing audio · VAD active',
    baseDb: -18,
  },
  {
    id: 'thinking',
    label: 'Thinking',
    dotClass: 'bg-violet-500',
    barFillClass: 'fill-violet-500/80 dark:fill-violet-400/80',
    caption:
      'Correlating worker traces across us-east-1 and comparing deploy #842 against baseline...',
    statusHint: 'Reasoning · 2 tools invoked',
    baseDb: -42,
  },
  {
    id: 'speaking',
    label: 'Speaking',
    dotClass: 'bg-sky-500',
    barFillClass: 'fill-sky-500/90 dark:fill-sky-400/90',
    caption:
      'P95 latency rose from 142ms to 418ms after deploy #842. Rollback to edge-billing-v3 is staged whenever you confirm.',
    statusHint: 'Synthesizing · 48ms RTT',
    baseDb: -14,
  },
];

const BAR_COUNT = 32;
const SVG_WIDTH = 320;
const SVG_HEIGHT = 44;
const BAR_WIDTH = 4.5;
const BAR_GAP = (SVG_WIDTH - BAR_COUNT * BAR_WIDTH) / Math.max(1, BAR_COUNT - 1);

export const VoiceWaveformBar: React.FC<{ className?: string }> = ({ className }) => {
  const [mode, setMode] = useState<VoiceMode>('speaking');
  const [muted, setMuted] = useState(false);
  const [interruptedNote, setInterruptedNote] = useState(false);
  const [visibleWords, setVisibleWords] = useState(0);
  const [streamNonce, setStreamNonce] = useState(0);
  const [audioDb, setAudioDb] = useState(-14);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const { active: viewportActive, inView } = useAutoPlayState(containerRef);
  const rectRefs = useRef<(SVGRectElement | null)[]>([]);
  const smoothedRef = useRef<number[]>(Array.from({ length: BAR_COUNT }, () => 4));
  const velocityRef = useRef<number[]>(Array.from({ length: BAR_COUNT }, () => 0));
  const modeRef = useRef<VoiceMode>(mode);
  const mutedRef = useRef<boolean>(muted);

  modeRef.current = mode;
  mutedRef.current = muted;

  const activeConfig = MODES.find((m) => m.id === mode) ?? MODES[0];
  const captionWords = activeConfig.caption.split(' ');
  const smoothDb = Math.round(useOlaValue(audioDb, 280, 0.2));

  // Smooth word-by-word caption streaming per mode
  useEffect(() => {
    if (mode === 'idle' || prefersReducedMotion()) {
      setVisibleWords(captionWords.length);
      return;
    }
    if (!inView) return;

    setVisibleWords((prev) => (prev > 0 && prev < captionWords.length ? prev : mode === 'thinking' ? 3 : 1));
    const intervalMs = mode === 'thinking' ? 240 : mode === 'listening' ? 165 : 135;

    const timer = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setVisibleWords((prev) => {
        if (prev >= captionWords.length) {
          window.clearInterval(timer);
          return prev;
        }
        return prev + 1;
      });
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [mode, captionWords.length, streamNonce, inView]);

  // Subtle live dB meter update
  useEffect(() => {
    if (mode === 'idle' || (mode === 'listening' && muted)) {
      setAudioDb(-60);
      return;
    }
    if (!viewportActive) return;
    const base = activeConfig.baseDb;
    const timer = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      const jitter = mode === 'thinking' ? 3 : 6;
      const next = Math.round(base + (Math.random() - 0.5) * jitter);
      setAudioDb(Math.max(-60, Math.min(-4, next)));
    }, 520);
    return () => window.clearInterval(timer);
  }, [mode, muted, activeConfig.baseDb, viewportActive]);

  // Critically damped velocity-smoothed 60fps harmonic multi-bar wave physics via RAF
  useEffect(() => {
    if (!inView) return;
    const prefersReduced = prefersReducedMotion();

    let rafId = 0;
    const startTime = performance.now();
    let prevTime = startTime;

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.008, (now - prevTime) / 1000));
      prevTime = now;
      const t = (now - startTime) / 1000;
      const curMode = modeRef.current;
      const isMuted = mutedRef.current;
      const smoothed = smoothedRef.current;
      const velocities = velocityRef.current;

      // Critically damped spring-damper parameters (omega, zeta = 1 -> zero bounce)
      const omega = curMode === 'idle' ? 7.5 : 15;

      for (let i = 0; i < BAR_COUNT; i++) {
        const norm = i / Math.max(1, BAR_COUNT - 1);
        const centered = Math.abs(norm - 0.5) * 2;
        const bell = Math.cos((centered * Math.PI) / 2);
        const envelope = 0.22 + 0.78 * Math.pow(bell, 1.35);

        let target = 3.5;

        if (prefersReduced) {
          if (curMode === 'idle' || (curMode === 'listening' && isMuted)) {
            target = 3.5;
          } else if (curMode === 'thinking') {
            target = 6 + 10 * envelope * (0.65 + 0.35 * Math.sin(i * 0.6));
          } else {
            target = 5 + 24 * envelope * (0.55 + 0.45 * Math.sin(i * 0.85 + 0.7));
          }
        } else if (curMode === 'idle') {
          const drift = Math.sin(t * 1.15 + i * 0.24) * 0.5 + 0.5;
          target = 3 + drift * 3.0 * (0.5 + 0.5 * bell);
        } else if (curMode === 'listening') {
          if (isMuted) {
            target = 3;
          } else {
            const cadence = 0.58 + 0.42 * Math.sin(t * 2.4 + Math.sin(t * 0.9));
            const h1 = Math.sin(t * 4.8 + i * 0.42);
            const h2 = Math.sin(t * 7.3 - i * 0.29) * 0.55;
            const h3 = Math.cos(t * 3.1 + i * 0.65) * 0.35;
            const wave = Math.abs(h1 + h2 + h3) / 1.9;
            target = 4 + wave * cadence * 32 * envelope;
          }
        } else if (curMode === 'thinking') {
          const travel = Math.sin(t * 2.9 - i * 0.36) * 0.5 + 0.5;
          const secondary = Math.sin(t * 1.7 + i * 0.18) * 0.5 + 0.5;
          target = 4.5 + (travel * 0.72 + secondary * 0.28) * 16.5 * envelope;
        } else {
          const syllable = 0.42 + 0.58 * Math.pow(Math.sin(t * 3.6) * 0.5 + 0.5, 0.7);
          const f1 = Math.sin(t * 5.6 + i * 0.38);
          const f2 = Math.sin(t * 9.1 - i * 0.52) * 0.5;
          const f3 = Math.sin(t * 2.7 + i * 0.21) * 0.4;
          const energy = Math.abs(f1 + f2 + f3) / 1.9;
          target = 4 + energy * syllable * 35 * envelope;
        }

        // Critically damped closed-form integration (C¹ velocity continuous, zero overshoot)
        const exp = Math.exp(-omega * dt);
        const diff = smoothed[i] - target;
        const nextVel = (velocities[i] + omega * diff) * exp;
        smoothed[i] = target + (diff + (velocities[i] + omega * diff) * dt) * exp;
        velocities[i] = nextVel;

        const h = Math.max(3, Math.min(SVG_HEIGHT - 4, smoothed[i]));
        const y = (SVG_HEIGHT - h) / 2;
        const rect = rectRefs.current[i];
        if (rect) {
          rect.setAttribute('height', h.toFixed(2));
          rect.setAttribute('y', y.toFixed(2));
          const opacity =
            curMode === 'idle' || (curMode === 'listening' && isMuted)
              ? 0.45
              : 0.45 + 0.55 * Math.min(1, h / 26);
          rect.setAttribute('opacity', opacity.toFixed(2));
        }
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(frame);
      }
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [inView, mode, muted]);

  const handleSelectMode = (next: VoiceMode) => {
    setInterruptedNote(false);
    setMode(next);
  };

  const handleInterrupt = () => {
    if (mode === 'speaking' || mode === 'thinking') {
      setMuted(false);
      setInterruptedNote(true);
      setMode('listening');
    } else if (mode === 'listening') {
      setInterruptedNote(false);
      setMode('idle');
    }
  };

  const handleReplayCaption = () => {
    setInterruptedNote(false);
    setStreamNonce((n) => n + 1);
    if (mode === 'idle') {
      setMode('speaking');
    }
  };

  // Scoped keyboard shortcut for Mute (M) when focused inside the bar
  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        setMuted((m) => !m);
      }
    };
    node.addEventListener('keydown', onKeyDown);
    return () => node.removeEventListener('keydown', onKeyDown);
  }, []);

  const canInterrupt = mode === 'speaking' || mode === 'thinking';
  const displayedCaption = captionWords.slice(0, visibleWords).join(' ');
  const isStreaming = visibleWords < captionWords.length && mode !== 'idle';
  const isShimmeringStatus =
    mode === 'thinking' || mode === 'speaking' || (mode === 'listening' && !muted);
  const modeLabel = muted && mode === 'listening' ? 'Muted' : activeConfig.label;

  return (
    <div
      ref={containerRef}
      tabIndex={-1}
      className={cn('surface-frame flex flex-col p-5 outline-none', className)}
    >
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <AudioLines className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
          <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
            Voice Session Bar
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--surface-subtle)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]">
            <span
              className={cn(
                'h-1.5 w-1.5 rounded-full transition-colors duration-200',
                activeConfig.dotClass
              )}
            />
            <BlurSwapLabel text={modeLabel} shimmer={mode === 'thinking'} />
          </span>
        </div>

        {/* Mode Segmented Pill */}
        <LayoutGroup id="voice-waveform-mode">
          <div
            role="tablist"
            aria-label="Voice agent mode"
            className="inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--surface-muted)] p-0.5 shadow-[var(--shadow-hairline)]"
          >
            {MODES.map((item) => {
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectMode(item.id)}
                  className={cn(
                    'relative cursor-pointer rounded-[6px] px-2.5 py-1 text-[11px] font-medium transition-colors duration-150 select-none',
                    active
                      ? 'text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="voice-mode-active-pill"
                      transition={SPRING_CRISP}
                      className="absolute inset-0 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>
      </div>

      {/* Single Flat Inset Waveform Track & Caption Region (zero nested surface-card) */}
      <div className="flex flex-col rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]">
        <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-3">
          {/* Harmonic SVG Bar Array */}
          <div className="relative flex min-w-0 flex-1 items-center">
            <svg
              viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
              className="h-[44px] w-full overflow-visible"
              role="img"
              aria-label={`Voice waveform in ${activeConfig.label} mode`}
            >
              {Array.from({ length: BAR_COUNT }).map((_, i) => (
                <rect
                  key={i}
                  ref={(el) => {
                    rectRefs.current[i] = el;
                  }}
                  x={i * (BAR_WIDTH + BAR_GAP)}
                  y={(SVG_HEIGHT - 4) / 2}
                  width={BAR_WIDTH}
                  height={4}
                  rx={BAR_WIDTH / 2}
                  className={cn('transition-[fill] duration-200', activeConfig.barFillClass)}
                />
              ))}
            </svg>
          </div>

          {/* Direct Voice Controls */}
          <div className="flex shrink-0 items-center gap-1.5">
            <Tooltip content={muted ? 'Unmute microphone' : 'Mute microphone'}>
              <Button
                size="sm"
                variant={muted ? 'danger' : 'secondary'}
                onClick={() => setMuted((m) => !m)}
                aria-pressed={muted}
                className="min-w-[76px]"
              >
                {muted ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                {muted ? 'Muted' : 'Mute'}
              </Button>
            </Tooltip>

            <Tooltip
              content={
                canInterrupt
                  ? 'Barge in and switch to listening'
                  : mode === 'listening'
                    ? 'End active listening turn'
                    : 'Nothing to interrupt'
              }
            >
              <Button
                size="sm"
                variant={canInterrupt ? 'amber' : 'ghost'}
                disabled={mode === 'idle'}
                onClick={handleInterrupt}
              >
                <Hand className="h-3.5 w-3.5" />
                {mode === 'listening' ? 'End turn' : 'Interrupt'}
              </Button>
            </Tooltip>
          </div>
        </div>

        {/* Hairline-Separated Live Streaming Caption Line */}
        <div className="flex items-start justify-between gap-3 border-t border-[var(--hairline)] px-3.5 py-2.5">
          <div className="min-h-[38px] min-w-0 flex-1">
            <AnimatePresence mode="wait">
              <motion.p
                key={`${mode}-${interruptedNote ? 'int' : 'std'}`}
                initial={{ opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -2 }}
                transition={{ duration: 0.16, ease: EASE_OUT_FAST }}
                className={cn(
                  'text-[12.5px] leading-[1.45] tracking-[-0.005em]',
                  mode === 'idle' ? 'text-[var(--fg-subtle)]' : 'text-[var(--fg)]'
                )}
              >
                {interruptedNote && (
                  <span className="mr-1.5 inline-flex items-center rounded-[5px] bg-amber-500/12 px-1.5 py-[1px] text-[10.5px] font-medium text-amber-700 dark:text-amber-300">
                    Interrupted
                  </span>
                )}
                {muted && mode === 'listening'
                  ? 'Microphone muted — unmute to continue capturing speech.'
                  : displayedCaption}
                {isStreaming && !(muted && mode === 'listening') && (
                  <span
                    aria-hidden="true"
                    className="ml-1 inline-block h-[11px] w-[1.5px] translate-y-[1px] rounded-full bg-[var(--fg-subtle)] opacity-75"
                  />
                )}
              </motion.p>
            </AnimatePresence>
          </div>

          <Tooltip content="Replay caption stream">
            <Button
              size="icon"
              variant="ghost"
              onClick={handleReplayCaption}
              aria-label="Replay caption"
              className="shrink-0 text-[var(--fg-subtle)]"
            >
              <RotateCcw className="h-3 w-3" />
            </Button>
          </Tooltip>
        </div>
      </div>

      {/* Subtle Telemetry Footer with ShimmerText live status */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--fg-subtle)]">
        <span className="flex items-center gap-2">
          {muted && mode === 'listening' ? (
            <span>Input silenced</span>
          ) : (
            <ShimmerText active={isShimmeringStatus}>{activeConfig.statusHint}</ShimmerText>
          )}
        </span>
        <div className="flex items-center gap-2.5">
          <span className="font-mono-num">
            Level <AnimatedCount value={smoothDb} suffix=" dB" className="text-[var(--fg-muted)]" />
          </span>
          <span className="hidden items-center gap-1 sm:inline-flex">
            <Kbd>M</Kbd>
            <span>mute</span>
          </span>
        </div>
      </div>
    </div>
  );
};
