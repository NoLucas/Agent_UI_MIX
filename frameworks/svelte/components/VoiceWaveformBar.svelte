<script lang="ts">
let { class: className = '' }: { class?: string } = $props();
declare namespace React { type ReactNode = any; type ReactElement = any; type CSSProperties = Record<string, any>; type FC<P = any> = (props: P) => any; type ComponentType<P = any> = any; type PointerEvent<T = any> = any; type MouseEvent<T = any> = any; type KeyboardEvent<T = any> = any; type ChangeEvent<T = any> = any; type FormEvent<T = any> = any; type FocusEvent<T = any> = any; type DragEvent<T = any> = any; type WheelEvent<T = any> = any; type TouchEvent<T = any> = any; type SyntheticEvent<T = any> = any; type RefObject<T = any> = { current: T | null }; type MutableRefObject<T = any> = { current: T }; type HTMLAttributes<T = any> = Record<string, any>; type ButtonHTMLAttributes<T = any> = Record<string, any>; type SVGProps<T = any> = Record<string, any>; }
function cn(...inputs: any[]): string {
  const out: string[] = [];
  const push = (v: any) => {
    if (!v) return;
    if (typeof v === 'string' || typeof v === 'number') out.push(String(v));
    else if (Array.isArray(v)) v.forEach(push);
    else if (typeof v === 'object') Object.entries(v).forEach(([k, ok]) => { if (ok) out.push(k); });
  };
  inputs.forEach(push);
  return out.join(' ');
}
const EASE_OUT_FAST: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EASE_AFFECTUI = EASE_OUT_FAST;
const EASE_AFFECTUI_TEXT = EASE_OUT_FAST;
const EASE_AFFECTUI_SWEEP: [number, number, number, number] = [0.19, 1, 0.22, 1];
const EASE_CHART: [number, number, number, number] = [0.32, 0.72, 0.24, 1];
const EASE_CHART_GLIDE = EASE_CHART;
const EASE_IN_OUT_SMOOTH: [number, number, number, number] = [0.4, 0, 0.2, 1];
const EXIT_RATIO = 0.72;
const DECELERATION_NORMAL = 0.998;
const DECELERATION_FAST = 0.992;
function perceptualSpring(duration = 0.32, bounce = 0) { return { type: 'spring' as const, duration, bounce }; }
const SPRING_CRISP = perceptualSpring(0.28, 0.04);
const SPRING_SNAPPY = SPRING_CRISP;
const SPRING_MICRO_POP = perceptualSpring(0.22, 0.12);
const SPRING_SHEET = perceptualSpring(0.36, 0);
const SPRING_ZERO_BOUNCE = SPRING_SHEET;
const SPRING_SOFT = perceptualSpring(0.42, 0.04);
const SPRING_GENTLE = perceptualSpring(0.56, 0);
const TRANSITION_ENTER = { duration: 0.22, ease: EASE_OUT_FAST };
const TRANSITION_EXIT = { duration: 0.14, ease: EASE_OUT_FAST };
function clamp01(v: number) { return Math.max(0, Math.min(1, v)); }
function interpolateRange(v: number, inMin: number, inMax: number, outMin: number, outMax: number) { const t = clamp01((v - inMin) / ((inMax - inMin) || 1)); return outMin + t * (outMax - outMin); }
function perceptualScale(t: number) { return 0.96 + 0.04 * clamp01(t); }
function prefersReducedMotion() { return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches; }
function opticalDuration(px: number) { return Math.min(0.42, Math.max(0.16, 0.14 + Math.sqrt(Math.abs(px)) * 0.012)); }
function projectVelocity(v: number, decel = 0.995) { return (v / 1000) * decel / (1 - decel); }
function rubberBandClamp(v: number, min: number, max: number, dim = 180, coeff = 0.55) {
  if (v >= min && v <= max) return v;
  const over = v < min ? min - v : v - max;
  const safeDim = Math.max(1e-3, dim);
  const damped = (1 - 1 / ((over * coeff) / safeDim + 1)) * safeDim;
  return v < min ? min - damped : max + damped;
}
function laggedStagger(i: number, total: number, opts?: any) {
  const dur = opts?.itemDuration ?? 0.28;
  const step = total <= 1 ? 0 : Math.min(dur * (opts?.lagRatio ?? 0.14), (opts?.maxTotalDelay ?? 0.36) / Math.max(1, total - 1));
  return { delayMs: Math.round(i * step * 1000), durationMs: Math.round(dur * 1000), delay: i * step, duration: dur };
}
function staggerFrom(i: number, origin = 0, step = 0.035) { return Math.abs(i - origin) * step; }
const __UNITLESS = new Set(['opacity','zIndex','fontWeight','lineHeight','flex','flexGrow','flexShrink','order','scale','scaleX','scaleY','pathLength','fillOpacity','strokeOpacity','stopOpacity','columnCount','gridRow','gridColumn']);
function __agStyle(base?: Record<string, any> | null, anim?: Record<string, any> | null): string {
  const merged: Record<string, any> = { ...(base || {}) };
  const tf: string[] = [];
  if (merged.transform) tf.push(String(merged.transform));
  if (anim && typeof anim === 'object') {
    for (const [k, raw] of Object.entries(anim)) {
      const v = Array.isArray(raw) ? raw[raw.length - 1] : raw;
      if (v === undefined || v === null) continue;
      if (k === 'x') tf.push(`translateX(${typeof v === 'number' ? v + 'px' : v})`);
      else if (k === 'y') tf.push(`translateY(${typeof v === 'number' ? v + 'px' : v})`);
      else if (k === 'scale') tf.push(`scale(${v})`);
      else if (k === 'scaleX') tf.push(`scaleX(${v})`);
      else if (k === 'scaleY') tf.push(`scaleY(${v})`);
      else if (k === 'rotate' || k === 'rotateZ') tf.push(`rotate(${typeof v === 'number' ? v + 'deg' : v})`);
      else if (k === 'rotateX') tf.push(`rotateX(${typeof v === 'number' ? v + 'deg' : v})`);
      else if (k === 'rotateY') tf.push(`rotateY(${typeof v === 'number' ? v + 'deg' : v})`);
      else if (k === 'pathLength') { merged.strokeDasharray = '1 1'; merged.strokeDashoffset = String(1 - Number(v)); }
      else merged[k] = v;
    }
    if (!merged.transition) merged.transition = 'all 260ms cubic-bezier(0.22, 1, 0.36, 1)';
  }
  if (tf.length > 0) merged.transform = tf.join(' ');
  const parts: string[] = [];
  for (const [k, raw] of Object.entries(merged)) {
    if (raw === undefined || raw === null || raw === false) continue;
    if (k === 'cssText') { parts.push(String(raw)); continue; }
    const val = Array.isArray(raw) ? raw[raw.length - 1] : raw;
    const cssKey = k.startsWith('--') ? k : k.replace(/^Webkit/, '-webkit-').replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());
    const cssVal = typeof val === 'number' && !__UNITLESS.has(k) && !k.startsWith('--') ? `${val}px` : String(val);
    parts.push(`${cssKey}:${cssVal}`);
  }
  return parts.join(';');
}
const __LUCIDE_ICONS: Record<string, Array<[string, Record<string, string>]>> = {
  "AudioLines": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Hand": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Mic": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "MicOff": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const AudioLines = "AudioLines";
const Hand = "Hand";
const Mic = "Mic";
const MicOff = "MicOff";
const RotateCcw = "RotateCcw";
function __btnCls(p: any) {
  const v = p?.variant ?? 'secondary';
  const sz = p?.size ?? 'sm';
  const vCls = v === 'primary' ? 'bg-zinc-900 text-white' : v === 'ghost' ? 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]' : v === 'danger' ? 'bg-rose-50 text-rose-700' : v === 'amber' ? 'bg-amber-50 text-amber-800' : v === 'sky' ? 'bg-sky-50 text-sky-700' : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]';
  const sCls = sz === 'xs' ? 'h-6 px-2 text-[11px] rounded-[6px]' : sz === 'icon' ? 'h-7 w-7 p-0 rounded-[7px]' : 'h-7 px-2.5 text-[11.5px] rounded-[7px]';
  return cn('inline-flex items-center justify-center gap-1.5 font-medium cursor-pointer select-none transition-colors', vCls, sCls, p?.cls ?? p?.class);
}
let __copiedKey = $state<string | null>(null);
function __copyText(txt: string, cb?: () => void) { navigator?.clipboard?.writeText?.(txt); cb?.(); __copiedKey = txt; setTimeout(() => { if (__copiedKey === txt) __copiedKey = null; }, 1500); }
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
const BAR_GAP = (SVG_WIDTH - BAR_COUNT * BAR_WIDTH) / (BAR_COUNT - 1);
const containerRef: { current: any } = $state({ current: null });
const rectRefs: { current: any } = $state({ current: [] });
const smoothedRef: { current: any } = $state({ current: Array.from({ length: BAR_COUNT }, () => 4) });
const velocityRef: { current: any } = $state({ current: Array.from({ length: BAR_COUNT }, () => 0) });
const modeRef: { current: any } = $state({ current: mode });
const mutedRef: { current: any } = $state({ current: muted });
let mode = $state<VoiceMode>('speaking');
const setMode = (__next: any) => { mode = typeof __next === 'function' ? __next(mode) : __next; };
let muted = $state(false);
const setMuted = (__next: any) => { muted = typeof __next === 'function' ? __next(muted) : __next; };
let interruptedNote = $state(false);
const setInterruptedNote = (__next: any) => { interruptedNote = typeof __next === 'function' ? __next(interruptedNote) : __next; };
let visibleWords = $state(0);
const setVisibleWords = (__next: any) => { visibleWords = typeof __next === 'function' ? __next(visibleWords) : __next; };
let streamNonce = $state(0);
const setStreamNonce = (__next: any) => { streamNonce = typeof __next === 'function' ? __next(streamNonce) : __next; };
let audioDb = $state(-14);
const setAudioDb = (__next: any) => { audioDb = typeof __next === 'function' ? __next(audioDb) : __next; };
$effect(() => { modeRef.current = mode; });
$effect(() => { mutedRef.current = muted; });
const activeConfig = $derived(MODES.find((m) => m.id === mode) ?? MODES[0]);
const captionWords = $derived(activeConfig.caption.split(' '));
const smoothDb = $derived(Math.round(useOlaValue(audioDb, 280, 0.2)));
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
const canInterrupt = $derived(mode === 'speaking' || mode === 'thinking');
const displayedCaption = $derived(captionWords.slice(0, visibleWords).join(' '));
const isStreaming = $derived(visibleWords < captionWords.length && mode !== 'idle');
const isShimmeringStatus = $derived(mode === 'thinking' || mode === 'speaking' || (mode === 'listening' && !muted));
const modeLabel = $derived(muted && mode === 'listening' ? 'Muted' : activeConfig.label);
$effect(() => { void ([mode, captionWords.length, streamNonce]); return (() => {
    if (mode === 'idle') {
      setVisibleWords(captionWords.length);
      return;
    }

    setVisibleWords(mode === 'thinking' ? 3 : 1);
    const intervalMs = mode === 'thinking' ? 240 : mode === 'listening' ? 165 : 135;

    const timer = window.setInterval(() => {
      setVisibleWords((prev) => {
        if (prev >= captionWords.length) {
          window.clearInterval(timer);
          return prev;
        }
        return prev + 1;
      });
    }, intervalMs);

    return () => window.clearInterval(timer);
  })(); });
