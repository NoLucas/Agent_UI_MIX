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
function formatDuration(sec?: number): string {
  if (sec === undefined || sec === null) return '0s';
  const s = Math.max(0, Math.floor(sec));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}m ${rem.toString().padStart(2, '0')}s`;
}
function defaultFormatCost(usd?: number): string { return usd === undefined ? '$0.00' : `$${usd.toFixed(2)}`; }
function __statusPillMeta(status?: string) {
  const s = status ?? 'queued';
  const cls = s === 'running' ? 'bg-sky-500/[0.08] text-sky-600' : s === 'done' ? 'bg-emerald-500/[0.09] text-emerald-700' : s === 'needs-you' ? 'bg-amber-500/[0.12] text-amber-700' : s === 'failed' ? 'bg-rose-500/[0.1] text-rose-600' : 'bg-zinc-500/[0.08] text-zinc-600';
  const label = s === 'running' ? 'Running' : s === 'done' ? 'Done' : s === 'needs-you' ? 'Needs you' : s === 'failed' ? 'Failed' : s === 'stopped' ? 'Stopped' : 'Queued';
  return { cls: cn('inline-flex items-center gap-1 rounded-full px-2 py-[2px] text-[11px] font-medium leading-4 whitespace-nowrap select-none', cls), label };
}
const __LUCIDE_ICONS: Record<string, Array<[string, Record<string, string>]>> = {
  "Check": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "CornerDownLeft": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "GitBranch": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "GitPullRequest": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "MessageSquare": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Send": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Check = "Check";
const CornerDownLeft = "CornerDownLeft";
const GitBranch = "GitBranch";
const GitPullRequest = "GitPullRequest";
const MessageSquare = "MessageSquare";
const RotateCcw = "RotateCcw";
const Send = "Send";
interface ThreadComment {
  id: string;
  author: string;
  role: 'human' | 'agent';
  body: string;
  timestamp: string;
  commitRef?: string;
}
const INITIAL_COMMENTS: ThreadComment[] = [
  {
    id: 'c-1',
    author: 'Refactor Agent',
    role: 'agent',
    body: 'Switched fixed retry sleep to capped exponential backoff (12s max) while preserving upstream Retry-After headers.',
    timestamp: '2m ago',
    commitRef: 'a4c91e',
  },
  {
    id: 'c-2',
    author: 'You',
    role: 'human',
    body: 'Should we add full jitter so concurrent workers do not synchronize after an upstream blip?',
    timestamp: '1m ago',
  },
  {
    id: 'c-3',
    author: 'Refactor Agent',
    role: 'agent',
    body: 'Good call — uniform jitter in [0, delay] removes retry spikes. Ready to patch if you want a 15% floor.',
    timestamp: '42s ago',
  },
];
const QUICK_REPLIES = [
  'Add a 15% jitter floor and push',
  'Cap max delay at 8s instead',
  'Looks solid, keep as-is',
];
function buildAgentReply(input: string): { body: string; commitRef?: string; patchedLine?: string } {
  const lower = input.toLowerCase();
  if (lower.includes('floor') || lower.includes('jitter') || lower.includes('15%')) {
    return {
      body: 'Applied 15% floor to full jitter (0.15 * cap + random * 0.85 * cap) and re-ran retry unit specs — all 18 passing.',
      commitRef: 'd8f20b',
      patchedLine: '  const delay = Math.round(cap * (0.15 + Math.random() * 0.85));',
    };
  }
  if (lower.includes('8s') || lower.includes('cap') || lower.includes('max')) {
    return {
      body: 'Lowered maxJitterMs ceiling from 12_000ms to 8_000ms and updated the timeout assertion in retry.test.ts.',
      commitRef: 'e17b4a',
      patchedLine: '  const cap = Math.min(baseMs * 2 ** attempt, 8_000);',
    };
  }
  if (lower.includes('lgtm') || lower.includes('ship') || lower.includes('solid') || lower.includes('good')) {
    return {
      body: 'Marked ready for merge — CI checks are green and no other call sites reference linearBackoff.',
    };
  }
  return {
    body: 'Noted — updated src/net/retry.ts accordingly and verified zero regressions across the retry test suite.',
    commitRef: 'f30a9c',
  };
}

@Component({
  selector: 'ag-comment-thread-inline',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-3 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex min-w-0 items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"GitPullRequest\")\"></span><span class=\"truncate text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">PR #418 · Retry backoff\n            </span><span class=\"font-mono-code hidden rounded-full bg-[var(--surface-muted)] px-2 py-[1px] text-[10.5px] text-[var(--fg-muted)] sm:inline-block\">src/net/retry.ts:66\n            </span></div><div class=\"flex items-center gap-1.5\">@if (__ng_2()) { <button type=\"button\" [attr.class]=\"__ngb_3()\" (click)=\"__ngev_4($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_5())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>Reopen\n              </button> } @else { <button type=\"button\" [attr.class]=\"__ngb_6()\" (click)=\"__ngev_7($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_8())\" [innerHTML]=\"__lucideSvg(\"Check\")\"></span>Resolve thread\n              </button> }</div></div><div class=\"surface-inset overflow-hidden rounded-[10px] shadow-[var(--shadow-hairline)]\"><div class=\"flex items-center justify-between border-b border-[var(--hairline)] px-3 py-1.5 text-[10.5px] text-[var(--fg-subtle)]\"><span class=\"font-mono-code text-[var(--fg-muted)]\">src/net/retry.ts</span><div class=\"flex items-center gap-1.5\"><span class=\"font-mono-num\">L64–67</span><button type=\"button\" class=\"inline-flex items-center gap-1 rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium cursor-pointer text-[var(--fg-muted)]\" (click)=\"__ngcp_9($event)\">{{ __ngcpl_10() }}</button></div></div><div class=\"font-mono-code overflow-x-auto py-1.5 text-[11px] leading-[1.55]\"><div class=\"flex gap-3 px-3 text-[var(--fg-subtle)]\"><span class=\"font-mono-num w-4 shrink-0 text-right opacity-55\">65</span><span class=\"whitespace-pre\">const baseMs = opts.baseDelayMs ?? 250;</span></div><div class=\"flex gap-3 bg-emerald-500/[0.08] px-3 text-emerald-900 dark:bg-emerald-400/10 dark:text-emerald-200\"><span class=\"font-mono-num w-4 shrink-0 text-right text-emerald-600 dark:text-emerald-400\">+\n              </span><span class=\"whitespace-pre\">{{ __ng_11() }}</span></div><div class=\"flex gap-3 px-3 text-[var(--fg-subtle)]\"><span class=\"font-mono-num w-4 shrink-0 text-right opacity-55\">67</span><span class=\"whitespace-pre\">await sleep(retryAfterMs ?? delay);</span></div></div></div><div class=\"ag-fold-grid\" [attr.data-open]=\"__ngfp_12()\"><div class=\"ag-fold-inner\"><div class=\"mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[10px] bg-emerald-500/[0.06] px-3 py-2.5 shadow-[inset_0_0_0_0.5px_rgba(16,185,129,0.24)] dark:bg-emerald-400/[0.07]\"><div class=\"flex items-center gap-2 text-[12px]\"><span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span><span class=\"font-medium text-emerald-900 dark:text-emerald-200\">Thread resolved\n              </span><span class=\"text-[11px] text-[var(--fg-subtle)]\">· {{ __ng_13() }}comments collapsed\n              </span></div><button type=\"button\" [attr.class]=\"__ngb_14()\" (click)=\"__ngev_15($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_16())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>Reopen\n            </button></div></div></div><div class=\"ag-fold-grid\" [attr.data-open]=\"__ngfp_17()\"><div class=\"ag-fold-inner\"><div class=\"mt-3.5\"><div class=\"space-y-3 border-l border-[var(--hairline-strong)] pl-3.5\">@for (__r_19 of __nglist_18(); track $index; let __i_19 = $index) { <div class=\"group\" [attr.style]=\"__ngst_19(__r_19, __i_19)\"><div class=\"flex flex-wrap items-center gap-1.5 text-[11.5px]\">@if (__ng_20(__r_19, __i_19)) { <span class=\"inline-flex items-center gap-1\">@for (__t of __ngtb_21(__r_19, __i_19); track $index) { <span class=\"rounded bg-[var(--surface-muted)] px-1 py-0.5 text-[10px]\">{{ __t }}</span> }</span> } @else { <span class=\"inline-flex h-[15px] w-[15px] items-center justify-center rounded-full bg-zinc-900 text-[8.5px] font-semibold text-white dark:bg-zinc-100 dark:text-zinc-950\">Y\n                          </span> }<span class=\"font-medium text-[var(--fg)]\">{{ __ng_22(__r_19, __i_19) }}</span>@if (__ng_23(__r_19, __i_19)) { <span class=\"font-mono-code inline-flex items-center gap-0.5 rounded-[4px] bg-[var(--surface-muted)] px-1.5 py-[0.5px] text-[10px] text-[var(--fg-muted)]\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_24(__r_19, __i_19))\" [innerHTML]=\"__lucideSvg(\"GitBranch\")\"></span>{{ __ng_25(__r_19, __i_19) }}</span> }<span class=\"text-[10.5px] text-[var(--fg-subtle)]\">· {{ __ng_26(__r_19, __i_19) }}</span></div><p class=\"mt-1 text-[12px] leading-[1.5] text-[var(--fg-muted)]\">{{ __ng_27(__r_19, __i_19) }}</p></div> }@if (__ng_28()) { <div class=\"flex items-center gap-2 text-[11.5px]\" [attr.style]=\"__ngst_29()\"><span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span><span>Refactor Agent is updating the patch…</span></div> }</div><div class=\"mt-3 flex flex-wrap items-center gap-1.5\">@for (prompt of (__ng_30() || []); track $index; let __i_30 = $index) { <button type=\"button\" [attr.disabled]=\"__ng_31(prompt, __i_30)\" (click)=\"__ngev_32($event, prompt, __i_30)\" class=\"cursor-pointer rounded-full bg-[var(--surface-subtle)] px-2.5 py-1 text-[10.5px] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)] disabled:pointer-events-none disabled:opacity-45\">{{ __ng_33(prompt, __i_30) }}</button> }</div><form (submit)=\"__ngev_34($event)\" class=\"mt-2.5 flex items-center gap-1.5\"><div class=\"relative flex flex-1 items-center\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_35())\" [innerHTML]=\"__lucideSvg(\"MessageSquare\")\"></span><input type=\"text\" [value]=\"__ng_36()\" (input)=\"__ngev_37($event)\" [disabled]=\"__ng_38()\" placeholder=\"Reply to Refactor Agent…\" aria-label=\"Reply to review thread\" class=\"h-8 w-full rounded-[8px] bg-[var(--surface-subtle)] pr-9 pl-7 text-[12px] text-[var(--fg)] shadow-[var(--shadow-hairline)] transition-shadow duration-150 placeholder:text-[var(--fg-subtle)] focus:bg-[var(--surface)] focus:shadow-[0_0_0_1px_rgba(14,165,233,0.45)] focus:outline-none disabled:opacity-60\" /><span class=\"pointer-events-none absolute right-2 hidden sm:inline-flex\"><span><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_39())\" [innerHTML]=\"__lucideSvg(\"CornerDownLeft\")\"></span></span></span></div><button type=\"button\" [attr.class]=\"__ngb_40()\" [disabled]=\"__ng_41()\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_42())\" [innerHTML]=\"__lucideSvg(\"Send\")\"></span>Reply\n              </button></form></div></div></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.fixed { position:fixed }"],
})
export class CommentThreadInlineComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly replyTimerRef: { current: any } = { current: null };
  readonly comments = signal<ThreadComment[]>(INITIAL_COMMENTS);
  readonly setComments = (__next: any) => { if (typeof __next === 'function') this.comments.update(__next); else this.comments.set(__next); };
  readonly draft = signal('');
  readonly setDraft = (__next: any) => { if (typeof __next === 'function') this.draft.update(__next); else this.draft.set(__next); };
  readonly agentThinking = signal(false);
  readonly setAgentThinking = (__next: any) => { if (typeof __next === 'function') this.agentThinking.update(__next); else this.agentThinking.set(__next); };
  readonly resolved = signal(false);
  readonly setResolved = (__next: any) => { if (typeof __next === 'function') this.resolved.update(__next); else this.resolved.set(__next); };
  readonly highlightedLine = signal('  const delay = Math.min(baseMs * 2 ** attempt, maxJitterMs);');
  readonly setHighlightedLine = (__next: any) => { if (typeof __next === 'function') this.highlightedLine.update(__next); else this.highlightedLine.set(__next); };
  readonly submitReply = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || this.agentThinking()) return;

    const userComment: ThreadComment = {
      id: `u-${Date.now()}`,
      author: 'You',
      role: 'human',
      body: trimmed,
      timestamp: 'Just now',
    };

    this.setComments((prev) => [...prev, userComment]);
    this.setDraft('');
    this.setAgentThinking(true);

    this.replyTimerRef.current = window.setTimeout(() => {
      const reply = buildAgentReply(trimmed);
      if (reply.patchedLine) {
        this.setHighlightedLine(reply.patchedLine);
      }
      this.setComments((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          author: 'Refactor Agent',
          role: 'agent',
          body: reply.body,
          timestamp: 'Just now',
          commitRef: reply.commitRef,
        },
      ]);
      this.setAgentThinking(false);
      this.replyTimerRef.current = null;
    }, 740);
  };
  readonly handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    this.submitReply(this.draft());
  };
  constructor() {
    effect((onCleanup) => {
      void ([]); const __cleanup = (() => {
    return () => {
      if (this.replyTimerRef.current !== null) {
        window.clearTimeout(this.replyTimerRef.current);
      }
    };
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
  __ng_0() { return (cn('surface-frame flex flex-col p-5', this.className)); }
  __ngic_1() { return "h-3.5 w-3.5 shrink-0 text-[var(--fg-muted)]"; }
  __ng_2() { return (this.resolved()); }
  __ngb_3() { return this.__btnCls("secondary", "xs", ""); }
  __ngev_4($event: any) { return (() => this.setResolved(false))($event); }
  __ngic_5() { return "h-3 w-3"; }
  __ngb_6() { return this.__btnCls("secondary", "xs", ""); }
  __ngev_7($event: any) { return (() => this.setResolved(true))($event); }
  __ngic_8() { return "h-3 w-3"; }
  __ngcp_9(e: any) { e?.stopPropagation?.(); this.__copyText(this.highlightedLine().trim()); }
  __ngcpl_10() { return this.__copiedKey() === (this.highlightedLine().trim()) ? 'Copied' : ("Copy"); }
  __ng_11() { return (this.highlightedLine()); }
  __ngfp_12() { return (this.resolved()) ? 'true' : 'false'; }
  __ng_13() { return (this.comments().length); }
  __ngb_14() { return this.__btnCls("ghost", "xs", ""); }
  __ngev_15($event: any) { return (() => this.setResolved(false))($event); }
  __ngic_16() { return "h-3 w-3"; }
  __ngfp_17() { return (!this.resolved()) ? 'true' : 'false'; }
  __nglist_18() {
    return (this.comments() || []).map((comment: any, __idx: number) => {
                  const isAgent = comment.role === 'agent';
                  return { __br: 0, comment, isAgent, __idx };
                });
  }
  __ngst_19(__r_19: any, __i_19: any) { return __agStyle(null, {
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.2, ease: EASE_OUT_FAST },
                      }); }
  __ng_20(__r_19: any, __i_19: any) { return (__r_19.isAgent); }
  __ngtb_21(__r_19: any, __i_19: any) { return (['code']) || []; }
  __ng_22(__r_19: any, __i_19: any) { return (__r_19.comment.author); }
  __ng_23(__r_19: any, __i_19: any) { return (__r_19.comment.commitRef); }
  __ngic_24(__r_19: any, __i_19: any) { return "h-2.5 w-2.5"; }
  __ng_25(__r_19: any, __i_19: any) { return (__r_19.comment.commitRef); }
  __ng_26(__r_19: any, __i_19: any) { return (__r_19.comment.timestamp); }
  __ng_27(__r_19: any, __i_19: any) { return (__r_19.comment.body); }
  __ng_28() { return (this.agentThinking()); }
  __ngst_29() { return __agStyle(null, { opacity: 1, y: 0, transition: TRANSITION_ENTER }); }
  __ng_30() { return (QUICK_REPLIES); }
  __ng_31(prompt: any, __i_30: any) { return (this.agentThinking()); }
  __ngev_32($event: any, prompt: any, __i_30: any) { return (() => this.submitReply(prompt))($event); }
  __ng_33(prompt: any, __i_30: any) { return (prompt); }
  __ngev_34($event: any) { return (this.handleSubmit)($event); }
  __ngic_35() { return "pointer-events-none absolute left-2.5 h-3 w-3 text-[var(--fg-subtle)]"; }
  __ng_36() { return (this.draft()); }
  __ngev_37($event: any) { return ((e) => this.setDraft(e.target.value))($event); }
  __ng_38() { return (this.agentThinking()); }
  __ngic_39() { return "h-2.5 w-2.5"; }
  __ngb_40() { return this.__btnCls("primary", "md", ""); }
  __ng_41() { return (this.agentThinking() || this.draft().trim().length === 0); }
  __ngic_42() { return "h-3 w-3"; }
}
