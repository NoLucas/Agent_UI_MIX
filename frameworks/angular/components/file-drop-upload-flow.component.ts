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
  "Database": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "FileCode2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "FileJson2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "FileText": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Plus": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Trash2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Upload": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "X": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Database = "Database";
const FileCode2 = "FileCode2";
const FileJson2 = "FileJson2";
const FileText = "FileText";
const Plus = "Plus";
const Trash2 = "Trash2";
const Upload = "Upload";
const X = "X";
type UploadStatus = 'uploading' | 'indexed';
interface IngestedFile {
  id: string;
  name: string;
  sizeKb: number;
  estimatedTokens: number;
  progress: number;
  status: UploadStatus;
  kind: 'pdf' | 'sql' | 'json' | 'doc';
}
interface SamplePreset {
  name: string;
  sizeKb: number;
  estimatedTokens: number;
  kind: IngestedFile['kind'];
}
const SAMPLE_FILES: SamplePreset[] = [
  { name: 'spec.pdf', sizeKb: 428, estimatedTokens: 11_400, kind: 'pdf' },
  { name: 'schema.sql', sizeKb: 84, estimatedTokens: 4_850, kind: 'sql' },
  { name: 'traces.json', sizeKb: 612, estimatedTokens: 16_200, kind: 'json' },
];
const INITIAL_FILES: IngestedFile[] = [
  {
    id: 'seed-rubric',
    name: 'eval-rubric.md',
    sizeKb: 38,
    estimatedTokens: 2_640,
    progress: 100,
    status: 'indexed',
    kind: 'doc',
  },
];
function inferKind(filename: string): IngestedFile['kind'] {
  const lower = filename.toLowerCase();
  if (lower.endsWith('.pdf')) return 'pdf';
  if (lower.endsWith('.sql')) return 'sql';
  if (lower.endsWith('.json')) return 'json';
  return 'doc';
}
function formatSize(kb: number): string {
  if (kb >= 1024) return `${(kb / 1024).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(kb))} KB`;
}

@Component({
  selector: 'ag-sub-file-kind-glyph',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "@if (__ng_0()) { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"Database\")\"></span> } @else { @if (__ng_2()) { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_3())\" [innerHTML]=\"__lucideSvg(\"FileJson2\")\"></span> } @else { @if (__ng_4()) { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_5())\" [innerHTML]=\"__lucideSvg(\"FileText\")\"></span> } @else { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_6())\" [innerHTML]=\"__lucideSvg(\"FileCode2\")\"></span> } } }",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n"],
})
class FileKindGlyphSubComponent {
  @Input() inputClass = '';
  @Input() kind: any = undefined;
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly cls = computed(() => ('h-3.5 w-3.5 shrink-0 text-[var(--fg-muted)]'));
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
  __ng_0() { return (this.kind === 'sql'); }
  __ngic_1() { return this.cls(); }
  __ng_2() { return (this.kind === 'json'); }
  __ngic_3() { return this.cls(); }
  __ng_4() { return (this.kind === 'pdf'); }
  __ngic_5() { return this.cls(); }
  __ngic_6() { return this.cls(); }
}