$effect(() => { void ([mode, muted, activeConfig.baseDb]); return (() => {
    if (mode === 'idle' || (mode === 'listening' && muted)) {
      setAudioDb(-60);
      return;
    }
    const base = activeConfig.baseDb;
    const timer = window.setInterval(() => {
      const jitter = mode === 'thinking' ? 3 : 6;
      const next = Math.round(base + (Math.random() - 0.5) * jitter);
      setAudioDb(Math.max(-60, Math.min(-4, next)));
    }, 520);
    return () => window.clearInterval(timer);
  })(); });
$effect(() => { void ([]); return (() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
        const norm = i / (BAR_COUNT - 1);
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

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  })(); });
$effect(() => { void ([]); return (() => {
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
  })(); });
function __svlist_0() {
  return (MODES || []).map((item: any, __idx: number) => {
              const active = mode === item.id;
              return { __br: 0, item, active, __idx };
            });
}
</script>

{#snippet __lucideIcon(name: string, p: any)}
  <svg viewBox="0 0 24 24" width={p?.size ?? 16} height={p?.size ?? 16} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class={p?.cls ?? p?.class ?? ''} style={p?.style} aria-hidden="true">
    {#each (__LUCIDE_ICONS[name] || []) as [tag, attrs]}
      <svelte:element this={tag} {...attrs} />
    {/each}
  </svg>
{/snippet}
{#snippet __dynamicIcon(iconRef: any, p: any)}
  {#if typeof iconRef === 'string'}{@render __lucideIcon(iconRef, p)}{:else if typeof iconRef === 'function'}{/if}
{/snippet}
{#snippet __prim_Button(p: any)}<button type="button" disabled={p?.disabled} aria-label={p?.['aria-label']} title={p?.title} onclick={p?.onClick} onpointerdown={p?.onPointerDown} class={__btnCls(p)}>{p?.children ?? ''}</button>{/snippet}
{#snippet __prim_AnimatedCount(p: any)}<span class={cn('font-mono-num', p?.cls)}>{p?.prefix ?? ''}{typeof p?.value === 'number' ? p.value.toLocaleString('en-US') : (p?.value ?? '')}{p?.suffix ?? ''}</span>{/snippet}
{#snippet __prim_AnimatedCost(p: any)}<span class={cn('font-mono-num', p?.cls)}>${Number(p?.value ?? 0).toFixed(p?.decimals ?? 2)}</span>{/snippet}
{#snippet __prim_BlurSwapLabel(p: any)}<span class={cn('inline-block transition-opacity duration-150', p?.cls)}>{p?.text ?? ''}</span>{/snippet}
{#snippet __prim_FoldPanel(p: any)}<div class={cn('ag-fold-grid', p?.cls)} data-open={p?.open ? 'true' : 'false'}><div class={cn('ag-fold-inner', p?.innerClassName)}>{p?.children ?? ''}</div></div>{/snippet}
{#snippet __prim_CopyMorphButton(p: any)}<button type="button" onclick={(e) => { e.stopPropagation(); __copyText(p?.text ?? '', p?.onCopied); }} class={cn('inline-flex items-center gap-1 rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium cursor-pointer text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]', p?.cls)}>{__copiedKey === p?.text ? (p?.copiedLabel ?? 'Copied') : (p?.label ?? 'Copy')}</button>{/snippet}
{#snippet __prim_SpringSwitch(p: any)}<button type="button" role="switch" aria-checked={p?.checked} aria-label={p?.['aria-label']} onclick={() => p?.onCheckedChange?.(!p?.checked)} class={cn('relative inline-flex h-[20px] w-[35px] shrink-0 cursor-pointer items-center rounded-full p-[2px] transition-colors', p?.checked ? 'bg-sky-500 justify-end' : 'bg-zinc-200 justify-start', p?.cls)}><span class="block h-4 w-4 rounded-full bg-white shadow"></span></button>{/snippet}
{#snippet __prim_RaySpinner(p: any)}<svg width={p?.size ?? 14} height={p?.size ?? 14} viewBox="0 0 16 16" fill="none" class={cn('ui-ray-spinner shrink-0', p?.cls)}>{#each [0,1,2,3,4,5,6,7] as i}<line x1="8" y1="2.2" x2="8" y2="5.1" transform={`rotate(${i * 45} 8 8)`} style={`animation-delay:${(i - 8) * 100}ms`} />{/each}</svg>{/snippet}
{#snippet __prim_SpinnerRing(p: any)}{@render __prim_RaySpinner(p)}{/snippet}
{#snippet __prim_AnimatedCheck(p: any)}<svg viewBox="0 0 14 14" fill="none" class={p?.cls ?? 'h-2.5 w-2.5'} aria-hidden="true"><path d="M2.8 7.3L5.6 10.2L11.4 3.8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg>{/snippet}
{#snippet __prim_DrawCheckCircle(p: any)}<span style={`width:${p?.size ?? 16}px;height:${p?.size ?? 16}px`} class={cn('inline-flex items-center justify-center rounded-full text-[10px]', p?.checked !== false ? 'bg-emerald-500 text-white' : 'border border-[var(--hairline-strong)]', p?.cls)}>{p?.checked !== false ? '✓' : ''}</span>{/snippet}
{#snippet __prim_ShimmerText(p: any)}<span class={cn(p?.active !== false && 'animate-pulse', p?.cls)}>{p?.text ?? p?.children ?? ''}</span>{/snippet}
{#snippet __prim_Kbd(p: any)}<kbd class={cn('font-mono-code inline-flex h-[18px] px-1.5 text-[10px]', p?.cls)}>{p?.children ?? ''}</kbd>{/snippet}
{#snippet __prim_Tooltip(p: any)}<span title={typeof p?.content === 'string' ? p.content : undefined}>{p?.children ?? ''}</span>{/snippet}
{#snippet __prim_Popover(p: any)}<div>{p?.children ?? ''}</div>{/snippet}
{#snippet __prim_PopoverTrigger(p: any)}<div>{p?.children ?? ''}</div>{/snippet}
{#snippet __prim_PopoverContent(p: any)}<div>{p?.children ?? ''}</div>{/snippet}
{#snippet __prim_FixedSkeleton(p: any)}<div style={p?.style} class={cn('animate-pulse rounded bg-[var(--surface-muted)]', p?.cls)}></div>{/snippet}
{#snippet __prim_ToolBadgeCluster(p: any)}<span class={cn('inline-flex items-center gap-1', p?.cls)}>{#each (p?.tools || []) as t}<span class="rounded bg-[var(--surface-muted)] px-1 py-0.5 text-[10px]">{t}</span>{/each}</span>{/snippet}
{#snippet __prim_AgentStatusPill(p: any)}<span class={cn('inline-flex items-center rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[10.5px] font-medium', p?.cls)}>{p?.label ?? p?.status ?? ''}</span>{/snippet}
{#snippet __prim_StatusPill(p: any)}{@const __m = __statusPillMeta(p?.status)}{#if p?.interactive}<button type="button" onclick={p?.onClick} class={cn(__m.cls, 'cursor-pointer', p?.cls)}>{__m.label}</button>{:else}<span class={cn(__m.cls, p?.cls)}>{__m.label}</span>{/if}{/snippet}
{#snippet __prim_ToolChip(p: any)}<span class={cn('inline-flex items-center rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-0.5 text-[10.5px]', p?.cls)}>{p?.label ?? p?.tool ?? ''}</span>{/snippet}

<div bind:this={containerRef.current} tabIndex={-1} class={cn('surface-frame flex flex-col p-5 outline-none', className)}><div class="mb-4 flex flex-wrap items-center justify-between gap-2.5"><div class="flex items-center gap-2">{@render __lucideIcon("AudioLines", { "cls": "h-3.5 w-3.5 text-[var(--fg-muted)]" })}<span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Voice Session Bar
          </span><span class="inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--surface-subtle)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]"><span class={cn(
                'h-1.5 w-1.5 rounded-full transition-colors duration-200',
                activeConfig.dotClass
              )}></span>{@render __prim_BlurSwapLabel({ "text": modeLabel, "shimmer": mode === 'thinking' })}</span></div><div role="tablist" aria-label="Voice agent mode" class="inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--surface-muted)] p-0.5 shadow-[var(--shadow-hairline)]">{#each __svlist_0() as __r_1}{@const item = __r_1.item}{@const active = __r_1.active}<button type="button" role="tab" aria-selected={active} onclick={() => handleSelectMode(item.id)} class={cn(
                    'relative cursor-pointer rounded-[6px] px-2.5 py-1 text-[11px] font-medium transition-colors duration-150 select-none',
                    active
                      ? 'text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )}>{#if active}<span class="absolute inset-0 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"></span>{/if}<span class="relative z-10">{item.label}</span></button>{/each}</div></div><div class="flex flex-col rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]"><div class="flex flex-wrap items-center justify-between gap-3 px-3.5 py-3"><div class="relative flex min-w-0 flex-1 items-center"><svg viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`} class="h-[44px] w-full overflow-visible" role="img" aria-label={`Voice waveform in ${activeConfig.label} mode`}>{#each (Array.from({ length: BAR_COUNT }) || []) as _, i}<rect x={i * (BAR_WIDTH + BAR_GAP)} y={(SVG_HEIGHT - 4) / 2} width={BAR_WIDTH} height={4} rx={BAR_WIDTH / 2} class={cn('transition-[fill] duration-200', activeConfig.barFillClass)} />{/each}</svg></div><div class="flex shrink-0 items-center gap-1.5"><span title={typeof ({ "content": muted ? 'Unmute microphone' : 'Mute microphone' }).content === "string" ? ({ "content": muted ? 'Unmute microphone' : 'Mute microphone' }).content : undefined}><button type="button" disabled={({ "size": "sm", "variant": muted ? 'danger' : 'secondary', "onClick": () => setMuted((m) => !m), "aria-pressed": muted, "cls": "min-w-[76px]" }).disabled} aria-label={({ "size": "sm", "variant": muted ? 'danger' : 'secondary', "onClick": () => setMuted((m) => !m), "aria-pressed": muted, "cls": "min-w-[76px]" })["aria-label"]} title={({ "size": "sm", "variant": muted ? 'danger' : 'secondary', "onClick": () => setMuted((m) => !m), "aria-pressed": muted, "cls": "min-w-[76px]" }).title} onclick={({ "size": "sm", "variant": muted ? 'danger' : 'secondary', "onClick": () => setMuted((m) => !m), "aria-pressed": muted, "cls": "min-w-[76px]" }).onClick} onpointerdown={({ "size": "sm", "variant": muted ? 'danger' : 'secondary', "onClick": () => setMuted((m) => !m), "aria-pressed": muted, "cls": "min-w-[76px]" }).onPointerDown} class={__btnCls({ "size": "sm", "variant": muted ? 'danger' : 'secondary', "onClick": () => setMuted((m) => !m), "aria-pressed": muted, "cls": "min-w-[76px]" })}>{#if muted}{@render __lucideIcon("MicOff", { "cls": "h-3.5 w-3.5" })}{:else}{@render __lucideIcon("Mic", { "cls": "h-3.5 w-3.5" })}{/if}{muted ? 'Muted' : 'Mute'}</button></span><span title={typeof ({ "content": canInterrupt
                  ? 'Barge in and switch to listening'
                  : mode === 'listening'
                    ? 'End active listening turn'
                    : 'Nothing to interrupt' }).content === "string" ? ({ "content": canInterrupt
                  ? 'Barge in and switch to listening'
                  : mode === 'listening'
                    ? 'End active listening turn'
                    : 'Nothing to interrupt' }).content : undefined}><button type="button" disabled={({ "size": "sm", "variant": canInterrupt ? 'amber' : 'ghost', "disabled": mode === 'idle', "onClick": handleInterrupt }).disabled} aria-label={({ "size": "sm", "variant": canInterrupt ? 'amber' : 'ghost', "disabled": mode === 'idle', "onClick": handleInterrupt })["aria-label"]} title={({ "size": "sm", "variant": canInterrupt ? 'amber' : 'ghost', "disabled": mode === 'idle', "onClick": handleInterrupt }).title} onclick={({ "size": "sm", "variant": canInterrupt ? 'amber' : 'ghost', "disabled": mode === 'idle', "onClick": handleInterrupt }).onClick} onpointerdown={({ "size": "sm", "variant": canInterrupt ? 'amber' : 'ghost', "disabled": mode === 'idle', "onClick": handleInterrupt }).onPointerDown} class={__btnCls({ "size": "sm", "variant": canInterrupt ? 'amber' : 'ghost', "disabled": mode === 'idle', "onClick": handleInterrupt })}>{@render __lucideIcon("Hand", { "cls": "h-3.5 w-3.5" })}{mode === 'listening' ? 'End turn' : 'Interrupt'}</button></span></div></div><div class="flex items-start justify-between gap-3 border-t border-[var(--hairline)] px-3.5 py-2.5"><div class="min-h-[38px] min-w-0 flex-1"><p class={cn(
                  'text-[12.5px] leading-[1.45] tracking-[-0.005em]',
                  mode === 'idle' ? 'text-[var(--fg-subtle)]' : 'text-[var(--fg)]'
                )} style={__agStyle(null, { opacity: 1, y: 0 })}>{#if interruptedNote}<span class="mr-1.5 inline-flex items-center rounded-[5px] bg-amber-500/12 px-1.5 py-[1px] text-[10.5px] font-medium text-amber-700 dark:text-amber-300">Interrupted
                  </span>{/if}{muted && mode === 'listening'
                  ? 'Microphone muted — unmute to continue capturing speech.'
                  : displayedCaption}{#if isStreaming && !(muted && mode === 'listening')}<span aria-hidden="true" class="ml-1 inline-block h-[11px] w-[1.5px] translate-y-[1px] rounded-full bg-[var(--fg-subtle)] opacity-75"></span>{/if}</p></div><span title={typeof ({ "content": "Replay caption stream" }).content === "string" ? ({ "content": "Replay caption stream" }).content : undefined}><button type="button" disabled={({ "size": "icon", "variant": "ghost", "onClick": handleReplayCaption, "aria-label": "Replay caption", "cls": "shrink-0 text-[var(--fg-subtle)]" }).disabled} aria-label={({ "size": "icon", "variant": "ghost", "onClick": handleReplayCaption, "aria-label": "Replay caption", "cls": "shrink-0 text-[var(--fg-subtle)]" })["aria-label"]} title={({ "size": "icon", "variant": "ghost", "onClick": handleReplayCaption, "aria-label": "Replay caption", "cls": "shrink-0 text-[var(--fg-subtle)]" }).title} onclick={({ "size": "icon", "variant": "ghost", "onClick": handleReplayCaption, "aria-label": "Replay caption", "cls": "shrink-0 text-[var(--fg-subtle)]" }).onClick} onpointerdown={({ "size": "icon", "variant": "ghost", "onClick": handleReplayCaption, "aria-label": "Replay caption", "cls": "shrink-0 text-[var(--fg-subtle)]" }).onPointerDown} class={__btnCls({ "size": "icon", "variant": "ghost", "onClick": handleReplayCaption, "aria-label": "Replay caption", "cls": "shrink-0 text-[var(--fg-subtle)]" })}>{@render __lucideIcon("RotateCcw", { "cls": "h-3 w-3" })}</button></span></div></div><div class="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--fg-subtle)]"><span class="flex items-center gap-2">{#if muted && mode === 'listening'}<span>Input silenced</span>{:else}<span class={cn(({ "active": isShimmeringStatus }).active !== false && "animate-pulse", ({ "active": isShimmeringStatus }).cls)}>{activeConfig.statusHint}</span>{/if}</span><div class="flex items-center gap-2.5"><span class="font-mono-num">Level {@render __prim_AnimatedCount({ "value": smoothDb, "suffix": " dB", "cls": "text-[var(--fg-muted)]" })}</span><span class="hidden items-center gap-1 sm:inline-flex"><kbd class={cn("font-mono-code inline-flex h-[18px] min-w-[20px] items-center justify-center rounded-[4px] bg-[var(--surface-subtle)] px-1.5 text-[10px] text-[var(--fg-subtle)]", ({  }).cls)}>M</kbd><span>mute</span></span></div></div></div>

<style>

:host, .ag-root {
  --canvas: #f8f9fb;
  --stage: #f3f4f7;
  --surface: #ffffff;
  --surface-elevated: #ffffff;
  --surface-subtle: rgba(15, 23, 42, 0.028);
  --surface-muted: rgba(15, 23, 42, 0.052);
  --surface-hover: rgba(15, 23, 42, 0.044);
  --chart-tile: rgba(15, 23, 42, 0.04);
  --fg: rgba(15, 23, 42, 0.89);
  --fg-strong: #0c1220;
  --fg-muted: rgba(15, 23, 42, 0.62);
  --fg-subtle: rgba(15, 23, 42, 0.49);
  --hairline: rgba(15, 23, 42, 0.076);
  --hairline-strong: rgba(15, 23, 42, 0.14);
  --accent-sky: #0190fe;
  --accent-emerald: #1e9e68;
  --accent-amber: #d97706;
  --accent-rose: #e5484d;
  --accent-violet: #6b5bc6;
  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);
  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);
  font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif;
  color: var(--fg);
  box-sizing: border-box;
}
*, *::before, *::after { box-sizing: border-box; }
button, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }
.surface-frame {
  background: var(--surface);
  border-radius: 14px;
  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);
}
.surface-inset {
  background: var(--surface-subtle);
  border-radius: 8px;
  box-shadow: inset 0 0 0 0.5px var(--hairline);
}
.font-mono-num {
  font-variant-numeric: tabular-nums lining-nums;
  font-feature-settings: "tnum" 1;
}
.font-mono-code {
  font-family: ui-monospace, "JetBrains Mono", "SFMono-Regular", Menlo, Consolas, monospace;
  font-variant-numeric: tabular-nums;
}
.ag-fold-grid {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;
}
.ag-fold-grid[data-open="true"] {
  grid-template-rows: 1fr;
  opacity: 1;
}
.ag-fold-inner { overflow: hidden; min-height: 0; }
@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }
.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }

.bg-zinc-400 { background-color:#a1a1aa }
.bg-emerald-500 { background-color:#10b981 }
.bg-violet-500 { background-color:#8b5cf6 }
.bg-sky-500 { background-color:#0ea5e9 }
.flex { display:flex }
.flex-col { flex-direction:column }
.p-5 { padding:20px }
.outline-none { outline:none }
.mb-4 { margin-bottom:16px }
.flex-wrap { flex-wrap:wrap }
.items-center { align-items:center }
.justify-between { justify-content:space-between }
.gap-2\.5 { gap:10px }
.gap-2 { gap:8px }
.h-3\.5 { height:14px }
.w-3\.5 { width:14px }
.text-\[var\(--fg-muted\)\] { color:var(--fg-muted) }
.text-\[13px\] { font-size:13px }
.font-medium { font-weight:500 }
.tracking-\[-0\.01em\] { letter-spacing:-0.01em }
.text-\[var\(--fg\)\] { color:var(--fg) }
.inline-flex { display:inline-flex }
.gap-1\.5 { gap:6px }
.rounded-\[5px\] { border-radius:5px }
.bg-\[var\(--surface-subtle\)\] { background-color:var(--surface-subtle) }
.px-2 { padding-left:8px;padding-right:8px }
.py-0\.5 { padding-top:2px;padding-bottom:2px }
.text-\[10\.5px\] { font-size:10.5px }
.shadow-\[var\(--shadow-hairline\)\] { box-shadow:var(--shadow-hairline) }
.h-1\.5 { height:6px }
.w-1\.5 { width:6px }
.rounded-full { border-radius:9999px }
.transition-colors { transition:color 150ms ease, background-color 150ms ease, border-color 150ms ease }
.duration-200 { transition-duration:200ms }
.gap-0\.5 { gap:2px }
.rounded-\[8px\] { border-radius:8px }
.bg-\[var\(--surface-muted\)\] { background-color:var(--surface-muted) }
.p-0\.5 { padding:2px }
.relative { position:relative }
.cursor-pointer { cursor:pointer }
.rounded-\[6px\] { border-radius:6px }
.px-2\.5 { padding-left:10px;padding-right:10px }
.py-1 { padding-top:4px;padding-bottom:4px }
.text-\[11px\] { font-size:11px }
.duration-150 { transition-duration:150ms }
.select-none { user-select:none }
.text-\[var\(--fg-subtle\)\] { color:var(--fg-subtle) }
.hover\:text-\[var\(--fg-muted\)\]:hover { color:var(--fg-muted) }
.absolute { position:absolute }
.inset-0 { inset:0 }
.bg-\[var\(--surface\)\] { background-color:var(--surface) }
.z-10 { z-index:10 }
.rounded-\[10px\] { border-radius:10px }
.gap-3 { gap:12px }
.px-3\.5 { padding-left:14px;padding-right:14px }
.py-3 { padding-top:12px;padding-bottom:12px }
.min-w-0 { min-width:0 }
.flex-1 { flex:1 1 0% }
</style>
