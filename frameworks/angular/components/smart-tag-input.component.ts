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
  "Plus": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Tag": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "X": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Plus = "Plus";
const RotateCcw = "RotateCcw";
const Tag = "Tag";
const X = "X";
interface CapabilityTag {
  id: string;
  label: string;
  dot: string;
}
const SUGGESTION_POOL: CapabilityTag[] = [
  { id: 'web.search', label: 'web.search', dot: 'bg-sky-500' },
  { id: 'code.exec', label: 'code.exec', dot: 'bg-violet-500' },
  { id: 'fs.read', label: 'fs.read', dot: 'bg-emerald-500' },
  { id: 'git.commit', label: 'git.commit', dot: 'bg-zinc-500' },
  { id: 'sql.readonly', label: 'sql.readonly', dot: 'bg-cyan-500' },
  { id: 'browser.dom', label: 'browser.dom', dot: 'bg-indigo-500' },
  { id: 'slack.notify', label: 'slack.notify', dot: 'bg-fuchsia-500' },
  { id: 'memory.write', label: 'memory.write', dot: 'bg-amber-500' },
  { id: 'http.fetch', label: 'http.fetch', dot: 'bg-sky-500' },
  { id: 'pdf.parse', label: 'pdf.parse', dot: 'bg-teal-500' },
];
const INITIAL_IDS = ['web.search', 'code.exec', 'fs.read'];
const MAX_TAGS = 8;
function sanitizeTagLabel(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '.')
    .replace(/[^a-z0-9._-]/g, '')
    .slice(0, 24);
}