@Component({
  selector: 'ag-file-drop-upload-flow',
  standalone: true,
  imports: [FileKindGlyphSubComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-3.5 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"Upload\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Context File Ingestion\n          </span><span class=\"font-mono-num rounded-[5px] bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[10.5px] text-[var(--fg-subtle)] shadow-[var(--shadow-hairline)]\"><span class=\"font-mono-num\">{{ __ngnum_2() }}</span>indexed\n          </span></div><div class=\"flex items-center gap-2.5\"><div class=\"text-right\"><span class=\"font-mono-num text-[12px] font-medium text-[var(--fg)]\"><span class=\"font-mono-num\">{{ __ngnum_3() }}</span></span></div>@if (__ng_4()) { <button type=\"button\" [attr.class]=\"__ngb_5()\" (click)=\"__ngev_6($event)\">Clear\n            </button> }</div></div><div role=\"button\" [attr.tabIndex]=\"__ng_7()\" aria-label=\"Drop files to index into context or press Enter to browse\" (click)=\"__ngev_8($event)\" (keydown)=\"__ngev_9($event)\" (dragenter)=\"__ngev_10($event)\" (dragover)=\"__ngev_11($event)\" (dragleave)=\"__ngev_12($event)\" (drop)=\"__ngev_13($event)\" [attr.class]=\"__ng_14()\"><input type=\"file\" multiple class=\"hidden\" (input)=\"__ngev_15($event)\" /><div [attr.class]=\"__ng_16()\" [attr.style]=\"__ngst_17()\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_18())\" [innerHTML]=\"__lucideSvg(\"Upload\")\"></span></div><p class=\"text-[12.5px] font-medium text-[var(--fg)]\">{{ __ng_19() }}</p><p class=\"mt-0.5 text-[11px] text-[var(--fg-subtle)]\">PDF, SQL, JSON, or Markdown · chunked and tokenized locally\n        </p></div><div class=\"mt-3 flex flex-wrap items-center gap-1.5\"><span class=\"mr-0.5 text-[11px] text-[var(--fg-subtle)]\">Add sample:</span>@for (sample of (__ng_20() || []); track $index; let __i_20 = $index) { <button type=\"button\" [attr.class]=\"__ngb_21(sample, __i_20)\" (click)=\"__ngev_22($event, sample, __i_20)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_23(sample, __i_20))\" [innerHTML]=\"__lucideSvg(\"Plus\")\"></span>{{ __ng_24(sample, __i_20) }}</button> }</div><div class=\"mt-3.5 overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]\">@if (__ng_25()) { <div class=\"divide-y divide-[var(--hairline)]\">@for (__r_27 of __nglist_26(); track $index; let __i_27 = $index) { <div class=\"flex flex-col px-3.5 py-2.5 transition-colors duration-150 hover:bg-[var(--surface-hover)]\" [attr.style]=\"__ngst_27(__r_27, __i_27)\"><div class=\"flex items-center justify-between gap-2.5\"><div class=\"flex min-w-0 items-center gap-2.5\"><ag-sub-file-kind-glyph [kind]=\"__ng_28(__r_27, __i_27)\"></ag-sub-file-kind-glyph><div class=\"min-w-0\"><div class=\"truncate text-[12.5px] font-medium text-[var(--fg)]\">{{ __ng_29(__r_27, __i_27) }}</div><div class=\"font-mono-num flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]\"><span>{{ __ng_30(__r_27, __i_27) }}</span><span>·</span><span>~<span class=\"font-mono-num\">{{ __ngnum_31(__r_27, __i_27) }}</span>tokens\n                              </span></div></div></div><div class=\"flex shrink-0 items-center gap-2\">@if (__ng_32(__r_27, __i_27)) { <span class=\"inline-flex items-center gap-1.5 rounded-[5px] bg-sky-500/[0.08] px-2 py-[2px] text-[11px] font-medium text-sky-600 dark:bg-sky-400/12 dark:text-sky-400\"><span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span><span class=\"font-mono-num\">{{ __ng_33(__r_27, __i_27) }}%</span></span> } @else { <span class=\"inline-flex items-center gap-1 rounded-[5px] bg-emerald-500/[0.09] px-2 py-[2px] text-[11px] font-medium text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400\"><span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span>Indexed\n                            </span> }<span><button type=\"button\" (click)=\"__ngev_34($event, __r_27, __i_27)\" [attr.aria-label]=\"__ng_35(__r_27, __i_27)\" class=\"inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[6px] text-[var(--fg-subtle)] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]\">@if (__ng_36(__r_27, __i_27)) { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_37(__r_27, __i_27))\" [innerHTML]=\"__lucideSvg(\"X\")\"></span> } @else { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_38(__r_27, __i_27))\" [innerHTML]=\"__lucideSvg(\"Trash2\")\"></span> }</button></span></div></div><div class=\"ag-fold-grid\" [attr.data-open]=\"__ngfp_39(__r_27, __i_27)\"><div class=\"ag-fold-inner\"><div class=\"mt-2 h-[3.5px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)]\"><div class=\"h-full rounded-full bg-sky-500/85\" [attr.style]=\"__ngst_40(__r_27, __i_27)\"></div></div></div></div></div> }</div> } @else { <div class=\"px-3 py-4 text-center text-[11.5px] text-[var(--fg-subtle)]\">No files attached yet. Drop a file or click a sample above.\n            </div> }</div><div class=\"ag-fold-grid\" [attr.data-open]=\"__ngfp_41()\"><div class=\"ag-fold-inner\"><div class=\"mt-2.5 flex items-center justify-between text-[11px] text-[var(--fg-subtle)]\"><span>Indexing {{ __ng_42() }}{{ __ng_43() }}into vector cache…\n          </span><span class=\"font-mono-num\">~24ms / chunk</span></div></div></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n"],
})
export class FileDropUploadFlowComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly dragDepthRef: { current: any } = { current: 0 };
  readonly inputRef: { current: any } = { current: null };
  readonly timersRef: { current: any } = { current: new Map() };
  readonly files = signal<IngestedFile[]>(INITIAL_FILES);
  readonly setFiles = (__next: any) => { if (typeof __next === 'function') this.files.update(__next); else this.files.set(__next); };
  readonly isDragging = signal(false);
  readonly setIsDragging = (__next: any) => { if (typeof __next === 'function') this.isDragging.update(__next); else this.isDragging.set(__next); };
  readonly enqueueFile = (
    name: string,
    sizeKb: number,
    estimatedTokens: number,
    kind: IngestedFile['kind']
  ) => {
    const id = `${name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const nextFile: IngestedFile = {
      id,
      name,
      sizeKb,
      estimatedTokens,
      progress: 4,
      status: 'uploading',
      kind,
    };

    this.setFiles((prev) => [nextFile, ...prev]);

    const stepTickMs = 90;
    const stepIncrement = Math.max(
      5,
      Math.min(14, Math.round(135 / Math.sqrt(Math.max(40, sizeKb))))
    );

    const timerId = window.setInterval(() => {
      this.setFiles((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const jitter = Math.random() * 4;
          const nextPct = Math.min(100, item.progress + stepIncrement + jitter);
          if (nextPct >= 100) {
            const activeTimer = this.timersRef.current.get(id);
            if (activeTimer !== undefined) {
              window.clearInterval(activeTimer);
              this.timersRef.current.delete(id);
            }
            return { ...item, progress: 100, status: 'indexed' };
          }
          return { ...item, progress: nextPct };
        })
      );
    }, stepTickMs);

    this.timersRef.current.set(id, timerId);
  };
  readonly handleAddSample = (preset: SamplePreset) => {
    const existingCount = this.files().filter(
      (f) =>
        f.name === preset.name ||
        f.name.startsWith(`${preset.name.replace(/\.[^.]+$/, '')}-`)
    ).length;

    let finalName = preset.name;
    if (existingCount > 0) {
      const dotIdx = preset.name.lastIndexOf('.');
      const base = dotIdx > 0 ? preset.name.slice(0, dotIdx) : preset.name;
      const ext = dotIdx > 0 ? preset.name.slice(dotIdx) : '';
      finalName = `${base}-${existingCount + 1}${ext}`;
    }

    this.enqueueFile(finalName, preset.sizeKb, preset.estimatedTokens, preset.kind);
  };
  readonly handleFileList = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    Array.from(fileList).forEach((raw) => {
      const kb = Math.max(4, Math.round(raw.size / 1024));
      const tokens = Math.max(320, Math.round(kb * 38));
      this.enqueueFile(raw.name, kb, tokens, inferKind(raw.name));
    });
  };
  readonly handleRemoveFile = (id: string) => {
    const activeTimer = this.timersRef.current.get(id);
    if (activeTimer !== undefined) {
      window.clearInterval(activeTimer);
      this.timersRef.current.delete(id);
    }
    this.setFiles((prev) => prev.filter((f) => f.id !== id));
  };
  readonly handleClearAll = () => {
    this.timersRef.current.forEach((id) => window.clearInterval(id));
    this.timersRef.current.clear();
    this.setFiles([]);
  };
  readonly indexedCount = computed(() => (this.files().filter((f) => f.status === 'indexed').length));
  readonly uploadingCount = computed(() => (this.files().length - this.indexedCount()));
  readonly totalIndexedTokens = computed(() => (this.files().reduce(
    (sum, f) =>
      sum +
      (f.status === 'indexed'
        ? f.estimatedTokens
        : Math.round((f.estimatedTokens * f.progress) / 100)),
    0
  )));
  constructor() {
    effect((onCleanup) => {
      void ([]); const __cleanup = (() => {
    const timers = this.timersRef.current;
    return () => {
      timers.forEach((id) => window.clearInterval(id));
      timers.clear();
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
  __ngic_1() { return "h-3.5 w-3.5 text-[var(--fg-muted)]"; }
  __ngnum_2() { const v = this.indexedCount(); return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${""}`; }
  __ngnum_3() { const v = this.totalIndexedTokens(); return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${" tok"}`; }
  __ng_4() { return (this.files().length > 0); }
  __ngb_5() { return this.__btnCls("ghost", "xs", "text-[var(--fg-subtle)]"); }
  __ngev_6($event: any) { return (this.handleClearAll)($event); }
  __ng_7() { return (0); }
  __ngev_8($event: any) { return (() => this.inputRef.current?.click())($event); }
  __ngev_9($event: any) { return ((e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            this.inputRef.current?.click();
          }
        })($event); }
  __ngev_10($event: any) { return ((e) => {
          e.preventDefault();
          this.dragDepthRef.current += 1;
          this.setIsDragging(true);
        })($event); }
  __ngev_11($event: any) { return ((e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = 'copy';
        })($event); }
  __ngev_12($event: any) { return ((e) => {
          e.preventDefault();
          this.dragDepthRef.current = Math.max(0, this.dragDepthRef.current - 1);
          if (this.dragDepthRef.current === 0) this.setIsDragging(false);
        })($event); }
  __ngev_13($event: any) { return ((e) => {
          e.preventDefault();
          this.dragDepthRef.current = 0;
          this.setIsDragging(false);
          this.handleFileList(e.dataTransfer.files);
        })($event); }
  __ng_14() { return (cn(
          'group relative flex cursor-pointer flex-col items-center justify-center rounded-[10px] border border-dashed px-4 py-5 text-center transition-[background-color,border-color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
          this.isDragging()
            ? 'border-sky-500/60 bg-sky-500/[0.05] shadow-[inset_0_0_0_1px_rgba(14,165,233,0.16)]'
            : 'border-[var(--hairline-strong)] bg-[var(--surface-subtle)] hover:border-zinc-400/50 hover:bg-[var(--surface-hover)] dark:hover:border-zinc-500/50'
        )); }
  __ngev_15($event: any) { return ((e) => {
            this.handleFileList(e.target.files);
            e.target.value = '';
          })($event); }
  __ng_16() { return (cn(
            'mb-2 flex h-7 w-7 items-center justify-center rounded-[8px] shadow-[var(--shadow-hairline)] transition-colors duration-150',
            this.isDragging()
              ? 'bg-sky-500/15 text-sky-600 dark:text-sky-400'
              : 'bg-[var(--surface)] text-[var(--fg-muted)] group-hover:text-[var(--fg)]'
          )); }
  __ngst_17() { return __agStyle(null, { y: this.isDragging() ? -2 : 0, scale: this.isDragging() ? 1.04 : 1 }); }
  __ngic_18() { return "h-3.5 w-3.5"; }
  __ng_19() { return (this.isDragging() ? 'Release to ingest into agent context' : 'Drop files here or click to browse'); }
  __ng_20() { return (SAMPLE_FILES); }
  __ngb_21(sample: any, __i_20: any) { return this.__btnCls("secondary", "xs", "font-mono-code text-[11px]"); }
  __ngev_22($event: any, sample: any, __i_20: any) { return (() => this.handleAddSample(sample))($event); }
  __ngic_23(sample: any, __i_20: any) { return "h-2.5 w-2.5 text-[var(--fg-subtle)]"; }
  __ng_24(sample: any, __i_20: any) { return (sample.name); }
  __ng_25() { return (this.files().length > 0); }
  __nglist_26() {
    return (this.files() || []).map((file: any, __idx: number) => {
                  const isUploading = file.status === 'uploading';
                  return { __br: 0, file, isUploading, __idx };
                });
  }
  __ngst_27(__r_27: any, __i_27: any) { return __agStyle(null, { opacity: 1, y: 0 }); }
  __ng_28(__r_27: any, __i_27: any) { return (__r_27.file.kind); }
  __ng_29(__r_27: any, __i_27: any) { return (__r_27.file.name); }
  __ng_30(__r_27: any, __i_27: any) { return (formatSize(__r_27.file.sizeKb)); }
  __ngnum_31(__r_27: any, __i_27: any) { const v = __r_27.file.estimatedTokens; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${""}`; }
  __ng_32(__r_27: any, __i_27: any) { return (__r_27.isUploading); }
  __ng_33(__r_27: any, __i_27: any) { return (Math.round(__r_27.file.progress)); }
  __ngev_34($event: any, __r_27: any, __i_27: any) { return (() => this.handleRemoveFile(__r_27.file.id))($event); }
  __ng_35(__r_27: any, __i_27: any) { return (__r_27.isUploading ? `Cancel ${__r_27.file.name}` : `Remove ${__r_27.file.name}`); }
  __ng_36(__r_27: any, __i_27: any) { return (__r_27.isUploading); }
  __ngic_37(__r_27: any, __i_27: any) { return "h-3 w-3"; }
  __ngic_38(__r_27: any, __i_27: any) { return "h-3 w-3"; }
  __ngfp_39(__r_27: any, __i_27: any) { return (__r_27.isUploading) ? 'true' : 'false'; }
  __ngst_40(__r_27: any, __i_27: any) { return __agStyle(null, { width: `${__r_27.file.progress}%` }); }
  __ngfp_41() { return (this.uploadingCount() > 0) ? 'true' : 'false'; }
  __ng_42() { return (this.uploadingCount()); }
  __ng_43() { return (this.uploadingCount() === 1 ? 'file' : 'files'); }
}
