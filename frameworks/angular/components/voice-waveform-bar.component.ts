import { ChangeDetectionStrategy, Component, DestroyRef, Input, computed, effect, inject, signal } from '@angular/core';
import { DomSanitizer, type SafeHtml } from '@angular/platform-browser';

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

@Component({
  selector: 'ag-voice-waveform-bar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.tabIndex]=\"__ng_0()\" [attr.class]=\"__ng_1()\"><div class=\"mb-4 flex flex-wrap items-center justify-between gap-2.5\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_2())\" [innerHTML]=\"__lucideSvg(\"AudioLines\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Voice Session Bar\n          </span><span class=\"inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--surface-subtle)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]\"><span [attr.class]=\"__ng_3()\"></span><span class=\"inline-block transition-opacity duration-150\">{{ __ngbs_4() }}</span></span></div><div role=\"tablist\" aria-label=\"Voice agent mode\" class=\"inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--surface-muted)] p-0.5 shadow-[var(--shadow-hairline)]\">@for (__r_6 of __nglist_5(); track $index; let __i_6 = $index) { <button type=\"button\" role=\"tab\" [attr.aria-selected]=\"__ng_6(__r_6, __i_6)\" (click)=\"__ngev_7($event, __r_6, __i_6)\" [attr.class]=\"__ng_8(__r_6, __i_6)\">@if (__ng_9(__r_6, __i_6)) { <span class=\"absolute inset-0 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]\"></span> }<span class=\"relative z-10\">{{ __ng_10(__r_6, __i_6) }}</span></button> }</div></div><div class=\"flex flex-col rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]\"><div class=\"flex flex-wrap items-center justify-between gap-3 px-3.5 py-3\"><div class=\"relative flex min-w-0 flex-1 items-center\"><svg [attr.viewBox]=\"__ng_11()\" class=\"h-[44px] w-full overflow-visible\" role=\"img\" [attr.aria-label]=\"__ng_12()\">@for (_ of (__ng_13() || []); track $index; let i = $index) { <rect [attr.x]=\"__ng_14(_, i)\" [attr.y]=\"__ng_15(_, i)\" [attr.width]=\"__ng_16(_, i)\" [attr.height]=\"__ng_17(_, i)\" [attr.rx]=\"__ng_18(_, i)\" [attr.class]=\"__ng_19(_, i)\" /> }</svg></div><div class=\"flex shrink-0 items-center gap-1.5\"><span><button type=\"button\" [attr.class]=\"__ngb_20()\" (click)=\"__ngev_21($event)\">@if (__ng_22()) { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_23())\" [innerHTML]=\"__lucideSvg(\"MicOff\")\"></span> } @else { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_24())\" [innerHTML]=\"__lucideSvg(\"Mic\")\"></span> }{{ __ng_25() }}</button></span><span><button type=\"button\" [attr.class]=\"__ngb_26()\" [disabled]=\"__ng_27()\" (click)=\"__ngev_28($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_29())\" [innerHTML]=\"__lucideSvg(\"Hand\")\"></span>{{ __ng_30() }}</button></span></div></div><div class=\"flex items-start justify-between gap-3 border-t border-[var(--hairline)] px-3.5 py-2.5\"><div class=\"min-h-[38px] min-w-0 flex-1\"><p [attr.class]=\"__ng_31()\" [attr.style]=\"__ngst_32()\">@if (__ng_33()) { <span class=\"mr-1.5 inline-flex items-center rounded-[5px] bg-amber-500/12 px-1.5 py-[1px] text-[10.5px] font-medium text-amber-700 dark:text-amber-300\">Interrupted\n                  </span> }{{ __ng_34() }}@if (__ng_35()) { <span aria-hidden=\"true\" class=\"ml-1 inline-block h-[11px] w-[1.5px] translate-y-[1px] rounded-full bg-[var(--fg-subtle)] opacity-75\"></span> }</p></div><span><button type=\"button\" [attr.class]=\"__ngb_36()\" (click)=\"__ngev_37($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_38())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span></button></span></div></div><div class=\"mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--fg-subtle)]\"><span class=\"flex items-center gap-2\">@if (__ng_39()) { <span>Input silenced</span> } @else { <span>{{ __ng_40() }}</span> }</span><div class=\"flex items-center gap-2.5\"><span class=\"font-mono-num\">Level <span class=\"font-mono-num\">{{ __ngnum_41() }}</span></span><span class=\"hidden items-center gap-1 sm:inline-flex\"><span>M</span><span>mute</span></span></div></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.bg-zinc-400 { background-color:#a1a1aa }\n.bg-emerald-500 { background-color:#10b981 }\n.bg-violet-500 { background-color:#8b5cf6 }\n.bg-sky-500 { background-color:#0ea5e9 }\n.flex { display:flex }\n.flex-col { flex-direction:column }\n.p-5 { padding:20px }\n.outline-none { outline:none }\n.mb-4 { margin-bottom:16px }\n.flex-wrap { flex-wrap:wrap }\n.items-center { align-items:center }\n.justify-between { justify-content:space-between }\n.gap-2\\.5 { gap:10px }\n.gap-2 { gap:8px }\n.h-3\\.5 { height:14px }\n.w-3\\.5 { width:14px }\n.text-\\[var\\(--fg-muted\\)\\] { color:var(--fg-muted) }\n.text-\\[13px\\] { font-size:13px }\n.font-medium { font-weight:500 }\n.tracking-\\[-0\\.01em\\] { letter-spacing:-0.01em }\n.text-\\[var\\(--fg\\)\\] { color:var(--fg) }\n.inline-flex { display:inline-flex }\n.gap-1\\.5 { gap:6px }\n.rounded-\\[5px\\] { border-radius:5px }\n.bg-\\[var\\(--surface-subtle\\)\\] { background-color:var(--surface-subtle) }\n.px-2 { padding-left:8px;padding-right:8px }\n.py-0\\.5 { padding-top:2px;padding-bottom:2px }\n.text-\\[10\\.5px\\] { font-size:10.5px }\n.shadow-\\[var\\(--shadow-hairline\\)\\] { box-shadow:var(--shadow-hairline) }\n.h-1\\.5 { height:6px }\n.w-1\\.5 { width:6px }\n.rounded-full { border-radius:9999px }\n.transition-colors { transition:color 150ms ease, background-color 150ms ease, border-color 150ms ease }\n.duration-200 { transition-duration:200ms }\n.gap-0\\.5 { gap:2px }\n.rounded-\\[8px\\] { border-radius:8px }\n.bg-\\[var\\(--surface-muted\\)\\] { background-color:var(--surface-muted) }\n.p-0\\.5 { padding:2px }\n.relative { position:relative }\n.cursor-pointer { cursor:pointer }\n.rounded-\\[6px\\] { border-radius:6px }\n.px-2\\.5 { padding-left:10px;padding-right:10px }\n.py-1 { padding-top:4px;padding-bottom:4px }\n.text-\\[11px\\] { font-size:11px }\n.duration-150 { transition-duration:150ms }\n.select-none { user-select:none }\n.text-\\[var\\(--fg-subtle\\)\\] { color:var(--fg-subtle) }\n.hover\\:text-\\[var\\(--fg-muted\\)\\]:hover { color:var(--fg-muted) }\n.absolute { position:absolute }\n.inset-0 { inset:0 }\n.bg-\\[var\\(--surface\\)\\] { background-color:var(--surface) }\n.z-10 { z-index:10 }\n.rounded-\\[10px\\] { border-radius:10px }\n.gap-3 { gap:12px }\n.px-3\\.5 { padding-left:14px;padding-right:14px }\n.py-3 { padding-top:12px;padding-bottom:12px }\n.min-w-0 { min-width:0 }\n.flex-1 { flex:1 1 0% }"],
})
export class VoiceWaveformBarComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly containerRef: { current: any } = { current: null };
  readonly rectRefs: { current: any } = { current: [] };
  readonly smoothedRef: { current: any } = { current: Array.from({ length: BAR_COUNT }, () => 4) };
  readonly velocityRef: { current: any } = { current: Array.from({ length: BAR_COUNT }, () => 0) };
  readonly modeRef: { current: any } = { current: this.mode() };
  readonly mutedRef: { current: any } = { current: this.muted() };
  readonly mode = signal<VoiceMode>('speaking');
  readonly setMode = (__next: any) => { if (typeof __next === 'function') this.mode.update(__next); else this.mode.set(__next); };
  readonly muted = signal(false);
  readonly setMuted = (__next: any) => { if (typeof __next === 'function') this.muted.update(__next); else this.muted.set(__next); };
  readonly interruptedNote = signal(false);
  readonly setInterruptedNote = (__next: any) => { if (typeof __next === 'function') this.interruptedNote.update(__next); else this.interruptedNote.set(__next); };
  readonly visibleWords = signal(0);
  readonly setVisibleWords = (__next: any) => { if (typeof __next === 'function') this.visibleWords.update(__next); else this.visibleWords.set(__next); };
  readonly streamNonce = signal(0);
  readonly setStreamNonce = (__next: any) => { if (typeof __next === 'function') this.streamNonce.update(__next); else this.streamNonce.set(__next); };
  readonly audioDb = signal(-14);
  readonly setAudioDb = (__next: any) => { if (typeof __next === 'function') this.audioDb.update(__next); else this.audioDb.set(__next); };
  readonly activeConfig = computed(() => (MODES.find((m) => m.id === this.mode()) ?? MODES[0]));
  readonly captionWords = computed(() => (this.activeConfig().caption.split(' ')));
  readonly smoothDb = computed(() => (Math.round(useOlaValue(this.audioDb(), 280, 0.2))));
  readonly handleSelectMode = (next: VoiceMode) => {
    this.setInterruptedNote(false);
    this.setMode(next);
  };
  readonly handleInterrupt = () => {
    if (this.mode() === 'speaking' || this.mode() === 'thinking') {
      this.setMuted(false);
      this.setInterruptedNote(true);
      this.setMode('listening');
    } else if (this.mode() === 'listening') {
      this.setInterruptedNote(false);
      this.setMode('idle');
    }
  };
  readonly handleReplayCaption = () => {
    this.setInterruptedNote(false);
    this.setStreamNonce((n) => n + 1);
    if (this.mode() === 'idle') {
      this.setMode('speaking');
    }
  };
  readonly canInterrupt = computed(() => (this.mode() === 'speaking' || this.mode() === 'thinking'));
  readonly displayedCaption = computed(() => (this.captionWords().slice(0, this.visibleWords()).join(' ')));
  readonly isStreaming = computed(() => (this.visibleWords() < this.captionWords().length && this.mode() !== 'idle'));
  readonly isShimmeringStatus = computed(() => (this.mode() === 'thinking' || this.mode() === 'speaking' || (this.mode() === 'listening' && !this.muted())));
  readonly modeLabel = computed(() => (this.muted() && this.mode() === 'listening' ? 'Muted' : this.activeConfig().label));
  constructor() {
    effect(() => { this.modeRef.current = this.mode(); });
    effect(() => { this.mutedRef.current = this.muted(); });
    effect((onCleanup) => {
      void ([this.mode(), this.captionWords().length, this.streamNonce()]); const __cleanup = (() => {
    if (this.mode() === 'idle') {
      this.setVisibleWords(this.captionWords().length);
      return;
    }

    this.setVisibleWords(this.mode() === 'thinking' ? 3 : 1);
    const intervalMs = this.mode() === 'thinking' ? 240 : this.mode() === 'listening' ? 165 : 135;

    const timer = window.setInterval(() => {
      this.setVisibleWords((prev) => {
        if (prev >= this.captionWords().length) {
          window.clearInterval(timer);
          return prev;
        }
        return prev + 1;
      });
    }, intervalMs);

    return () => window.clearInterval(timer);
  })();
      if (typeof __cleanup === 'function') onCleanup(__cleanup);
    });
    effect((onCleanup) => {
      void ([this.mode(), this.muted(), this.activeConfig().baseDb]); const __cleanup = (() => {
    if (this.mode() === 'idle' || (this.mode() === 'listening' && this.muted())) {
      this.setAudioDb(-60);
      return;
    }
    const base = this.activeConfig().baseDb;
    const timer = window.setInterval(() => {
      const jitter = this.mode() === 'thinking' ? 3 : 6;
      const next = Math.round(base + (Math.random() - 0.5) * jitter);
      this.setAudioDb(Math.max(-60, Math.min(-4, next)));
    }, 520);
    return () => window.clearInterval(timer);
  })();
      if (typeof __cleanup === 'function') onCleanup(__cleanup);
    });
    effect((onCleanup) => {
      void ([]); const __cleanup = (() => {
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
      const curMode = this.modeRef.current;
      const isMuted = this.mutedRef.current;
      const smoothed = this.smoothedRef.current;
      const velocities = this.velocityRef.current;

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
        const rect = this.rectRefs.current[i];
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
  })();
      if (typeof __cleanup === 'function') onCleanup(__cleanup);
    });
    effect((onCleanup) => {
      void ([]); const __cleanup = (() => {
    const node = this.containerRef.current;
    if (!node) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        this.setMuted((m) => !m);
      }
    };
    node.addEventListener('keydown', onKeyDown);
    return () => node.removeEventListener('keydown', onKeyDown);
  })();
      if (typeof __cleanup === 'function') onCleanup(__cleanup);
    });
  }
  __lucideSvg(name: string): SafeHtml {
    const nodes = __LUCIDE_ICONS[name] || [];
    const inner = nodes.map(([t, a]) => `<${t} ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')} />`).join('');
    return this.__sanitizer.bypassSecurityTrustHtml(`<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`);
  }
  __ngDynIcon(ic: any): SafeHtml {
    return typeof ic === 'string' ? this.__lucideSvg(ic) : this.__sanitizer.bypassSecurityTrustHtml('');
  }
  __ngTrust(v: any): SafeHtml {
    if (v === null || v === undefined || typeof v === 'boolean') return this.__sanitizer.bypassSecurityTrustHtml('');
    if (Array.isArray(v)) return this.__sanitizer.bypassSecurityTrustHtml(v.map((x) => (x && typeof x === 'object' && '__agHtml' in x ? x.__agHtml : String(x ?? ''))).join(''));
    if (typeof v === 'object' && '__agHtml' in v) return this.__sanitizer.bypassSecurityTrustHtml(v.__agHtml);
    const s = String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return this.__sanitizer.bypassSecurityTrustHtml(s);
  }
  __btnCls(v = 'secondary', sz = 'sm', extra = ''): string {
    const vCls = v === 'primary' ? 'bg-zinc-900 text-white' : v === 'ghost' ? 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]' : v === 'danger' ? 'bg-rose-50 text-rose-700' : v === 'amber' ? 'bg-amber-50 text-amber-800' : v === 'sky' ? 'bg-sky-50 text-sky-700' : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]';
    const sCls = sz === 'xs' ? 'h-6 px-2 text-[11px] rounded-[6px]' : sz === 'icon' ? 'h-7 w-7 p-0 rounded-[7px]' : 'h-7 px-2.5 text-[11.5px] rounded-[7px]';
    return cn('inline-flex items-center justify-center gap-1.5 font-medium cursor-pointer select-none transition-colors', vCls, sCls, extra);
  }
  __ngswCls(checked: boolean): string {
    return cn('relative inline-flex h-[20px] w-[35px] shrink-0 cursor-pointer items-center rounded-full p-[2px] transition-colors', checked ? 'bg-sky-500 justify-end' : 'bg-zinc-200 justify-start');
  }
  __copyText(txt: string): void {
    navigator?.clipboard?.writeText?.(txt);
    this.__copiedKey.set(txt);
    setTimeout(() => { if (this.__copiedKey() === txt) this.__copiedKey.set(null); }, 1500);
  }
  __ng_0() { return (-1); }
  __ng_1() { return (cn('surface-frame flex flex-col p-5 outline-none', this.className)); }
  __ngic_2() { return "h-3.5 w-3.5 text-[var(--fg-muted)]"; }
  __ng_3() { return (cn(
                'h-1.5 w-1.5 rounded-full transition-colors duration-200',
                this.activeConfig().dotClass
              )); }
  __ngbs_4() { return this.modeLabel(); }
  __nglist_5() {
    return (MODES || []).map((item: any, __idx: number) => {
              const active = this.mode() === item.id;
              return { __br: 0, item, active, __idx };
            });
  }
  __ng_6(__r_6: any, __i_6: any) { return (__r_6.active); }
  __ngev_7($event: any, __r_6: any, __i_6: any) { return (() => this.handleSelectMode(__r_6.item.id))($event); }
  __ng_8(__r_6: any, __i_6: any) { return (cn(
                    'relative cursor-pointer rounded-[6px] px-2.5 py-1 text-[11px] font-medium transition-colors duration-150 select-none',
                    __r_6.active
                      ? 'text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )); }
  __ng_9(__r_6: any, __i_6: any) { return (__r_6.active); }
  __ng_10(__r_6: any, __i_6: any) { return (__r_6.item.label); }
  __ng_11() { return (`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`); }
  __ng_12() { return (`Voice waveform in ${this.activeConfig().label} mode`); }
  __ng_13() { return (Array.from({ length: BAR_COUNT })); }
  __ng_14(_: any, i: any) { return (i * (BAR_WIDTH + BAR_GAP)); }
  __ng_15(_: any, i: any) { return ((SVG_HEIGHT - 4) / 2); }
  __ng_16(_: any, i: any) { return (BAR_WIDTH); }
  __ng_17(_: any, i: any) { return (4); }
  __ng_18(_: any, i: any) { return (BAR_WIDTH / 2); }
  __ng_19(_: any, i: any) { return (cn('transition-[fill] duration-200', this.activeConfig().barFillClass)); }
  __ngb_20() { return this.__btnCls(this.muted() ? 'danger' : 'secondary', "sm", "min-w-[76px]"); }
  __ngev_21($event: any) { return (() => this.setMuted((m) => !m))($event); }
  __ng_22() { return (this.muted()); }
  __ngic_23() { return "h-3.5 w-3.5"; }
  __ngic_24() { return "h-3.5 w-3.5"; }
  __ng_25() { return (this.muted() ? 'Muted' : 'Mute'); }
  __ngb_26() { return this.__btnCls(this.canInterrupt() ? 'amber' : 'ghost', "sm", ""); }
  __ng_27() { return (this.mode() === 'idle'); }
  __ngev_28($event: any) { return (this.handleInterrupt)($event); }
  __ngic_29() { return "h-3.5 w-3.5"; }
  __ng_30() { return (this.mode() === 'listening' ? 'End turn' : 'Interrupt'); }
  __ng_31() { return (cn(
                  'text-[12.5px] leading-[1.45] tracking-[-0.005em]',
                  this.mode() === 'idle' ? 'text-[var(--fg-subtle)]' : 'text-[var(--fg)]'
                )); }
  __ngst_32() { return __agStyle(null, { opacity: 1, y: 0 }); }
  __ng_33() { return (this.interruptedNote()); }
  __ng_34() { return (this.muted() && this.mode() === 'listening'
                  ? 'Microphone muted — unmute to continue capturing speech.'
                  : this.displayedCaption()); }
  __ng_35() { return (this.isStreaming() && !(this.muted() && this.mode() === 'listening')); }
  __ngb_36() { return this.__btnCls("ghost", "icon", "shrink-0 text-[var(--fg-subtle)]"); }
  __ngev_37($event: any) { return (this.handleReplayCaption)($event); }
  __ngic_38() { return "h-3 w-3"; }
  __ng_39() { return (this.muted() && this.mode() === 'listening'); }
  __ng_40() { return (this.activeConfig().statusHint); }
  __ngnum_41() { const v = this.smoothDb(); return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${" dB"}`; }
}