@Component({
  selector: 'ag-smart-tag-input',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-3 flex items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"Tag\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Capability Scopes\n            </span></div><div class=\"flex items-center gap-2\"><span class=\"font-mono-num text-[11px] text-[var(--fg-subtle)]\"><span class=\"font-mono-num\">{{ __ngnum_2() }}</span>/ {{ __ng_3() }}</span>@if (__ng_4()) { <button type=\"button\" [attr.class]=\"__ngb_5()\" (click)=\"__ngev_6($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_7())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>Reset\n              </button> }</div></div><div (click)=\"__ngev_8($event)\" [attr.class]=\"__ng_9()\">@for (__r_11 of __nglist_10(); track $index; let __i_11 = $index) { <span [attr.class]=\"__ng_11(__r_11, __i_11)\" [attr.style]=\"__ngst_12(__r_11, __i_11)\"><span [attr.class]=\"__ng_13(__r_11, __i_11)\"></span><span>{{ __ng_14(__r_11, __i_11) }}</span><button type=\"button\" (click)=\"__ngev_15($event, __r_11, __i_11)\" [attr.aria-label]=\"__ng_16(__r_11, __i_11)\" [attr.class]=\"__ng_17(__r_11, __i_11)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_18(__r_11, __i_11))\" [innerHTML]=\"__lucideSvg(\"X\")\"></span></button></span> }<input type=\"text\" [value]=\"__ng_19()\" [disabled]=\"__ng_20()\" (input)=\"__ngev_21($event)\" (keydown)=\"__ngev_22($event)\" (blur)=\"__ngev_23($event)\" [attr.placeholder]=\"__ng_24()\" aria-label=\"Add capability tag\" class=\"font-mono-code h-[25px] min-w-[96px] flex-1 bg-transparent px-1 text-[11.5px] text-[var(--fg)] placeholder:text-[var(--fg-subtle)] outline-none disabled:cursor-not-allowed disabled:opacity-50\" /></div><div class=\"mt-3\"><div class=\"mb-1.5 flex items-center justify-between text-[10.5px] text-[var(--fg-subtle)]\"><span class=\"inline-block transition-opacity duration-150\">{{ __ngbs_25() }}</span>@if (__ng_26()) { <span class=\"font-mono-code text-[var(--fg-muted)]\">Press Enter to create &amp;quot;{{ __ng_27() }}&amp;quot;\n              </span> }</div><div class=\"flex min-h-[26px] flex-wrap items-center gap-1.5\">@for (item of (__ng_28() || []); track $index; let __i_28 = $index) { <button type=\"button\" [attr.disabled]=\"__ng_29(item, __i_28)\" (click)=\"__ngev_30($event, item, __i_28)\" class=\"font-mono-code inline-flex h-[24px] cursor-pointer items-center gap-1 rounded-full bg-[var(--surface-muted)] px-2 text-[11px] text-[var(--fg-muted)] transition-[background-color,color,transform] duration-150 outline-none hover:bg-[var(--surface-hover)] hover:text-[var(--fg)] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-sky-500/35\" [attr.style]=\"__ngst_31(item, __i_28)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_32(item, __i_28))\" [innerHTML]=\"__lucideSvg(\"Plus\")\"></span><span>{{ __ng_33(item, __i_28) }}</span></button> }@if (__ng_34()) { <span class=\"text-[11px] text-[var(--fg-subtle)]\">All preset capabilities assigned\n              </span> }</div></div><div class=\"mt-3 flex min-h-[18px] items-center justify-between border-t border-[var(--hairline)] pt-2.5 text-[11px] text-[var(--fg-subtle)]\">@if (__ng_35()) { <span class=\"font-medium text-rose-600 dark:text-rose-400\" [attr.style]=\"__ngst_36()\">Press <span>⌫</span>again to remove{{ __ng_37() }}<span class=\"font-mono-code\">{{ __ng_38() }}</span></span> } @else { <span class=\"flex items-center gap-1.5\" [attr.style]=\"__ngst_39()\"><span>Enter</span><span>add</span><span class=\"opacity-45\">·</span><span>⌫</span><span>highlight then delete</span></span> }</div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.bg-sky-500 { background-color:#0ea5e9 }\n.bg-violet-500 { background-color:#8b5cf6 }\n.bg-emerald-500 { background-color:#10b981 }\n.bg-zinc-500 { background-color:#71717a }\n.bg-cyan-500 { background-color:#06b6d4 }\n.bg-indigo-500 { background-color:#6366f1 }\n.bg-fuchsia-500 { background-color:#d946ef }\n.bg-amber-500 { background-color:#f59e0b }\n.bg-teal-500 { background-color:#14b8a6 }"],
})
export class SmartTagInputComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly uid = 'ag-' + Math.random().toString(36).slice(2, 8);
  readonly inputRef: { current: any } = { current: null };
  readonly tags = signal<CapabilityTag[]>(() =>
    SUGGESTION_POOL.filter((item) => INITIAL_IDS.includes(item.id)));
  readonly setTags = (__next: any) => { if (typeof __next === 'function') this.tags.update(__next); else this.tags.set(__next); };
  readonly query = signal('');
  readonly setQuery = (__next: any) => { if (typeof __next === 'function') this.query.update(__next); else this.query.set(__next); };
  readonly armedTagId = signal<string | null>(null);
  readonly setArmedTagId = (__next: any) => { if (typeof __next === 'function') this.armedTagId.update(__next); else this.armedTagId.set(__next); };
  readonly selectedIds = computed(() => ((new Set(this.tags().map((t) => t.id)))));
  readonly suggestions = computed(() => ((() => {
    const q = this.query().trim().toLowerCase();
    return SUGGESTION_POOL.filter(
      (item) => !this.selectedIds().has(item.id) && (q === '' || item.label.includes(q))
    ).slice(0, 6);
  })()));
  readonly atLimit = computed(() => (this.tags().length >= MAX_TAGS));
  readonly addTag = (candidate: CapabilityTag | string) => {
    if (this.tags().length >= MAX_TAGS) return;

    const item: CapabilityTag | null =
      typeof candidate === 'string'
        ? (() => {
            const clean = sanitizeTagLabel(candidate);
            if (!clean) return null;
            const existing = SUGGESTION_POOL.find((s) => s.id === clean);
            return existing ?? { id: clean, label: clean, dot: 'bg-zinc-400' };
          })()
        : candidate;

    if (!item || this.selectedIds().has(item.id)) return;

    this.setTags((prev) => [...prev, item]);
    this.setQuery('');
    this.setArmedTagId(null);
    this.inputRef.current?.focus();
  };
  readonly removeTag = (id: string) => {
    this.setTags((prev) => prev.filter((t) => t.id !== id));
    this.setArmedTagId(null);
  };
  readonly handleReset = () => {
    this.setTags(SUGGESTION_POOL.filter((item) => INITIAL_IDS.includes(item.id)));
    this.setQuery('');
    this.setArmedTagId(null);
  };
  readonly handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (this.armedTagId() !== null) this.setArmedTagId(null);

    if (val.endsWith(',')) {
      const piece = val.slice(0, -1);
      this.addTag(piece);
      return;
    }

    this.setQuery(val);
  };
  readonly handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && this.query() === '') {
      if (this.tags().length === 0) return;
      const lastTag = this.tags()[this.tags().length - 1];
      if (this.armedTagId() === lastTag.id) {
        e.preventDefault();
        this.removeTag(lastTag.id);
      } else {
        e.preventDefault();
        this.setArmedTagId(lastTag.id);
      }
      return;
    }

    if (e.key === 'Escape') {
      if (this.armedTagId() !== null) {
        this.setArmedTagId(null);
      } else if (this.query() !== '') {
        this.setQuery('');
      }
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      if (this.query().trim() === '') return;
      const exactOrFirst = this.suggestions()[0];
      if (exactOrFirst && exactOrFirst.label.startsWith(this.query().trim().toLowerCase())) {
        this.addTag(exactOrFirst);
      } else {
        this.addTag(this.query());
      }
    }
  };
  readonly isDefault = computed(() => (this.tags().length === INITIAL_IDS.length &&
    this.tags().every((t, idx) => t.id === INITIAL_IDS[idx])));
  readonly armedTag = computed(() => (this.armedTagId() ? this.tags().find((t) => t.id === this.armedTagId()) : null));
  constructor() {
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
  __ngic_1() { return "h-3.5 w-3.5 text-[var(--fg-muted)]"; }
  __ngnum_2() { const v = this.tags().length; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${""}`; }
  __ng_3() { return (MAX_TAGS); }
  __ng_4() { return (!this.isDefault()); }
  __ngb_5() { return this.__btnCls("ghost", "xs", ""); }
  __ngev_6($event: any) { return (this.handleReset)($event); }
  __ngic_7() { return "h-2.5 w-2.5"; }
  __ngev_8($event: any) { return (() => this.inputRef.current?.focus())($event); }
  __ng_9() { return (cn(
            'surface-inset flex min-h-[76px] cursor-text flex-wrap content-start items-center gap-1.5 p-2.5 ring-[0.5px] ring-[var(--hairline)] transition-shadow duration-150',
            'focus-within:ring-[var(--hairline-strong)] focus-within:shadow-[0_0_0_3px_rgba(14,165,233,0.12)]'
          )); }
  __nglist_10() {
    return (this.tags() || []).map((tag: any, __idx: number) => {
              const isArmed = this.armedTagId() === tag.id;
              return { __br: 0, tag, isArmed, __idx };
            });
  }
  __ng_11(__r_11: any, __i_11: any) { return (cn(
                    'font-mono-code inline-flex h-[25px] items-center gap-1.5 rounded-[6px] pr-1 pl-2 text-[11.5px] font-medium transition-colors duration-150 select-none',
                    __r_11.isArmed
                      ? 'bg-rose-500/[0.1] text-rose-700 ring-[0.75px] ring-rose-500/40 dark:bg-rose-500/18 dark:text-rose-300'
                      : 'bg-[var(--surface)] text-[var(--fg)] ring-[0.5px] ring-[var(--hairline-strong)]'
                  )); }
  __ngst_12(__r_11: any, __i_11: any) { return __agStyle(null, { opacity: 1, scale: 1 }); }
  __ng_13(__r_11: any, __i_11: any) { return (cn(
                      'h-1.5 w-1.5 shrink-0 rounded-full transition-colors duration-150',
                      __r_11.isArmed ? 'bg-rose-500' : __r_11.tag.dot
                    )); }
  __ng_14(__r_11: any, __i_11: any) { return (__r_11.tag.label); }
  __ngev_15($event: any, __r_11: any, __i_11: any) { return ((e) => {
                      e.stopPropagation();
                      this.removeTag(__r_11.tag.id);
                    })($event); }
  __ng_16(__r_11: any, __i_11: any) { return (`Remove ${__r_11.tag.label}`); }
  __ng_17(__r_11: any, __i_11: any) { return (cn(
                      'inline-flex h-4 w-4 cursor-pointer items-center justify-center rounded-[4px] transition-colors duration-100 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                      __r_11.isArmed
                        ? 'text-rose-600 hover:bg-rose-500/15 dark:text-rose-300'
                        : 'text-[var(--fg-subtle)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
                    )); }
  __ngic_18(__r_11: any, __i_11: any) { return "h-2.5 w-2.5"; }
  __ng_19() { return (this.query()); }
  __ng_20() { return (this.atLimit()); }
  __ngev_21($event: any) { return (this.handleInputChange)($event); }
  __ngev_22($event: any) { return (this.handleKeyDown)($event); }
  __ngev_23($event: any) { return (() => this.setArmedTagId(null))($event); }
  __ng_24() { return (this.atLimit()
                ? 'Scope limit reached'
                : this.tags().length === 0
                  ? 'Add capability scope…'
                  : 'Type or pick…'); }
  __ngbs_25() { return this.query().trim() ? 'Matching scopes' : 'Suggested capabilities'; }
  __ng_26() { return (this.query().trim() !== '' && this.suggestions().length === 0 && !this.atLimit()); }
  __ng_27() { return (sanitizeTagLabel(this.query())); }
  __ng_28() { return (this.suggestions()); }
  __ng_29(item: any, __i_28: any) { return (this.atLimit()); }
  __ngev_30($event: any, item: any, __i_28: any) { return (() => this.addTag(item))($event); }
  __ngst_31(item: any, __i_28: any) { return __agStyle(null, { opacity: 1, scale: 1 }); }
  __ngic_32(item: any, __i_28: any) { return "h-2.5 w-2.5 text-[var(--fg-subtle)]"; }
  __ng_33(item: any, __i_28: any) { return (item.label); }
  __ng_34() { return (this.suggestions().length === 0 && this.query().trim() === ''); }
  __ng_35() { return (this.armedTag()); }
  __ngst_36() { return __agStyle(null, {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.14, ease: EASE_OUT_FAST },
                }); }
  __ng_37() { return (' '); }
  __ng_38() { return (this.armedTag().label); }
  __ngst_39() { return __agStyle(null, { opacity: 1, transition: { duration: 0.14 } }); }
}
