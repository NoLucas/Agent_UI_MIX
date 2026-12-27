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
  "Scale": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Minus": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Scale = "Scale";
const RotateCcw = "RotateCcw";
const Minus = "Minus";
interface ModelVote {
  id: string;
  model: string;
  verdict: 'approve' | 'caution';
  confidence: number;
  rationale: string;
}
const VOTES: ModelVote[] = [
  {
    id: 'v1',
    model: 'Opus 5.5',
    verdict: 'approve',
    confidence: 92,
    rationale: 'Backfill batch size (5,000) stays safely below replication lag threshold.',
  },
  {
    id: 'v2',
    model: 'GPT-6 Sui',
    verdict: 'approve',
    confidence: 88,
    rationale: 'Idempotent constraint check verified; rollback SQL tested clean.',
  },
  {
    id: 'v3',
    model: 'Gemini 3.8 Pro',
    verdict: 'caution',
    confidence: 64,
    rationale: 'Suggests adding statement_timeout = 5s guard on the final NOT NULL check.',
  },
];
const CALM_SPRING = perceptualSpring(0.46, 0);

@Component({
  selector: 'ag-agent-consensus',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div data-self-autoplay=\"true\" (pointerdown)=\"__ngev_0($event)\" [attr.class]=\"__ng_1()\"><div class=\"mb-3.5 flex items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_2())\" [innerHTML]=\"__lucideSvg(\"Scale\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Agent Consensus\n          </span><span class=\"text-[11.5px] text-[var(--fg-subtle)]\">·</span><span class=\"inline-block transition-opacity duration-150\">{{ __ngbs_3() }}</span></div><button type=\"button\" [attr.class]=\"__ngb_4()\" (pointerdown)=\"__ngev_5($event)\" (click)=\"__ngev_6($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_7())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>Re-vote\n        </button></div><div class=\"surface-inset mb-3 rounded-[8px] px-3 py-2 text-[12px] text-[var(--fg)]\">Deploy migration <span class=\"font-mono-code text-[11.5px]\">0042_split_users</span>to\n        production?\n      </div><div class=\"divide-y divide-[var(--hairline)] border-t border-[var(--hairline)]\">@for (__r_9 of __nglist_8(); track $index; let idx = $index) { <div (click)=\"__ngev_9($event, __r_9, idx)\" class=\"cursor-pointer py-2.5\" [attr.style]=\"__ngst_10(__r_9, idx)\"><div class=\"flex items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span class=\"text-[12.5px] font-medium text-[var(--fg)]\">{{ __ng_11(__r_9, idx) }}</span>@if (__ng_12(__r_9, idx)) { <span [attr.class]=\"__ng_13(__r_9, idx)\" [attr.style]=\"__ngst_14(__r_9, idx)\">@if (__ng_15(__r_9, idx)) { <span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span> } @else { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_16(__r_9, idx))\" [innerHTML]=\"__lucideSvg(\"Minus\")\"></span> }{{ __ng_17(__r_9, idx) }}</span> } @else { <span class=\"inline-flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]\"><span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span><span>Evaluating\n                      </span></span> }</div>@if (__ng_18(__r_9, idx)) { <span class=\"font-mono-num text-[11px] text-[var(--fg-subtle)]\"><span class=\"font-mono-num\">{{ __ngnum_19(__r_9, idx) }}</span></span> }</div><div class=\"ag-fold-grid\" [attr.data-open]=\"__ngfp_20(__r_9, idx)\"><div class=\"ag-fold-inner\"><p class=\"pt-1.5 text-[11.5px] leading-relaxed text-[var(--fg-muted)]\">{{ __ng_21(__r_9, idx) }}</p></div></div></div> }</div><div class=\"mt-1 border-t border-[var(--hairline)] pt-3\"><div class=\"flex items-center justify-between gap-2 text-[11.5px]\"><span class=\"inline-flex min-w-0 items-center gap-2 font-medium text-[var(--fg)]\">@if (__ng_22()) { <span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span> } @else { <span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span> }<span [attr.style]=\"__ngst_23()\">{{ __ng_24() }}</span></span><span class=\"font-mono-num shrink-0 text-[var(--fg-subtle)]\"><span class=\"font-mono-num\">{{ __ngnum_25() }}</span></span></div><div class=\"mt-2 h-[3px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)]\"><div class=\"h-full origin-left rounded-full bg-emerald-500/85\" [attr.style]=\"__ngst_26()\"></div></div></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.flex { display:flex }\n.flex-col { flex-direction:column }\n.p-5 { padding:20px }\n.mb-3\\.5 { margin-bottom:14px }\n.items-center { align-items:center }\n.justify-between { justify-content:space-between }\n.gap-2 { gap:8px }\n.h-3\\.5 { height:14px }\n.w-3\\.5 { width:14px }\n.text-\\[var\\(--fg-subtle\\)\\] { color:var(--fg-subtle) }\n.text-\\[13px\\] { font-size:13px }\n.font-medium { font-weight:500 }\n.tracking-\\[-0\\.01em\\] { letter-spacing:-0.01em }\n.text-\\[var\\(--fg\\)\\] { color:var(--fg) }\n.text-\\[11\\.5px\\] { font-size:11.5px }\n.h-3 { height:12px }\n.w-3 { width:12px }\n.mb-3 { margin-bottom:12px }\n.rounded-\\[8px\\] { border-radius:8px }\n.px-3 { padding-left:12px;padding-right:12px }\n.py-2 { padding-top:8px;padding-bottom:8px }\n.text-\\[12px\\] { font-size:12px }\n.divide-y > * + * { border-top:1px solid var(--hairline) }\n.border-t { border-top:1px solid var(--hairline) }\n.border-\\[var\\(--hairline\\)\\] { border-color:var(--hairline) }\n.cursor-pointer { cursor:pointer }\n.py-2\\.5 { padding-top:10px;padding-bottom:10px }\n.text-\\[12\\.5px\\] { font-size:12.5px }\n.inline-flex { display:inline-flex }\n.gap-1 { gap:4px }\n.rounded-\\[5px\\] { border-radius:5px }\n.px-1\\.5 { padding-left:6px;padding-right:6px }\n.py-\\[1px\\] { padding-top:1px;padding-bottom:1px }\n.text-\\[10\\.5px\\] { font-size:10.5px }\n.bg-emerald-500\\/10 { background-color:rgba(16, 185, 129, 0.1) }\n.text-emerald-700 { color:#047857 }\n.bg-amber-500\\/12 { background-color:rgba(245, 158, 11, 0.12) }\n.text-amber-700 { color:#b45309 }\n.h-2\\.5 { height:10px }\n.w-2\\.5 { width:10px }\n.gap-1\\.5 { gap:6px }\n.text-\\[11px\\] { font-size:11px }\n.text-\\[var\\(--fg-muted\\)\\] { color:var(--fg-muted) }\n.pt-1\\.5 { padding-top:6px }\n.leading-relaxed { line-height:1.6 }\n.mt-1 { margin-top:4px }\n.pt-3 { padding-top:12px }\n.min-w-0 { min-width:0 }\n.bg-emerald-500 { background-color:#10b981 }\n.shrink-0 { flex-shrink:0 }\n.mt-2 { margin-top:8px }\n.h-\\[3px\\] { height:3px }\n.w-full { width:100% }\n.overflow-hidden { overflow:hidden }\n.rounded-full { border-radius:9999px }\n.bg-\\[var\\(--surface-muted\\)\\] { background-color:var(--surface-muted) }\n.h-full { height:100% }\n.bg-emerald-500\\/85 { background-color:rgba(16, 185, 129, 0.85) }"],
})
export class AgentConsensusComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly wrapRef: { current: any } = { current: null };
  readonly __apActive = signal(true);
  readonly __yieldToUser = () => this.__apActive.set(false);
  readonly __resumeAutoPlay = () => this.__apActive.set(true);
  readonly __setPlaying = (__n: any) => { if (typeof __n === 'function') this.__apActive.update((p) => Boolean(__n(p))); else this.__apActive.set(Boolean(__n)); };
  readonly active = this.__apActive;
  readonly yieldToUser = this.__yieldToUser;
  readonly resumeAutoPlay = this.__resumeAutoPlay;
  readonly revealedCount = signal(() =>
    prefersReducedMotion() ? VOTES.length : 0);
  readonly setRevealedCount = (__next: any) => { if (typeof __next === 'function') this.revealedCount.update(__next); else this.revealedCount.set(__next); };
  readonly runKey = signal(0);
  readonly setRunKey = (__next: any) => { if (typeof __next === 'function') this.runKey.update(__next); else this.runKey.set(__next); };
  readonly handleRevote = () => {
    this.setRevealedCount(0);
    this.setRunKey((k) => k + 1);
    this.resumeAutoPlay();
  };
  readonly revealed = computed(() => (VOTES.slice(0, this.revealedCount())));
  readonly approvals = computed(() => (this.revealed().filter((v) => v.verdict === 'approve').length));
  readonly done = computed(() => (this.revealedCount() === VOTES.length));
  readonly quorumPct = computed(() => (Math.round((this.approvals() / VOTES.length) * 100)));
  constructor() {
    effect((onCleanup) => {
      void ([this.active(), this.revealedCount(), this.runKey()]); const __cleanup = (() => {
    if (!this.active()) return;

    if (this.revealedCount() >= VOTES.length) {
      const holdTimer = window.setTimeout(() => {
        this.setRevealedCount(0);
      }, 3400);
      return () => window.clearTimeout(holdTimer);
    }

    const stepDelay = this.revealedCount() === 0 ? 2200 : 2400;
    const timer = window.setTimeout(() => {
      this.setRevealedCount((c) => Math.min(VOTES.length, c + 1));
    }, stepDelay);

    return () => window.clearTimeout(timer);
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
  __ngev_0($event: any) { return (this.yieldToUser)($event); }
  __ng_1() { return (cn('surface-frame flex flex-col p-5', this.className)); }
  __ngic_2() { return "h-3.5 w-3.5 text-[var(--fg-subtle)]"; }
  __ngbs_3() { return this.done() ? '2/3 quorum reached' : 'Deliberating…'; }
  __ngb_4() { return this.__btnCls("ghost", "xs", ""); }
  __ngev_5($event: any) { return ((e) => e.stopPropagation())($event); }
  __ngev_6($event: any) { return (this.handleRevote)($event); }
  __ngic_7() { return "h-3 w-3"; }
  __nglist_8() {
    return (VOTES || []).map((vote: any, idx: number) => {
          const isReady = idx < this.revealedCount();
          const isApprove = vote.verdict === 'approve';
          const timing = laggedStagger(idx, VOTES.length, { itemDuration: 0.42 });

          return { __br: 0, vote, idx, isReady, isApprove, timing };
        });
  }
  __ngev_9($event: any, __r_9: any, idx: any) { return (() => {
                this.yieldToUser();
                if (!__r_9.isReady) this.setRevealedCount(__r_9.idx + 1);
              })($event); }
  __ngst_10(__r_9: any, idx: any) { return __agStyle(null, { opacity: 1, y: 0 }); }
  __ng_11(__r_9: any, idx: any) { return (__r_9.vote.model); }
  __ng_12(__r_9: any, idx: any) { return (__r_9.isReady); }
  __ng_13(__r_9: any, idx: any) { return (cn(
                        'inline-flex items-center gap-1 rounded-[5px] px-1.5 py-[1px] text-[10.5px] font-medium',
                        __r_9.isApprove
                          ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                          : 'bg-amber-500/12 text-amber-700 dark:text-amber-300'
                      )); }
  __ngst_14(__r_9: any, idx: any) { return __agStyle(null, { opacity: 1, scale: 1 }); }
  __ng_15(__r_9: any, idx: any) { return (__r_9.isApprove); }
  __ngic_16(__r_9: any, idx: any) { return "h-2.5 w-2.5"; }
  __ng_17(__r_9: any, idx: any) { return (__r_9.isApprove ? 'Approve' : 'Caution'); }
  __ng_18(__r_9: any, idx: any) { return (__r_9.isReady); }
  __ngnum_19(__r_9: any, idx: any) { const v = __r_9.vote.confidence; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${"%"}`; }
  __ngfp_20(__r_9: any, idx: any) { return (__r_9.isReady) ? 'true' : 'false'; }
  __ng_21(__r_9: any, idx: any) { return (__r_9.vote.rationale); }
  __ng_22() { return (this.done()); }
  __ngst_23() { return __agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.32, ease: EASE_OUT_FAST } }); }
  __ng_24() { return (this.done()
                  ? 'Proceed with statement_timeout guard adopted'
                  : 'Collecting independent verdicts…'); }
  __ngnum_25() { const v = this.quorumPct(); return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${"% agree"}`; }
  __ngst_26() { return __agStyle(null, { scaleX: this.quorumPct() / 100 }); }
}
