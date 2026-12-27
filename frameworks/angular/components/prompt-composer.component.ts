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
  "Paperclip": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ArrowUp": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "X": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Cpu": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "AtSign": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Slash": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "FileText": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Paperclip = "Paperclip";
const ArrowUp = "ArrowUp";
const X = "X";
const Cpu = "Cpu";
const AtSign = "AtSign";
const Slash = "Slash";
const FileText = "FileText";
const MODELS = ['Opus 5.5', 'Sonnet 5.5', 'GPT-6 Sui', 'Gemini 3.8 Pro'];
const MENTIONS = [
  { token: '@researcher', desc: 'Competitor & web research' },
  { token: '@coder', desc: 'Write & test code changes' },
  { token: '@reviewer', desc: 'Audit diffs & security' },
];

@Component({
  selector: 'ag-prompt-composer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-3.5 flex items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"Cpu\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Prompt Composer\n            </span></div><span class=\"text-[11px] text-[var(--fg-subtle)]\">Type &#64; or click chips</span></div><div class=\"ag-fold-grid\" [attr.data-open]=\"__ngfp_2()\"><div class=\"ag-fold-inner\"><div class=\"pb-2.5\"><div class=\"surface-inset flex items-center justify-between gap-2 rounded-[8px] px-3 py-2 text-[12px]\"><span class=\"truncate text-[var(--fg-muted)]\">Sent to <strong class=\"font-medium text-[var(--fg)]\">{{ __ng_3() }}</strong>: {{ __ng_4() }}</span><button type=\"button\" (click)=\"__ngev_5($event)\" class=\"cursor-pointer rounded-[5px] p-0.5 text-[var(--fg-subtle)] transition-colors duration-150 hover:text-[var(--fg)]\" aria-label=\"Clear\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_6())\" [innerHTML]=\"__lucideSvg(\"X\")\"></span></button></div></div></div></div><div class=\"surface-inset relative rounded-[10px] p-3 transition-[background-color,box-shadow] duration-150 focus-within:bg-[var(--surface)] focus-within:shadow-[0_0_0_1px_var(--aui-focus)]\">@if (__ng_7()) { <div class=\"absolute bottom-[calc(100%+8px)] left-0 z-20 w-[260px] rounded-[10px] bg-[var(--surface)] p-1.5\" [attr.style]=\"__ngst_8()\">@for (m of (__ng_9() || []); track $index; let __i_9 = $index) { <button type=\"button\" (click)=\"__ngev_10($event, m, __i_9)\" class=\"flex w-full cursor-pointer items-center justify-between gap-2 rounded-[6px] px-2.5 py-1.5 text-left text-[12px] transition-colors duration-150 hover:bg-[var(--surface-hover)]\"><span class=\"font-mono-code font-medium text-sky-600 dark:text-sky-400\">{{ __ng_11(m, __i_9) }}</span><span class=\"truncate text-[11px] text-[var(--fg-subtle)]\">{{ __ng_12(m, __i_9) }}</span></button> }</div> }@if (__ng_13()) { <div class=\"mb-2 flex flex-wrap gap-1.5\">@for (file of (__ng_14() || []); track $index; let __i_14 = $index) { <span class=\"inline-flex items-center gap-1 rounded-[5px] bg-[var(--surface-muted)] px-2 py-0.5 text-[11px] text-[var(--fg-muted)]\" [attr.style]=\"__ngst_15(file, __i_14)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_16(file, __i_14))\" [innerHTML]=\"__lucideSvg(\"FileText\")\"></span><span class=\"font-mono-code\">{{ __ng_17(file, __i_14) }}</span><button type=\"button\" (click)=\"__ngev_18($event, file, __i_14)\" class=\"cursor-pointer rounded-[4px] p-0.5 text-[var(--fg-subtle)] transition-colors duration-150 hover:text-[var(--fg)]\" [attr.aria-label]=\"__ng_19(file, __i_14)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_20(file, __i_14))\" [innerHTML]=\"__lucideSvg(\"X\")\"></span></button></span> }</div> }<textarea [attr.rows]=\"__ng_21()\" [value]=\"__ng_22()\" (input)=\"__ngev_23($event)\" (keydown)=\"__ngev_24($event)\" placeholder=\"Ask an agent, @mention a specialist, or /run a workflow...\" class=\"w-full resize-none bg-transparent text-[13px] leading-relaxed text-[var(--fg)] placeholder:text-[var(--fg-subtle)] outline-none\"></textarea><div class=\"mt-2 flex items-center justify-between gap-2 border-t border-[var(--hairline)] pt-2\"><div class=\"flex items-center gap-1\"><button type=\"button\" (click)=\"__ngev_25($event)\" class=\"inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] text-[var(--fg-subtle)] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]\" aria-label=\"Mention agent\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_26())\" [innerHTML]=\"__lucideSvg(\"AtSign\")\"></span></button><button type=\"button\" (click)=\"__ngev_27($event)\" class=\"inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] text-[var(--fg-subtle)] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]\" aria-label=\"Attach file\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_28())\" [innerHTML]=\"__lucideSvg(\"Paperclip\")\"></span></button><button type=\"button\" (click)=\"__ngev_29($event)\" class=\"inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] text-[var(--fg-subtle)] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]\" aria-label=\"Insert slash command\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_30())\" [innerHTML]=\"__lucideSvg(\"Slash\")\"></span></button></div><div class=\"flex items-center gap-2\"><button type=\"button\" (click)=\"__ngev_31($event)\" class=\"cursor-pointer rounded-[7px] border border-[var(--hairline)] bg-[var(--surface)] px-2 py-1 text-[11px] font-medium text-[var(--fg-muted)] transition-colors duration-150 hover:text-[var(--fg)]\">{{ __ng_32() }}</button><button type=\"button\" (click)=\"__ngev_33($event)\" [attr.disabled]=\"__ng_34()\" aria-label=\"Send prompt\" class=\"flex h-7 w-7 cursor-pointer items-center justify-center rounded-[8px] bg-zinc-900 text-white transition-[opacity,transform,background-color] duration-150 hover:bg-zinc-800 active:scale-[0.96] disabled:opacity-35 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white\">@if (__ng_35()) { <span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span> } @else { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_36())\" [innerHTML]=\"__lucideSvg(\"ArrowUp\")\"></span> }</button></div></div></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n"],
})
export class PromptComposerComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly sendTimerRef: { current: any } = { current: null };
  readonly value = signal('');
  readonly setValue = (__next: any) => { if (typeof __next === 'function') this.value.update(__next); else this.value.set(__next); };
  readonly modelIdx = signal(0);
  readonly setModelIdx = (__next: any) => { if (typeof __next === 'function') this.modelIdx.update(__next); else this.modelIdx.set(__next); };
  readonly attachments = signal<string[]>(['pricing-spec.md', 'stripe-plans.json']);
  readonly setAttachments = (__next: any) => { if (typeof __next === 'function') this.attachments.update(__next); else this.attachments.set(__next); };
  readonly showMentions = signal(false);
  readonly setShowMentions = (__next: any) => { if (typeof __next === 'function') this.showMentions.update(__next); else this.showMentions.set(__next); };
  readonly sending = signal(false);
  readonly setSending = (__next: any) => { if (typeof __next === 'function') this.sending.update(__next); else this.sending.set(__next); };
  readonly lastSent = signal<string | null>(null);
  readonly setLastSent = (__next: any) => { if (typeof __next === 'function') this.lastSent.update(__next); else this.lastSent.set(__next); };
  readonly handleChange = (next: string) => {
    this.setValue(next);
    this.setShowMentions(next.endsWith('@') || next.endsWith('/'));
  };
  readonly insertToken = (token: string) => {
    this.setValue((prev) => {
      const cleaned = prev.replace(/[@/]$/, '');
      return `${cleaned}${token} `;
    });
    this.setShowMentions(false);
  };
  readonly handleSend = () => {
    const trimmed = this.value().trim();
    if (!trimmed || this.sending()) return;
    this.setSending(true);
    this.setShowMentions(false);
    if (this.sendTimerRef.current !== null) window.clearTimeout(this.sendTimerRef.current);
    this.sendTimerRef.current = window.setTimeout(() => {
      this.setLastSent(trimmed);
      this.setValue('');
      this.setSending(false);
      this.sendTimerRef.current = null;
    }, 850);
  };
  constructor() {
    effect((onCleanup) => {
      void ([]); const __cleanup = (() => {
    return () => {
      if (this.sendTimerRef.current !== null) {
        window.clearTimeout(this.sendTimerRef.current);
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
  __ngic_1() { return "h-3.5 w-3.5 text-[var(--fg-subtle)]"; }
  __ngfp_2() { return (Boolean(this.lastSent())) ? 'true' : 'false'; }
  __ng_3() { return (MODELS[this.modelIdx()]); }
  __ng_4() { return (this.lastSent()); }
  __ngev_5($event: any) { return (() => this.setLastSent(null))($event); }
  __ngic_6() { return "h-3 w-3"; }
  __ng_7() { return (this.showMentions()); }
  __ngst_8() { return __agStyle({ boxShadow: 'var(--shadow-floating)' }, {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  transition: { duration: 0.14, ease: EASE_OUT_FAST },
                }); }
  __ng_9() { return (MENTIONS); }
  __ngev_10($event: any, m: any, __i_9: any) { return (() => this.insertToken(m.token))($event); }
  __ng_11(m: any, __i_9: any) { return (m.token); }
  __ng_12(m: any, __i_9: any) { return (m.desc); }
  __ng_13() { return (this.attachments().length > 0); }
  __ng_14() { return (this.attachments()); }
  __ngst_15(file: any, __i_14: any) { return __agStyle(null, { opacity: 1, scale: 1 }); }
  __ngic_16(file: any, __i_14: any) { return "h-3 w-3 text-[var(--fg-subtle)]"; }
  __ng_17(file: any, __i_14: any) { return (file); }
  __ngev_18($event: any, file: any, __i_14: any) { return (() => this.setAttachments((a) => a.filter((x) => x !== file)))($event); }
  __ng_19(file: any, __i_14: any) { return (`Remove ${file}`); }
  __ngic_20(file: any, __i_14: any) { return "h-2.5 w-2.5"; }
  __ng_21() { return (2); }
  __ng_22() { return (this.value()); }
  __ngev_23($event: any) { return ((e) => this.handleChange(e.target.value))($event); }
  __ngev_24($event: any) { return ((e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.handleSend();
              }
            })($event); }
  __ngev_25($event: any) { return (() => this.setShowMentions((s) => !s))($event); }
  __ngic_26() { return "h-3.5 w-3.5"; }
  __ngev_27($event: any) { return (() => {
                  const name = `context-${this.attachments().length + 1}.ts`;
                  this.setAttachments((a) => [...a, name]);
                })($event); }
  __ngic_28() { return "h-3.5 w-3.5"; }
  __ngev_29($event: any) { return (() => this.insertToken('/audit'))($event); }
  __ngic_30() { return "h-3.5 w-3.5"; }
  __ngev_31($event: any) { return (() => this.setModelIdx((i) => (i + 1) % MODELS.length))($event); }
  __ng_32() { return (MODELS[this.modelIdx()]); }
  __ngev_33($event: any) { return (this.handleSend)($event); }
  __ng_34() { return (!this.value().trim() || this.sending()); }
  __ng_35() { return (this.sending()); }
  __ngic_36() { return "h-3.5 w-3.5"; }
}
