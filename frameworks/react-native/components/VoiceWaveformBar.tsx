import React, { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import Svg, {
  Circle,
  ClipPath,
  Defs,
  Ellipse,
  ForeignObject,
  G,
  Line,
  LinearGradient,
  Mask,
  Path,
  Pattern,
  Polygon,
  Polyline,
  RadialGradient,
  Rect,
  Stop,
  Text as SvgText,
  TSpan,
} from 'react-native-svg';
import { animateLayout, tokens } from '../foundation/tokens';
import {
  CheckCircle,
  HairlineDivider,
  OpticalSpinner,
  StudioButton,
  SurfaceFrame,
  SurfaceInset,
} from '../foundation/SurfaceFrame';

/* --------------------------------------------------------------------------
 * React Native Layout, Pointer & Tailwind AST Runtime Bridge
 * ------------------------------------------------------------------------ */

const __rnTokens = tokens;

interface __RnBoundingRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
  x: number;
  y: number;
}

interface __RnElement {
  getBoundingClientRect: () => __RnBoundingRect;
  focus?: () => void;
  blur?: () => void;
  click?: () => void;
  select?: () => void;
  setSelectionRange?: (start: number, end: number) => void;
  contains?: (other: any) => boolean;
  closest: (selector?: string) => any;
  scrollTo: (optsOrX?: any, y?: number) => void;
  scrollBy: (optsOrX?: any, y?: number) => void;
  scrollIntoView: (opts?: any) => void;
  setPointerCapture: (pointerId?: number) => void;
  releasePointerCapture: (pointerId?: number) => void;
  hasPointerCapture: (pointerId?: number) => boolean;
  setAttribute: (k: string, v: string) => void;
  removeAttribute: (k: string) => void;
  getAttribute?: (k: string) => string | null;
  style: Record<string, any>;
  dataset: Record<string, string>;
  clientWidth: number;
  clientHeight: number;
  offsetWidth: number;
  offsetHeight: number;
  scrollWidth: number;
  scrollHeight: number;
  scrollLeft: number;
  scrollTop: number;
  [key: string]: any;
}

interface __RnPointerEvent {
  clientX: number;
  clientY: number;
  pageX?: number;
  pageY?: number;
  button?: number;
  buttons?: number;
  pointerId?: number;
  altKey?: boolean;
  ctrlKey?: boolean;
  metaKey?: boolean;
  shiftKey?: boolean;
  currentTarget: __RnElement;
  target: __RnElement;
  preventDefault: () => void;
  stopPropagation: () => void;
}

interface __RnKeyEvent {
  key: string;
  code?: string;
  altKey?: boolean;
  ctrlKey?: boolean;
  metaKey?: boolean;
  shiftKey?: boolean;
  preventDefault: () => void;
  stopPropagation: () => void;
}

interface __RnChangeEvent {
  target: { value: string; valueAsNumber?: number; checked?: boolean; files?: any[] };
  currentTarget: { value: string; valueAsNumber?: number; checked?: boolean };
  preventDefault: () => void;
}

interface __RnFormEvent {
  preventDefault: () => void;
  stopPropagation: () => void;
}

interface __RnLucideProps {
  size?: number | string;
  color?: string;
  strokeWidth?: number | string;
  className?: string;
  style?: any;
  __inheritCls?: string | Array<string | undefined | false | null>;
}

const __DUMMY_RN_ELEMENT: __RnElement = {
  getBoundingClientRect: () => ({
    left: 0,
    top: 0,
    right: 320,
    bottom: 186,
    width: 320,
    height: 186,
    x: 0,
    y: 0,
  }),
  focus: () => {},
  blur: () => {},
  click: () => {},
  select: () => {},
  setSelectionRange: () => {},
  contains: () => true,
  closest: () => null,
  scrollTo: () => {},
  scrollBy: () => {},
  scrollIntoView: () => {},
  setPointerCapture: () => {},
  releasePointerCapture: () => {},
  hasPointerCapture: () => false,
  setAttribute: () => {},
  removeAttribute: () => {},
  getAttribute: () => null,
  style: {},
  dataset: {},
  clientWidth: 320,
  clientHeight: 186,
  offsetWidth: 320,
  offsetHeight: 186,
  scrollWidth: 320,
  scrollHeight: 186,
  scrollLeft: 0,
  scrollTop: 0,
};

function __synthRnEvent(e?: any, hostNode?: any): __RnPointerEvent {
  const ne = e?.nativeEvent;
  const el: __RnElement = hostNode || __DUMMY_RN_ELEMENT;
  const cx =
    typeof ne?.locationX === 'number'
      ? ne.locationX
      : typeof ne?.pageX === 'number'
        ? ne.pageX
        : 0;
  const cy =
    typeof ne?.locationY === 'number'
      ? ne.locationY
      : typeof ne?.pageY === 'number'
        ? ne.pageY
        : 0;
  const px = typeof ne?.pageX === 'number' ? ne.pageX : cx;
  const py = typeof ne?.pageY === 'number' ? ne.pageY : cy;
  return {
    clientX: cx,
    clientY: cy,
    pageX: px,
    pageY: py,
    button: 0,
    buttons: 1,
    pointerId: ne?.identifier ?? 1,
    altKey: false,
    ctrlKey: false,
    metaKey: false,
    shiftKey: false,
    currentTarget: el,
    target: el,
    preventDefault: () => {},
    stopPropagation: () => {},
  };
}

function __callRnHandler(fn: ((e: any) => any) | undefined | null, evt?: any) {
  if (typeof fn === 'function') fn(evt);
}

function __createRnRef(init?: any) {
  const ref: any = {
    __w: 320,
    __h: 186,
    __observers: [] as Array<() => void>,
  };
  const node: __RnElement = {
    getBoundingClientRect: () => ({
      left: 0,
      top: 0,
      right: ref.__w || 320,
      bottom: ref.__h || 186,
      width: ref.__w || 320,
      height: ref.__h || 186,
      x: 0,
      y: 0,
    }),
    focus: () => ref.__host?.focus?.(),
    blur: () => ref.__host?.blur?.(),
    click: () => {},
    select: () => {},
    setSelectionRange: () => {},
    contains: () => true,
    closest: () => null,
    scrollTo: (optsOrX?: any, y?: number) => {
      if (typeof optsOrX === 'number') {
        node.scrollLeft = optsOrX;
        node.scrollTop = Number(y || 0);
        ref.__host?.scrollTo?.({ x: node.scrollLeft, y: node.scrollTop, animated: true });
      } else {
        if (typeof optsOrX?.left === 'number') node.scrollLeft = optsOrX.left;
        if (typeof optsOrX?.top === 'number') node.scrollTop = optsOrX.top;
        ref.__host?.scrollTo?.(optsOrX);
      }
    },
    scrollBy: (optsOrX?: any, y?: number) => {
      const dx = typeof optsOrX === 'number' ? optsOrX : Number(optsOrX?.left || 0);
      const dy = typeof optsOrX === 'number' ? Number(y || 0) : Number(optsOrX?.top || 0);
      node.scrollLeft = Math.max(0, (node.scrollLeft || 0) + dx);
      node.scrollTop = Math.max(0, (node.scrollTop || 0) + dy);
      ref.__host?.scrollTo?.({ x: node.scrollLeft, y: node.scrollTop, animated: true });
    },
    scrollIntoView: () => {},
    setPointerCapture: () => {},
    releasePointerCapture: () => {},
    hasPointerCapture: () => false,
    setAttribute: (k: string, v: string) => {
      const n = Number(v);
      ref.__host?.setNativeProps?.({ [k]: Number.isNaN(n) ? v : n });
    },
    removeAttribute: () => {},
    getAttribute: () => null,
    style: {},
    dataset: {},
    clientWidth: 320,
    clientHeight: 186,
    offsetWidth: 320,
    offsetHeight: 186,
    scrollWidth: 320,
    scrollHeight: 186,
    scrollLeft: 0,
    scrollTop: 0,
  };
  ref.current = init !== undefined && init !== null ? init : node;
  ref.__bindHost = (host: any) => {
    ref.__host = host;
    ref.current = node;
  };
  ref.__onLayout = (e: any) => {
    const l = e?.nativeEvent?.layout;
    if (l) {
      ref.__w = l.width;
      ref.__h = l.height;
      node.clientWidth = l.width;
      node.clientHeight = l.height;
      node.offsetWidth = l.width;
      node.offsetHeight = l.height;
      node.scrollWidth = l.width;
      node.scrollHeight = l.height;
    }
    if (Array.isArray(ref.__observers)) {
      for (const cb of ref.__observers) cb();
    }
  };
  return ref;
}

function __createRnRefHook(init?: any) {
  const slot = useRef<any>(null);
  if (!slot.current) slot.current = __createRnRef(init);
  return slot.current;
}

function __bindRnCallbackRef(cb: any, host: any) {
  if (typeof cb !== 'function') return;
  if (!host) {
    cb(null);
    return;
  }
  const wrapped: __RnElement = {
    getBoundingClientRect: () => ({ left: 0, top: 0, right: 240, bottom: 40, width: 240, height: 40, x: 0, y: 0 }),
    focus: () => host?.focus?.(),
    blur: () => host?.blur?.(),
    click: () => {},
    select: () => {},
    setSelectionRange: () => {},
    contains: () => true,
    closest: () => null,
    scrollTo: (opts?: any) => host?.scrollTo?.(opts),
    scrollBy: () => {},
    scrollIntoView: () => {},
    setPointerCapture: () => {},
    releasePointerCapture: () => {},
    hasPointerCapture: () => false,
    setAttribute: (k: string, v: string) => {
      const n = Number(v);
      host?.setNativeProps?.({ [k]: Number.isNaN(n) ? v : n });
    },
    removeAttribute: () => {},
    getAttribute: () => null,
    style: {},
    dataset: {},
    clientWidth: 240,
    clientHeight: 40,
    offsetWidth: 240,
    offsetHeight: 40,
    scrollWidth: 240,
    scrollHeight: 40,
    scrollLeft: 0,
    scrollTop: 0,
  };
  cb(wrapped);
}

const __PALETTE: Record<string, string> = { "white": "#ffffff", "black": "#000000", "transparent": "transparent", "zinc-50": "#fafafa", "zinc-100": "#f4f4f5", "zinc-200": "#e4e4e7", "zinc-300": "#d4d4d8", "zinc-400": "#a1a1aa", "zinc-500": "#71717a", "zinc-600": "#52525b", "zinc-700": "#3f3f46", "zinc-800": "#27272a", "zinc-900": "#18181b", "zinc-950": "#09090b", "slate-50": "#f8fafc", "slate-100": "#f1f5f9", "slate-200": "#e2e8f0", "slate-300": "#cbd5e1", "slate-400": "#94a3b8", "slate-500": "#64748b", "slate-600": "#475569", "slate-700": "#334155", "slate-800": "#1e293b", "slate-900": "#0f172a", "neutral-100": "#f5f5f5", "neutral-200": "#e5e5e5", "neutral-500": "#737373", "neutral-800": "#262626", "neutral-900": "#171717", "gray-100": "#f3f4f6", "gray-200": "#e5e7eb", "gray-400": "#9ca3af", "gray-500": "#6b7280", "gray-700": "#374151", "gray-900": "#111827", "sky-50": "#f0f9ff", "sky-100": "#e0f2fe", "sky-200": "#bae6fd", "sky-300": "#7dd3fc", "sky-400": "#38bdf8", "sky-500": "#0ea5e9", "sky-600": "#0284c7", "sky-700": "#0369a1", "sky-800": "#075985", "blue-50": "#eff6ff", "blue-100": "#dbeafe", "blue-400": "#60a5fa", "blue-500": "#3b82f6", "blue-600": "#2563eb", "blue-700": "#1d4ed8", "indigo-50": "#eef2ff", "indigo-100": "#e0e7ff", "indigo-400": "#818cf8", "indigo-500": "#6366f1", "indigo-600": "#4f46e5", "indigo-700": "#4338ca", "violet-50": "#f5f3ff", "violet-100": "#ede9fe", "violet-400": "#a78bfa", "violet-500": "#8b5cf6", "violet-600": "#7c3aed", "violet-700": "#6d28d9", "purple-500": "#a855f7", "purple-600": "#9333ea", "purple-700": "#7e22ce", "fuchsia-500": "#d946ef", "fuchsia-600": "#c026d3", "pink-500": "#ec4899", "pink-600": "#db2777", "rose-50": "#fff1f2", "rose-100": "#ffe4e6", "rose-300": "#fda4af", "rose-400": "#fb7185", "rose-500": "#f43f5e", "rose-600": "#e11d48", "rose-700": "#be123c", "rose-800": "#9f1239", "red-50": "#fef2f2", "red-100": "#fee2e2", "red-500": "#ef4444", "red-600": "#dc2626", "red-700": "#b91c1c", "emerald-50": "#ecfdf5", "emerald-100": "#d1fae5", "emerald-300": "#6ee7b7", "emerald-400": "#34d399", "emerald-500": "#10b981", "emerald-600": "#059669", "emerald-700": "#047857", "emerald-800": "#065f46", "green-50": "#f0fdf4", "green-500": "#22c55e", "green-600": "#16a34a", "green-700": "#15803d", "teal-500": "#14b8a6", "teal-600": "#0d9488", "teal-700": "#0f766e", "cyan-500": "#06b6d4", "cyan-600": "#0891b2", "cyan-700": "#0e7490", "amber-50": "#fffbeb", "amber-100": "#fef3c7", "amber-200": "#fde68a", "amber-300": "#fcd34d", "amber-400": "#fbbf24", "amber-500": "#f59e0b", "amber-600": "#d97706", "amber-700": "#b45309", "amber-800": "#92400e", "orange-50": "#fff7ed", "orange-500": "#f97316", "orange-600": "#ea580c", "orange-700": "#c2410c", "yellow-500": "#eab308" };

const __CSS_VARS: Record<string, string> = {
  '--canvas': tokens.colors.canvas,
  '--stage': tokens.colors.stage,
  '--surface': tokens.colors.surface,
  '--surface-elevated': tokens.colors.surfaceElevated,
  '--surface-subtle': tokens.colors.surfaceSubtle,
  '--surface-inset': tokens.colors.surfaceSubtle,
  '--surface-muted': tokens.colors.surfaceMuted,
  '--surface-hover': tokens.colors.surfaceHover,
  '--fg': tokens.colors.fg,
  '--fg-strong': tokens.colors.fgStrong,
  '--fg-muted': tokens.colors.fgMuted,
  '--fg-subtle': tokens.colors.fgSubtle,
  '--hairline': tokens.colors.hairline,
  '--hairline-strong': tokens.colors.hairlineStrong,
  '--aui-primary': tokens.colors.primary,
  '--aui-on-primary': tokens.colors.onPrimary,
  '--aui-blue': tokens.colors.blue,
  '--aui-green': tokens.colors.green,
  '--aui-amber': tokens.colors.amber,
  '--aui-red': tokens.colors.red,
  '--aui-focus': 'rgba(1, 144, 254, 0.32)',
  '--aui-placeholder': tokens.colors.fgSubtle,
  '--chart-tile': 'rgba(15, 23, 42, 0.04)',
  '--chart-grid': 'rgba(15, 23, 42, 0.065)',
  '--chart-axis-zero': 'rgba(15, 23, 42, 0.14)',
  '--chart-baseline': 'rgba(15, 23, 42, 0.14)',
  '--chart-slate-line': '#475569',
  '--chart-blue': tokens.colors.blue,
  '--chart-green': tokens.colors.green,
  '--chart-amber': tokens.colors.amber,
  '--chart-red': tokens.colors.red,
  '--chart-violet': '#5e3ee0',
  '--chart-magenta': '#dd0674',
  '--ui-agtc-link': tokens.colors.blue,
  '--ui-agtc-link-failed': tokens.colors.red,
};

function __hexAlpha(hex: string, alpha: number): string {
  if (hex.startsWith('rgba') || hex.startsWith('rgb')) return hex;
  const c = hex.replace('#', '');
  const full = c.length === 3 ? c.split('').map((x) => x + x).join('') : c;
  const r = parseInt(full.slice(0, 2), 16) || 0;
  const g = parseInt(full.slice(2, 4), 16) || 0;
  const b = parseInt(full.slice(4, 6), 16) || 0;
  return `rgba(${r}, ${g}, ${b}, ${Number(Math.max(0, Math.min(1, alpha)).toFixed(3))})`;
}

function __resolveCssVar(val: any): any {
  if (typeof val !== 'string') return val;
  const trimmed = val.trim();
  const m = trimmed.match(/^var\((--[a-zA-Z0-9_-]+)(?:,\s*([^)]+))?\)$/);
  if (m) return __CSS_VARS[m[1]] ?? m[2] ?? tokens.colors.fg;
  if (trimmed.includes('var(--')) {
    return trimmed.replace(/var\((--[a-zA-Z0-9_-]+)\)/g, (_, k) => __CSS_VARS[k] ?? '#0f172a');
  }
  return trimmed;
}

function __parseTwColor(tok: string): string | null {
  if (!tok) return null;
  let alpha: number | null = null;
  let base = tok;
  const slash = tok.lastIndexOf('/');
  if (slash > 0 && !tok.slice(slash).includes(')')) {
    const rawA = tok.slice(slash + 1).replace(/^\[|\]$/g, '');
    const numA = Number(rawA);
    if (!Number.isNaN(numA)) alpha = numA <= 1 && rawA.includes('.') ? numA : numA / 100;
    base = tok.slice(0, slash);
  }
  if (base.startsWith('[') && base.endsWith(']')) {
    const inner = __resolveCssVar(base.slice(1, -1));
    if (typeof inner === 'string') {
      return alpha !== null && inner.startsWith('#') ? __hexAlpha(inner, alpha) : inner;
    }
    return null;
  }
  const hex = __PALETTE[base];
  if (!hex) return null;
  if (hex === 'transparent') return 'transparent';
  return alpha !== null ? __hexAlpha(hex, alpha) : hex;
}

function __parseTwLen(raw: string): number | string | null {
  if (!raw) return null;
  if (raw === 'px') return 1;
  if (raw === 'full') return '100%';
  if (raw === '1/2') return '50%';
  if (raw === '1/3') return '33.333%';
  if (raw === '2/3') return '66.667%';
  if (raw === '1/4') return '25%';
  if (raw === '3/4') return '75%';
  if (raw === 'auto') return 'auto';
  if (raw.startsWith('[') && raw.endsWith(']')) {
    const inner = raw.slice(1, -1);
    if (inner.endsWith('px')) return Number(inner.slice(0, -2));
    if (inner.endsWith('rem')) return Number(inner.slice(0, -3)) * 16;
    if (inner.endsWith('%')) return inner;
    const v = __resolveCssVar(inner);
    const n = Number(v);
    return Number.isNaN(n) ? null : n;
  }
  const n = Number(raw);
  return Number.isNaN(n) ? null : n * 4;
}

function __unwrapAnimVal(v: any): any {
  let cur = v;
  if (cur && typeof cur === 'object' && typeof cur.get === 'function') cur = cur.get();
  if (Array.isArray(cur) && cur.length > 0) cur = cur[cur.length - 1];
  return __resolveCssVar(cur);
}

function __coerceRnDim(v: any): { dim?: number | string; offsetPx?: number } {
  const u = __unwrapAnimVal(v);
  if (typeof u === 'number') return { dim: u };
  if (typeof u !== 'string') return {};
  const s = u.trim();
  if (/^-?[\d.]+%$/.test(s)) return { dim: s };
  if (/^-?[\d.]+px$/.test(s)) return { dim: Number(s.slice(0, -2)) };
  if (/^-?[\d.]+$/.test(s)) return { dim: Number(s) };
  const calcM = s.match(/calc\(\s*([\d.]+%)\s*([+-])\s*([\d.]+)px\s*\)/);
  if (calcM) {
    const sign = calcM[2] === '-' ? -1 : 1;
    return { dim: calcM[1], offsetPx: sign * Number(calcM[3]) };
  }
  return {};
}

const __RnColorCtx = React.createContext<string>(tokens.colors.fg);

function __tw(
  classInput?: string | Array<string | undefined | false | null>,
  inlineStyle?: Record<string, any>,
  animateObj?: Record<string, any>
): {
  viewStyle: ViewStyle;
  textStyle: TextStyle;
  maskSpec: string | null;
  clipSpec: string | null;
  gridCols: number;
} {
  const viewStyle: any = {};
  const textStyle: any = {};
  let maskSpec: string | null = null;
  let clipSpec: string | null = null;
  let gridCols = 0;
  let txHalfNeg = false;
  let tyHalfNeg = false;
  const transforms: any[] = [];

  const classStr = Array.isArray(classInput)
    ? classInput.filter(Boolean).join(' ')
    : classInput || '';

  if (classStr) {
    const parts = classStr.split(/\s+/).filter(Boolean);
    for (const raw of parts) {
      if (/^(?:dark|hover|focus|focus-visible|active|disabled|group-hover):/.test(raw)) continue;
      const t = raw.replace(/^(?:sm|md|lg):/, '');

      if (t === 'surface-frame') {
        viewStyle.backgroundColor = tokens.colors.surface;
        viewStyle.borderRadius = tokens.radii.frame;
        viewStyle.borderWidth = tokens.border.hairline;
        viewStyle.borderColor = tokens.colors.hairline;
        Object.assign(viewStyle, tokens.shadows.frame);
        continue;
      }
      if (t === 'surface-inset') {
        viewStyle.backgroundColor = tokens.colors.surfaceSubtle;
        viewStyle.borderRadius = tokens.radii.inner;
        viewStyle.borderWidth = tokens.border.hairline;
        viewStyle.borderColor = tokens.colors.hairline;
        continue;
      }
      if (t === 'chart-tooltip-popover') {
        viewStyle.backgroundColor = tokens.colors.surfaceElevated;
        viewStyle.borderRadius = 10;
        viewStyle.borderWidth = tokens.border.hairline;
        viewStyle.borderColor = tokens.colors.hairlineStrong;
        Object.assign(viewStyle, tokens.shadows.card);
        continue;
      }
      if (t === 'surface-hairline-row') {
        viewStyle.borderTopWidth = tokens.border.hairline;
        viewStyle.borderTopColor = tokens.colors.hairline;
        continue;
      }
      if (t === 'font-mono-num' || t === 'tabular-nums') {
        textStyle.fontVariant = ['tabular-nums'];
        continue;
      }
      if (t === 'font-mono-code') {
        textStyle.fontFamily = tokens.typography.monoFont;
        textStyle.fontVariant = ['tabular-nums'];
        continue;
      }

      if (t === 'hidden') { viewStyle.display = 'none'; continue; }
      if (t === 'flex' || t === 'inline-flex') {
        if (!viewStyle.flexDirection) viewStyle.flexDirection = 'row';
        if (t === 'inline-flex' && !viewStyle.alignSelf) viewStyle.alignSelf = 'flex-start';
        continue;
      }
      if (t === 'flex-col') { viewStyle.flexDirection = 'column'; continue; }
      if (t === 'flex-row') { viewStyle.flexDirection = 'row'; continue; }
      if (t === 'flex-wrap') { viewStyle.flexWrap = 'wrap'; continue; }
      if (t === 'flex-1') { viewStyle.flex = 1; continue; }
      if (t === 'shrink-0') { viewStyle.flexShrink = 0; continue; }
      if (t === 'place-items-center') { viewStyle.alignItems = 'center'; viewStyle.justifyContent = 'center'; continue; }

      const gm = t.match(/^grid-cols-(\d+)$/);
      if (gm) { gridCols = Math.max(gridCols, Number(gm[1])); continue; }

      if (t === 'items-center') { viewStyle.alignItems = 'center'; continue; }
      if (t === 'items-start') { viewStyle.alignItems = 'flex-start'; continue; }
      if (t === 'items-end') { viewStyle.alignItems = 'flex-end'; continue; }
      if (t === 'items-baseline') { viewStyle.alignItems = 'baseline'; continue; }
      if (t === 'items-stretch') { viewStyle.alignItems = 'stretch'; continue; }

      if (t === 'justify-between') { viewStyle.justifyContent = 'space-between'; continue; }
      if (t === 'justify-center') { viewStyle.justifyContent = 'center'; continue; }
      if (t === 'justify-end') { viewStyle.justifyContent = 'flex-end'; continue; }
      if (t === 'justify-start') { viewStyle.justifyContent = 'flex-start'; continue; }
      if (t === 'justify-around') { viewStyle.justifyContent = 'space-around'; continue; }

      if (t.startsWith('gap-x-')) { const v = __parseTwLen(t.slice(6)); if (typeof v === 'number') viewStyle.columnGap = v; continue; }
      if (t.startsWith('gap-y-')) { const v = __parseTwLen(t.slice(6)); if (typeof v === 'number') viewStyle.rowGap = v; continue; }
      if (t.startsWith('gap-')) { const v = __parseTwLen(t.slice(4)); if (typeof v === 'number') viewStyle.gap = v; continue; }
      if (t.startsWith('space-y-')) { const v = __parseTwLen(t.slice(8)); if (typeof v === 'number') viewStyle.rowGap = v; continue; }
      if (t.startsWith('space-x-')) { const v = __parseTwLen(t.slice(8)); if (typeof v === 'number') viewStyle.columnGap = v; continue; }

      if (t === 'relative') { viewStyle.position = 'relative'; continue; }
      if (t === 'absolute' || t === 'fixed') { viewStyle.position = 'absolute'; continue; }
      if (t.startsWith('inset-x-')) { const v = __parseTwLen(t.slice(8)); if (v !== null) { viewStyle.left = v; viewStyle.right = v; } continue; }
      if (t.startsWith('inset-y-')) { const v = __parseTwLen(t.slice(8)); if (v !== null) { viewStyle.top = v; viewStyle.bottom = v; } continue; }
      if (t.startsWith('inset-')) { const v = __parseTwLen(t.slice(6)); if (v !== null) { viewStyle.top = v; viewStyle.right = v; viewStyle.bottom = v; viewStyle.left = v; } continue; }
      if (t.startsWith('top-')) { const v = __parseTwLen(t.slice(4)); if (v !== null) viewStyle.top = v; continue; }
      if (t.startsWith('right-')) { const v = __parseTwLen(t.slice(6)); if (v !== null) viewStyle.right = v; continue; }
      if (t.startsWith('bottom-')) { const v = __parseTwLen(t.slice(7)); if (v !== null) viewStyle.bottom = v; continue; }
      if (t.startsWith('left-')) { const v = __parseTwLen(t.slice(5)); if (v !== null) viewStyle.left = v; continue; }
      if (t === '-translate-x-1/2') { txHalfNeg = true; continue; }
      if (t === '-translate-y-1/2') { tyHalfNeg = true; continue; }
      if (t === '-rotate-90') { transforms.push({ rotate: '-90deg' }); continue; }
      if (t === 'rotate-90') { transforms.push({ rotate: '90deg' }); continue; }
      if (t === 'rotate-180') { transforms.push({ rotate: '180deg' }); continue; }
      if (t.startsWith('z-')) { const n = Number(t.slice(2).replace(/^\[|\]$/g, '')); if (!Number.isNaN(n)) viewStyle.zIndex = n; continue; }
      if (t.startsWith('-z-')) { const n = Number(t.slice(3).replace(/^\[|\]$/g, '')); if (!Number.isNaN(n)) viewStyle.zIndex = -n; continue; }

      if (t.startsWith('w-')) { const v = __parseTwLen(t.slice(2)); if (v !== null && v !== 'auto') viewStyle.width = v; continue; }
      if (t.startsWith('h-')) { const v = __parseTwLen(t.slice(2)); if (v !== null && v !== 'auto') viewStyle.height = v; continue; }
      if (t.startsWith('min-w-')) { const v = __parseTwLen(t.slice(6)); if (v !== null) viewStyle.minWidth = v; continue; }
      if (t.startsWith('max-w-')) { const v = __parseTwLen(t.slice(6)); if (v !== null) viewStyle.maxWidth = v; continue; }
      if (t.startsWith('min-h-')) { const v = __parseTwLen(t.slice(6)); if (v !== null) viewStyle.minHeight = v; continue; }
      if (t.startsWith('max-h-')) { const v = __parseTwLen(t.slice(6)); if (v !== null) viewStyle.maxHeight = v; continue; }

      if (t.startsWith('px-')) { const v = __parseTwLen(t.slice(3)); if (typeof v === 'number') viewStyle.paddingHorizontal = v; continue; }
      if (t.startsWith('py-')) { const v = __parseTwLen(t.slice(3)); if (typeof v === 'number') viewStyle.paddingVertical = v; continue; }
      if (t.startsWith('pt-')) { const v = __parseTwLen(t.slice(3)); if (typeof v === 'number') viewStyle.paddingTop = v; continue; }
      if (t.startsWith('pr-')) { const v = __parseTwLen(t.slice(3)); if (typeof v === 'number') viewStyle.paddingRight = v; continue; }
      if (t.startsWith('pb-')) { const v = __parseTwLen(t.slice(3)); if (typeof v === 'number') viewStyle.paddingBottom = v; continue; }
      if (t.startsWith('pl-')) { const v = __parseTwLen(t.slice(3)); if (typeof v === 'number') viewStyle.paddingLeft = v; continue; }
      if (t.startsWith('p-')) { const v = __parseTwLen(t.slice(2)); if (typeof v === 'number') viewStyle.padding = v; continue; }

      if (t.startsWith('mx-')) { const v = __parseTwLen(t.slice(3)); if (typeof v === 'number') viewStyle.marginHorizontal = v; continue; }
      if (t.startsWith('my-')) { const v = __parseTwLen(t.slice(3)); if (typeof v === 'number') viewStyle.marginVertical = v; continue; }
      if (t.startsWith('mt-')) { const v = __parseTwLen(t.slice(3)); if (typeof v === 'number') viewStyle.marginTop = v; continue; }
      if (t.startsWith('mr-')) { const v = __parseTwLen(t.slice(3)); if (typeof v === 'number') viewStyle.marginRight = v; continue; }
      if (t.startsWith('mb-')) { const v = __parseTwLen(t.slice(3)); if (typeof v === 'number') viewStyle.marginBottom = v; continue; }
      if (t.startsWith('ml-')) { const v = __parseTwLen(t.slice(3)); if (typeof v === 'number') viewStyle.marginLeft = v; continue; }
      if (t.startsWith('m-')) { const v = __parseTwLen(t.slice(2)); if (typeof v === 'number') viewStyle.margin = v; continue; }

      if (t === 'rounded') { viewStyle.borderRadius = 4; continue; }
      if (t === 'rounded-sm') { viewStyle.borderRadius = 3; continue; }
      if (t === 'rounded-md') { viewStyle.borderRadius = 6; continue; }
      if (t === 'rounded-lg') { viewStyle.borderRadius = 8; continue; }
      if (t === 'rounded-xl') { viewStyle.borderRadius = 12; continue; }
      if (t === 'rounded-2xl') { viewStyle.borderRadius = 16; continue; }
      if (t === 'rounded-full') { viewStyle.borderRadius = 999; continue; }
      if (t.startsWith('rounded-')) { const v = __parseTwLen(t.slice(8)); if (typeof v === 'number') viewStyle.borderRadius = v; continue; }

      if (t === 'border') { viewStyle.borderWidth = 1; if (!viewStyle.borderColor) viewStyle.borderColor = tokens.colors.hairline; continue; }
      if (t === 'border-2') { viewStyle.borderWidth = 2; if (!viewStyle.borderColor) viewStyle.borderColor = tokens.colors.hairline; continue; }
      if (t === 'border-[0.5px]') { viewStyle.borderWidth = 0.5; if (!viewStyle.borderColor) viewStyle.borderColor = tokens.colors.hairline; continue; }
      if (t === 'border-t' || t === 'border-t-[0.5px]') { viewStyle.borderTopWidth = t.includes('0.5') ? 0.5 : 1; if (!viewStyle.borderTopColor) viewStyle.borderTopColor = tokens.colors.hairline; continue; }
      if (t === 'border-b' || t === 'border-b-[0.5px]') { viewStyle.borderBottomWidth = t.includes('0.5') ? 0.5 : 1; if (!viewStyle.borderBottomColor) viewStyle.borderBottomColor = tokens.colors.hairline; continue; }
      if (t === 'border-l' || t === 'border-l-2') { viewStyle.borderLeftWidth = t.endsWith('2') ? 2 : 1; if (!viewStyle.borderLeftColor) viewStyle.borderLeftColor = tokens.colors.hairlineStrong; continue; }
      if (t === 'border-dashed') { viewStyle.borderStyle = 'dashed'; continue; }
      if (t.startsWith('border-')) {
        const c = __parseTwColor(t.slice(7));
        if (c) {
          viewStyle.borderColor = c;
          if (!viewStyle.borderWidth && !viewStyle.borderTopWidth && !viewStyle.borderBottomWidth && !viewStyle.borderLeftWidth) {
            viewStyle.borderWidth = 1;
          }
          continue;
        }
      }

      if (t.startsWith('bg-')) {
        const c = __parseTwColor(t.slice(3));
        if (c) { viewStyle.backgroundColor = c; continue; }
      }

      if (t === 'text-xs') { textStyle.fontSize = 12; textStyle.lineHeight = 16; continue; }
      if (t === 'text-sm') { textStyle.fontSize = 14; textStyle.lineHeight = 20; continue; }
      if (t === 'text-base') { textStyle.fontSize = 16; textStyle.lineHeight = 24; continue; }
      if (t === 'text-lg') { textStyle.fontSize = 18; textStyle.lineHeight = 26; continue; }
      if (t === 'text-xl') { textStyle.fontSize = 20; textStyle.lineHeight = 28; continue; }
      if (t === 'text-2xl') { textStyle.fontSize = 24; textStyle.lineHeight = 32; continue; }
      if (t === 'text-left' || t === 'text-center' || t === 'text-right') { textStyle.textAlign = t.slice(5); continue; }
      if (t.startsWith('text-[') && t.endsWith(']')) {
        const inner = t.slice(6, -1);
        if (inner.endsWith('px')) { textStyle.fontSize = Number(inner.slice(0, -2)); continue; }
        if (inner.endsWith('rem')) { textStyle.fontSize = Number(inner.slice(0, -3)) * 16; continue; }
      }
      if (t.startsWith('text-')) {
        const c = __parseTwColor(t.slice(5));
        if (c) { textStyle.color = c; continue; }
      }

      if (t === 'font-normal') { textStyle.fontWeight = '400'; continue; }
      if (t === 'font-medium') { textStyle.fontWeight = '500'; continue; }
      if (t === 'font-semibold') { textStyle.fontWeight = '600'; continue; }
      if (t === 'font-bold') { textStyle.fontWeight = '700'; continue; }
      if (t === 'italic') { textStyle.fontStyle = 'italic'; continue; }
      if (t === 'uppercase') { textStyle.textTransform = 'uppercase'; continue; }
      if (t === 'tracking-tight') { textStyle.letterSpacing = -0.2; continue; }
      if (t === 'tracking-wider') { textStyle.letterSpacing = 0.6; continue; }
      if (t === 'tracking-widest') { textStyle.letterSpacing = 1.0; continue; }
      if (t.startsWith('tracking-[') && t.endsWith(']')) {
        const inner = t.slice(10, -1);
        if (inner.endsWith('em')) textStyle.letterSpacing = Number(inner.slice(0, -2)) * 13;
        else if (inner.endsWith('px')) textStyle.letterSpacing = Number(inner.slice(0, -2));
        continue;
      }
      if (t === 'leading-none') { textStyle.lineHeight = (textStyle.fontSize || 14) * 1.05; continue; }
      if (t === 'leading-tight' || t === 'leading-snug') { textStyle.lineHeight = (textStyle.fontSize || 13) * 1.3; continue; }
      if (t === 'leading-relaxed') { textStyle.lineHeight = (textStyle.fontSize || 13) * 1.55; continue; }

      if (t === 'overflow-hidden') { viewStyle.overflow = 'hidden'; continue; }
      if (t === 'overflow-visible') { viewStyle.overflow = 'visible'; continue; }
      if (t.startsWith('opacity-')) {
        const n = Number(t.slice(8));
        if (!Number.isNaN(n)) viewStyle.opacity = n / 100;
        continue;
      }
      if (t.startsWith('shadow-') && t !== 'shadow-none') {
        if (!viewStyle.borderWidth) {
          viewStyle.borderWidth = tokens.border.hairline;
          viewStyle.borderColor = tokens.colors.hairline;
        }
      }
    }
  }

  const applyDynamicMap = (srcObj?: Record<string, any>) => {
    if (!srcObj || typeof srcObj !== 'object') return;
    for (const [k, rawV] of Object.entries(srcObj)) {
      if (rawV === undefined || k === 'transition') continue;
      const v = __unwrapAnimVal(rawV);
      if (v === undefined || v === null) continue;

      if (k === 'maskImage' || k === 'WebkitMaskImage') { maskSpec = String(v); continue; }
      if (k === 'clipPath') { clipSpec = String(v); continue; }
      if (k === 'backgroundColor' || k === 'background') {
        if (typeof v === 'string' && !v.includes('gradient(')) viewStyle.backgroundColor = v;
        continue;
      }
      if (k === 'borderColor') { viewStyle.borderColor = String(v); continue; }
      if (k === 'color') { textStyle.color = String(v); continue; }
      if (k === 'fontSize') { const d = __coerceRnDim(v); if (typeof d.dim === 'number') textStyle.fontSize = d.dim; continue; }
      if (k === 'fontWeight') { textStyle.fontWeight = String(v); continue; }
      if (k === 'fontFamily') { textStyle.fontFamily = tokens.typography.monoFont; continue; }
      if (k === 'letterSpacing') { const d = __coerceRnDim(v); if (typeof d.dim === 'number') textStyle.letterSpacing = d.dim; continue; }
      if (k === 'lineHeight') { const d = __coerceRnDim(v); if (typeof d.dim === 'number') textStyle.lineHeight = d.dim; continue; }
      if (k === 'opacity') { const n = Number(v); if (!Number.isNaN(n)) viewStyle.opacity = n; continue; }
      if (k === 'zIndex') { const n = Number(v); if (!Number.isNaN(n)) viewStyle.zIndex = n; continue; }
      if (k === 'flexGrow') { const n = Number(v); if (!Number.isNaN(n)) viewStyle.flexGrow = n; continue; }
      if (k === 'borderRadius' || k === 'borderBottomLeftRadius') {
        const d = __coerceRnDim(v);
        if (typeof d.dim === 'number') viewStyle[k] = d.dim;
        continue;
      }
      if (
        k === 'width' || k === 'height' || k === 'minWidth' || k === 'maxWidth' || k === 'minHeight' || k === 'maxHeight' ||
        k === 'left' || k === 'top' || k === 'right' || k === 'bottom' ||
        k === 'padding' || k === 'paddingLeft' || k === 'marginTop' || k === 'marginLeft' || k === 'gap'
      ) {
        const d = __coerceRnDim(v);
        if (d.dim !== undefined) viewStyle[k] = d.dim;
        if (d.offsetPx) {
          if (k === 'left') transforms.push({ translateX: d.offsetPx });
          if (k === 'top') transforms.push({ translateY: d.offsetPx });
        }
        continue;
      }
      if (k === 'x') { const d = __coerceRnDim(v); if (typeof d.dim === 'number') transforms.push({ translateX: d.dim }); continue; }
      if (k === 'y') { const d = __coerceRnDim(v); if (typeof d.dim === 'number') transforms.push({ translateY: d.dim }); continue; }
      if (k === 'scale') { const n = Number(v); if (!Number.isNaN(n)) transforms.push({ scale: n }); continue; }
      if (k === 'scaleX') { const n = Number(v); if (!Number.isNaN(n)) transforms.push({ scaleX: n }); continue; }
      if (k === 'scaleY') { const n = Number(v); if (!Number.isNaN(n)) transforms.push({ scaleY: n }); continue; }
      if (k === 'perspective') { const d = __coerceRnDim(v); if (typeof d.dim === 'number') transforms.push({ perspective: d.dim }); continue; }
      if (k === 'rotate' || k === 'rotateX' || k === 'rotateY' || k === 'rotateZ' || k === 'skewX') {
        const deg = typeof v === 'number' ? `${v}deg` : String(v);
        transforms.push({ [k]: deg });
        continue;
      }
      if (k === 'transform' && typeof v === 'string') {
        const txM = v.match(/translateX\(([-\d.]+)px\)/);
        if (txM) transforms.push({ translateX: Number(txM[1]) });
        else if (v.includes('translateX(-100%)')) transforms.push({ translateX: -184 });
        const tyM = v.match(/translateY\(([-\d.]+)px\)/);
        if (tyM) transforms.push({ translateY: Number(tyM[1]) });
        const rotM = v.match(/rotate\(([-\d.]+deg)\)/);
        if (rotM) transforms.push({ rotate: rotM[1] });
        const scM = v.match(/scale\(([-\d.]+)\)/);
        if (scM) transforms.push({ scale: Number(scM[1]) });
      }
    }
  };

  applyDynamicMap(inlineStyle);
  applyDynamicMap(animateObj);

  if (txHalfNeg) {
    const w = typeof viewStyle.width === 'number' ? viewStyle.width : 24;
    transforms.push({ translateX: -w / 2 });
  }
  if (tyHalfNeg) {
    const h = typeof viewStyle.height === 'number' ? viewStyle.height : 24;
    transforms.push({ translateY: -h / 2 });
  }
  if (transforms.length > 0) {
    viewStyle.transform = transforms;
  }

  return { viewStyle, textStyle, maskSpec, clipSpec, gridCols };
}

function __twText(
  classInput?: string | Array<string | undefined | false | null>,
  inlineStyle?: Record<string, any>,
  tagHint?: 'strong' | 'mono' | 'italic'
): TextStyle {
  const base: TextStyle = { fontSize: 13, color: tokens.colors.fg };
  if (tagHint === 'strong') base.fontWeight = '600';
  if (tagHint === 'mono') {
    base.fontFamily = tokens.typography.monoFont;
    base.fontVariant = ['tabular-nums'];
  }
  if (tagHint === 'italic') base.fontStyle = 'italic';
  const parsed = __tw(classInput, inlineStyle);
  if (parsed.viewStyle.marginTop !== undefined) (base as any).marginTop = parsed.viewStyle.marginTop;
  if (parsed.viewStyle.marginBottom !== undefined) (base as any).marginBottom = parsed.viewStyle.marginBottom;
  if (parsed.viewStyle.opacity !== undefined) (base as any).opacity = parsed.viewStyle.opacity;
  return { ...base, ...parsed.textStyle };
}

function __rnTextWrap(val: any, textStyle?: StyleProp<TextStyle>): React.ReactNode {
  if (val === null || val === undefined || typeof val === 'boolean') return null;
  if (typeof val === 'string' || typeof val === 'number') {
    return <Text style={textStyle}>{val}</Text>;
  }
  if (Array.isArray(val)) {
    return val.map((item, idx) => (
      <React.Fragment key={idx}>{__rnTextWrap(item, textStyle)}</React.Fragment>
    ));
  }
  return val;
}

function __svgColor(val: any, classHint?: string): string {
  if (val === undefined || val === null) return 'none';
  const s = String(__resolveCssVar(val));
  if (s === 'currentColor') {
    if (classHint) {
      const c = __tw(classHint).textStyle.color;
      if (typeof c === 'string') return c;
    }
    return tokens.colors.fg;
  }
  return s;
}

function __svgRootProps(
  viewBox?: string,
  width?: number | string,
  height?: number | string,
  classStr?: string,
  styleObj?: Record<string, any>
) {
  const tw = __tw(classStr, styleObj);
  const out: Record<string, any> = {};
  if (viewBox) out.viewBox = viewBox;
  const resolvedW = width ?? tw.viewStyle.width ?? '100%';
  let resolvedH = height ?? tw.viewStyle.height;
  const style: Record<string, any> = { ...tw.viewStyle };
  if (!resolvedH && viewBox) {
    const parts = String(viewBox).trim().split(/[\s,]+/).map(Number);
    if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
      style.aspectRatio = parts[2] / parts[3];
      resolvedH = undefined;
    }
  }
  out.width = resolvedW;
  if (resolvedH !== undefined) out.height = resolvedH;
  out.style = style;
  return out;
}

function __svgAnimProps(anim?: Record<string, any>, classHint?: string): Record<string, any> {
  if (!anim || typeof anim !== 'object') return {};
  const out: Record<string, any> = {};
  const keys = [
    'opacity', 'cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'x1', 'y1', 'x2', 'y2',
    'width', 'height', 'd', 'points', 'strokeWidth', 'strokeOpacity', 'fillOpacity', 'strokeDashoffset',
  ];
  for (const k of keys) {
    if (anim[k] !== undefined) out[k] = __unwrapAnimVal(anim[k]);
  }
  if (anim.fill !== undefined) out.fill = __svgColor(__unwrapAnimVal(anim.fill), classHint);
  if (anim.stroke !== undefined) out.stroke = __svgColor(__unwrapAnimVal(anim.stroke), classHint);
  return out;
}

function __rnNow(): number {
  return typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();
}

interface __RnSpringDamperState {
  x: number;
  v: number;
}

const __RN_LN2_4 = 4 * Math.LN2;

function __stepCriticallyDampedSpring(
  state: __RnSpringDamperState,
  goal: number,
  halfLife: number,
  dt: number
): __RnSpringDamperState {
  if (!Number.isFinite(goal)) return state;
  if (!Number.isFinite(state.x) || halfLife < 1e-4 || dt <= 0) {
    return { x: goal, v: 0 };
  }
  const y = __RN_LN2_4 / halfLife;
  const j0 = state.x - goal;
  const j1 = state.v + j0 * y;
  const decay = Math.exp(-y * dt);
  return {
    x: decay * (j0 + j1 * dt) + goal,
    v: decay * (state.v - j1 * y * dt),
  };
}

const stepCriticallyDampedSpring = __stepCriticallyDampedSpring;

function __createCubicBezier(
  p1x: number,
  p1y: number,
  p2x: number,
  p2y: number
): (x: number) => number {
  const cx = 3 * p1x;
  const bx = 3 * (p2x - p1x) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * p1y;
  const by = 3 * (p2y - p1y) - cy;
  const ay = 1 - cy - by;
  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t;
  const sampleDerivX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number): number => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t2 = x;
    for (let i = 0; i < 8; i++) {
      const err = sampleX(t2) - x;
      if (Math.abs(err) < 1e-6) return sampleY(t2);
      const d = sampleDerivX(t2);
      if (Math.abs(d) < 1e-6) break;
      t2 -= err / d;
    }
    let t0 = 0;
    let t1 = 1;
    t2 = x;
    for (let i = 0; i < 14 && t0 < t1; i++) {
      const x2 = sampleX(t2);
      if (Math.abs(x2 - x) < 1e-6) return sampleY(t2);
      if (x > x2) t0 = t2;
      else t1 = t2;
      t2 = (t1 - t0) * 0.5 + t0;
    }
    return sampleY(t2);
  };
}

// cubic-bezier(0.22, 1, 0.36, 1)
const __easeSilky = __createCubicBezier(0.22, 1, 0.36, 1);

function __useRollingNumber(target: number, durationMs = 300): number {
  const currRef = useRef<number>(target);
  const [display, setDisplay] = useState<number>(target);
  useEffect(() => {
    if (!Number.isFinite(target)) {
      currRef.current = target;
      setDisplay(target);
      return undefined;
    }
    const from = Number.isFinite(currRef.current) ? currRef.current : target;
    if (Math.abs(from - target) < 1e-6) {
      currRef.current = target;
      setDisplay((prev) => (prev === target ? prev : target));
      return undefined;
    }
    const startTs = __rnNow();
    let raf = 0;
    const tick = () => {
      const elapsed = __rnNow() - startTs;
      const t = Math.min(1, Math.max(0, elapsed / durationMs));
      const eased = __easeSilky(t);
      const next = from + (target - from) * eased;
      currRef.current = next;
      if (t >= 1) {
        currRef.current = target;
        setDisplay(target);
        return;
      }
      setDisplay(next);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, durationMs]);
  return display;
}

function __resolveLucideProps(
  sizeProp: number | string | undefined,
  colorProp: string | undefined,
  strokeWidthProp: number | string | undefined,
  className: string | undefined,
  style: any,
  inheritCls: string | Array<string | undefined | false | null> | undefined,
  inheritedColor: string
) {
  const tw = __tw(className, style);
  const inhTwColor = inheritCls ? __tw(inheritCls).textStyle.color : undefined;
  const sz =
    typeof sizeProp === 'number'
      ? sizeProp
      : typeof tw.viewStyle.width === 'number'
        ? tw.viewStyle.width
        : typeof tw.viewStyle.height === 'number'
          ? tw.viewStyle.height
          : 15;
  const col =
    colorProp
      ? String(__resolveCssVar(colorProp))
      : typeof tw.textStyle.color === 'string'
        ? tw.textStyle.color
        : typeof inhTwColor === 'string'
          ? inhTwColor
          : inheritedColor || tokens.colors.fg;
  let sw = Number(strokeWidthProp ?? 2) || 2;
  if (className) {
    const swM = className.match(/stroke-\[([\d.]+)\]/);
    if (swM) sw = Number(swM[1]) || sw;
  }
  const cleanStyle: any = { ...tw.viewStyle };
  delete cleanStyle.width;
  delete cleanStyle.height;
  return { size: sz, color: col, strokeWidth: sw, style: cleanStyle };
}

const AudioLines: React.FC<__RnLucideProps> = ({ size, color, strokeWidth, className, style, __inheritCls }) => {
  const inherited = React.useContext(__RnColorCtx);
  const p = __resolveLucideProps(size, color, strokeWidth, className, style, __inheritCls, inherited);
  return (
    <Svg width={p.size} height={p.size} viewBox="0 0 24 24" fill="none" style={p.style}>
        <Circle cx="12" cy="12" r="8" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
};

const Hand: React.FC<__RnLucideProps> = ({ size, color, strokeWidth, className, style, __inheritCls }) => {
  const inherited = React.useContext(__RnColorCtx);
  const p = __resolveLucideProps(size, color, strokeWidth, className, style, __inheritCls, inherited);
  return (
    <Svg width={p.size} height={p.size} viewBox="0 0 24 24" fill="none" style={p.style}>
        <Circle cx="12" cy="12" r="8" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
};

const Mic: React.FC<__RnLucideProps> = ({ size, color, strokeWidth, className, style, __inheritCls }) => {
  const inherited = React.useContext(__RnColorCtx);
  const p = __resolveLucideProps(size, color, strokeWidth, className, style, __inheritCls, inherited);
  return (
    <Svg width={p.size} height={p.size} viewBox="0 0 24 24" fill="none" style={p.style}>
        <Circle cx="12" cy="12" r="8" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
};

const MicOff: React.FC<__RnLucideProps> = ({ size, color, strokeWidth, className, style, __inheritCls }) => {
  const inherited = React.useContext(__RnColorCtx);
  const p = __resolveLucideProps(size, color, strokeWidth, className, style, __inheritCls, inherited);
  return (
    <Svg width={p.size} height={p.size} viewBox="0 0 24 24" fill="none" style={p.style}>
        <Circle cx="12" cy="12" r="8" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
};

const RotateCcw: React.FC<__RnLucideProps> = ({ size, color, strokeWidth, className, style, __inheritCls }) => {
  const inherited = React.useContext(__RnColorCtx);
  const p = __resolveLucideProps(size, color, strokeWidth, className, style, __inheritCls, inherited);
  return (
    <Svg width={p.size} height={p.size} viewBox="0 0 24 24" fill="none" style={p.style}>
        <Circle cx="12" cy="12" r="8" stroke={p.color} strokeWidth={p.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
};

function cn(...inputs: any[]): string {
  const out: string[] = [];
  const push = (v: any) => {
    if (!v) return;
    if (typeof v === 'string') out.push(v);
    else if (Array.isArray(v)) v.forEach(push);
    else if (typeof v === 'object') {
      for (const [k, cond] of Object.entries(v)) if (cond) out.push(k);
    }
  };
  inputs.forEach(push);
  return out.join(' ');
}

const EASE_OUT_FAST: [number, number, number, number] = [0.22, 1, 0.36, 1];
const SPRING_CRISP = { type: "spring" as const, ...tokens.springs.snappy };

function prefersReducedMotion(): boolean { return false; }

function __useRnCriticallyDampedValue(
  target: number,
  halfLifeSec = 0.085,
  precision = 0.002
): number {
  const stateRef = useRef<__RnSpringDamperState>({ x: target, v: 0 });
  const [val, setVal] = useState<number>(target);

  useEffect(() => {
    if (!Number.isFinite(target)) {
      stateRef.current = { x: target, v: 0 };
      setVal(target);
      return undefined;
    }
    const eps = Math.max(1e-6, precision);
    if (
      Math.abs(stateRef.current.x - target) <= eps &&
      Math.abs(stateRef.current.v) <= eps * 10
    ) {
      stateRef.current = { x: target, v: 0 };
      setVal((prev) => (prev === target ? prev : target));
      return undefined;
    }
    let raf = 0;
    let lastTs = __rnNow();
    const tick = () => {
      const now = __rnNow();
      const dt = Math.min(0.1, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      const next = __stepCriticallyDampedSpring(stateRef.current, target, halfLifeSec, dt);
      stateRef.current = next;
      if (Math.abs(next.x - target) <= eps && Math.abs(next.v) <= eps * 10) {
        stateRef.current = { x: target, v: 0 };
        setVal(target);
        return;
      }
      setVal(next.x);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, halfLifeSec, precision]);

  return val;
}

function useOlaValue(
  target: number,
  durationMs = 220,
  precision = 0.002
): number {
  const halfLifeSec = Math.max(0.018, (durationMs / 1000) * 0.36);
  return __useRnCriticallyDampedValue(target, halfLifeSec, precision);
}

function useAutoPlayState(_ref: any, options?: { threshold?: number; defaultPlaying?: boolean }) {
  const [userStopped, setUserStopped] = useState(false);
  const [playing, setPlaying] = useState(options?.defaultPlaying ?? true);
  const active = playing && !userStopped;
  const yieldToUser = () => {
    setUserStopped(true);
    setPlaying(false);
  };
  const resumeAutoPlay = () => {
    setUserStopped(false);
    setPlaying(true);
  };
  return {
    inView: true,
    hasEntered: true,
    active,
    playing: active,
    setPlaying,
    yieldToUser,
    resumeAutoPlay,
  };
}

const AnimatePresence: React.FC<{ children?: React.ReactNode; [k: string]: any }> = ({ children }) => <>{children}</>;

const LayoutGroup: React.FC<{ children?: React.ReactNode; [k: string]: any }> = ({ children }) => <>{children}</>;

const Button: React.FC<{
  variant?: 'primary' | 'secondary' | 'ghost' | 'amber' | 'danger' | 'sky';
  size?: 'xs' | 'sm' | 'md' | 'icon';
  disabled?: boolean;
  onClick?: (e?: any) => void;
  onPress?: (e?: any) => void;
  className?: string;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
  [k: string]: any;
}> = ({ variant = 'secondary', size = 'sm', disabled = false, onClick, onPress, className, style, children, ...rest }) => {
  const tw = __tw(className);
  const bg =
    variant === 'primary'
      ? tokens.colors.primary
      : variant === 'secondary'
        ? tokens.colors.surface
        : variant === 'amber'
          ? tokens.colors.amberSoft
          : variant === 'danger'
            ? tokens.colors.redSoft
            : variant === 'sky'
              ? tokens.colors.blueSoft
              : 'transparent';
  const fg =
    variant === 'primary'
      ? tokens.colors.onPrimary
      : variant === 'amber'
        ? tokens.colors.amberText
        : variant === 'danger'
          ? tokens.colors.redText
          : variant === 'sky'
            ? tokens.colors.blueText
            : variant === 'ghost'
              ? tokens.colors.fgMuted
              : tokens.colors.fg;
  const borderCol =
    variant === 'secondary'
      ? tokens.colors.hairlineStrong
      : variant === 'danger'
        ? tokens.colors.redBorder
        : variant === 'amber'
          ? 'rgba(217, 119, 6, 0.25)'
          : variant === 'sky'
            ? 'rgba(1, 144, 254, 0.24)'
            : 'transparent';
  const h = size === 'xs' ? 26 : size === 'md' ? 34 : 30;
  const px = size === 'icon' ? 0 : size === 'xs' ? 8 : size === 'md' ? 12 : 10;
  const fontSize = size === 'xs' ? 11 : 12;

  return (
    <__RnColorCtx.Provider value={fg}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={rest['aria-label']}
        disabled={disabled}
        onPress={(e) => {
          onPress?.(e);
          onClick?.(__synthRnEvent(e));
        }}
        style={[
          {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 5,
            height: h,
            ...(size === 'icon' ? { width: h } : { paddingHorizontal: px }),
            borderRadius: size === 'xs' ? 6 : tokens.radii.control,
            backgroundColor: bg,
            borderWidth: borderCol === 'transparent' ? 0 : tokens.border.hairline,
            borderColor: borderCol,
            opacity: disabled ? 0.42 : 1,
          },
          tw.viewStyle,
          style,
        ]}
      >
        {__rnTextWrap(children, [{ fontSize, fontWeight: '500', color: fg }, tw.textStyle])}
      </Pressable>
    </__RnColorCtx.Provider>
  );
};

const AnimatedCount: React.FC<{
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  __inheritCls?: string | Array<string | undefined | false | null>;
}> = ({ value, decimals, prefix = '', suffix = '', className, __inheritCls }) => {
  const rolling = __useRollingNumber(value, 300);
  const inhTw = __inheritCls ? __tw(__inheritCls) : null;
  const tw = __tw(className);
  const fracDigits = decimals !== undefined ? decimals : (() => {
    if (!Number.isFinite(value) || Number.isInteger(value)) return 0;
    const parts = String(value).split('.');
    return parts[1] ? Math.min(4, parts[1].length) : 0;
  })();
  const sample = fracDigits === 0 ? Math.round(rolling) : Number(rolling.toFixed(fracDigits));
  const formatted = Number.isFinite(sample)
    ? sample.toLocaleString('en-US', {
        minimumFractionDigits: fracDigits,
        maximumFractionDigits: fracDigits,
      })
    : String(value);
  return (
    <Text
      style={[
        tokens.typography.tabular,
        { color: tokens.colors.fgStrong },
        inhTw ? inhTw.textStyle : null,
        tw.textStyle,
      ]}
    >
      {prefix}{formatted}{suffix}
    </Text>
  );
};

const BlurSwapLabel: React.FC<{
  text: string;
  shimmer?: boolean;
  className?: string;
  __inheritCls?: string | Array<string | undefined | false | null>;
}> = ({ text, shimmer = false, className, __inheritCls }) => {
  const ctxColor = React.useContext(__RnColorCtx);
  const [current, setCurrent] = useState<string>(text);
  const [prev, setPrev] = useState<string | null>(null);
  const swapProgress = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (text === current) return undefined;
    setPrev(current);
    setCurrent(text);
    swapProgress.setValue(0);
    const anim = Animated.timing(swapProgress, {
      toValue: 1,
      duration: 240,
      easing: tokens.easings.silky,
      useNativeDriver: true,
    });
    anim.start(({ finished }) => {
      if (finished) setPrev(null);
    });
    return () => anim.stop();
  }, [text, current, swapProgress]);

  const inhTw = __inheritCls ? __tw(__inheritCls) : null;
  const tw = __tw(className);
  const enterTranslateY = swapProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [5, 0],
  });
  const exitOpacity = swapProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  });
  const exitTranslateY = swapProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -5],
  });
  const baseColor =
    shimmer
      ? tokens.colors.blueText
      : ctxColor && ctxColor !== tokens.colors.fg
        ? ctxColor
        : tokens.colors.fgMuted;
  const resolvedTextStyle: StyleProp<TextStyle> = [
    { fontSize: 11.5, color: baseColor },
    inhTw ? inhTw.textStyle : null,
    tw.textStyle,
    shimmer ? { color: tokens.colors.blueText } : null,
  ];

  return (
    <View style={[{ position: 'relative', overflow: 'hidden', justifyContent: 'center' }, tw.viewStyle]}>
      <Animated.View style={{ opacity: swapProgress, transform: [{ translateY: enterTranslateY }] }}>
        <Text numberOfLines={1} style={resolvedTextStyle}>
          {current}
        </Text>
      </Animated.View>
      {prev !== null ? (
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            {
              justifyContent: 'center',
              opacity: exitOpacity,
              transform: [{ translateY: exitTranslateY }],
            },
          ]}
        >
          <Text numberOfLines={1} style={resolvedTextStyle}>
            {prev}
          </Text>
        </Animated.View>
      ) : null}
    </View>
  );
};

const ShimmerText: React.FC<{
  children?: React.ReactNode;
  active?: boolean;
  className?: string;
  __inheritCls?: string | Array<string | undefined | false | null>;
}> = ({ children, active = true, className, __inheritCls }) => {
  const inhTw = __inheritCls ? __tw(__inheritCls) : null;
  const tw = __tw(className);
  const col = active ? tokens.colors.blueText : tokens.colors.fgMuted;
  const arr = React.Children.toArray(children);
  const isScalarOnly = arr.every((c) => typeof c === 'string' || typeof c === 'number');
  if (isScalarOnly) {
    return (
      <Text style={[{ color: col }, inhTw ? inhTw.textStyle : null, tw.textStyle]}>
        {children}
      </Text>
    );
  }
  return (
    <__RnColorCtx.Provider value={col}>
      <View style={[{ flexDirection: 'row', alignItems: 'center' }, tw.viewStyle]}>
        {__rnTextWrap(children, [{ color: col }, inhTw ? inhTw.textStyle : null, tw.textStyle])}
      </View>
    </__RnColorCtx.Provider>
  );
};

const Kbd: React.FC<{ children?: React.ReactNode; className?: string }> = ({ children, className }) => {
  const tw = __tw(className);
  return (
    <View
      style={[
        {
          height: 18,
          minWidth: 20,
          paddingHorizontal: 5,
          borderRadius: 4,
          backgroundColor: tokens.colors.surfaceSubtle,
          borderWidth: tokens.border.hairline,
          borderColor: tokens.colors.hairline,
          alignItems: 'center',
          justifyContent: 'center',
        },
        tw.viewStyle,
      ]}
    >
      {__rnTextWrap(children, {
        fontFamily: tokens.typography.monoFont,
        fontSize: 10,
        fontWeight: '500',
        color: tokens.colors.fgSubtle,
      })}
    </View>
  );
};

const TooltipProvider: React.FC<{ children?: React.ReactNode }> = ({ children }) => <>{children}</>;
const Tooltip: React.FC<{ content?: React.ReactNode; children?: React.ReactNode; side?: string }> = ({ children }) => <>{children}</>;

/* --------------------------------------------------------------------------
 * Component Implementation (1:1 Lowered from TypeScript AST)
 * ------------------------------------------------------------------------ */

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

  const containerRef = __createRnRefHook(null);
  const { active: viewportActive, inView } = useAutoPlayState(containerRef);
  const rectRefs = __createRnRefHook([]);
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

    const timer = setInterval(() => {
      if (typeof ((globalThis as any).document) !== 'undefined' && ((globalThis as any).document).hidden) return;
      setVisibleWords((prev) => {
        if (prev >= captionWords.length) {
          clearInterval(timer);
          return prev;
        }
        return prev + 1;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [mode, captionWords.length, streamNonce, inView]);

  // Subtle live dB meter update
  useEffect(() => {
    if (mode === 'idle' || (mode === 'listening' && muted)) {
      setAudioDb(-60);
      return;
    }
    if (!viewportActive) return;
    const base = activeConfig.baseDb;
    const timer = setInterval(() => {
      if (typeof ((globalThis as any).document) !== 'undefined' && ((globalThis as any).document).hidden) return;
      const jitter = mode === 'thinking' ? 3 : 6;
      const next = Math.round(base + (Math.random() - 0.5) * jitter);
      setAudioDb(Math.max(-60, Math.min(-4, next)));
    }, 520);
    return () => clearInterval(timer);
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
        rafId = requestAnimationFrame(frame);
      }
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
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
    const onKeyDown = (e: __RnKeyEvent) => {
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
    <View ref={(el) => containerRef.__bindHost?.(el)} onLayout={(e) => { containerRef.__w = e.nativeEvent.layout.width; containerRef.__h = e.nativeEvent.layout.height; containerRef.__onLayout?.(e); }} style={__tw(cn('surface-frame flex flex-col p-5 outline-none', className)).viewStyle}><View style={__tw("mb-4 flex flex-wrap items-center justify-between gap-2.5").viewStyle}><View style={__tw("flex items-center gap-2").viewStyle}><AudioLines className="h-3.5 w-3.5 text-[var(--fg-muted)]" __inheritCls={cn('surface-frame flex flex-col p-5 outline-none', className)} />
<Text style={__twText([cn('surface-frame flex flex-col p-5 outline-none', className), "text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]"])}>
            Voice Session Bar
          </Text>
<View style={[{ flexDirection: "row", flexWrap: "wrap", alignItems: "center" }, __tw("inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--surface-subtle)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]").viewStyle]}><View style={__tw(cn(
                'h-1.5 w-1.5 rounded-full transition-colors duration-200',
                activeConfig.dotClass
              )).viewStyle} />
<BlurSwapLabel text={modeLabel} shimmer={mode === 'thinking'} __inheritCls={[cn('surface-frame flex flex-col p-5 outline-none', className), "inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--surface-subtle)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]"]} /></View></View>
<LayoutGroup id="voice-waveform-mode"><View accessibilityLabel={"Voice agent mode"} accessibilityRole="tablist" style={__tw("inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--surface-muted)] p-0.5 shadow-[var(--shadow-hairline)]").viewStyle}>{MODES.map((item) => {
              const active = mode === item.id;
              return (
                <Pressable key={item.id} accessibilityRole="tab" onPress={(e) => __callRnHandler(() => handleSelectMode(item.id), __synthRnEvent(e))} style={__tw(cn(
                    'relative cursor-pointer rounded-[6px] px-2.5 py-1 text-[11px] font-medium transition-colors duration-150 select-none',
                    active
                      ? 'text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )).viewStyle}>{(Boolean(active) && <View style={__tw("absolute inset-0 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]").viewStyle} />)}
<View style={[{ flexDirection: "row", flexWrap: "wrap", alignItems: "center" }, __tw("relative z-10").viewStyle]}>{__rnTextWrap(item.label, __twText([cn('surface-frame flex flex-col p-5 outline-none', className), "relative z-10"]))}</View></Pressable>
              );
            })}</View></LayoutGroup></View>
<View style={__tw("flex flex-col rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]").viewStyle}><View style={__tw("flex flex-wrap items-center justify-between gap-3 px-3.5 py-3").viewStyle}><View style={__tw("relative flex min-w-0 flex-1 items-center").viewStyle}><Svg {...__svgRootProps(`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`, undefined, undefined, "h-[44px] w-full overflow-visible", undefined)}>{Array.from({ length: BAR_COUNT }).map((_, i) => (
                <Rect key={i} x={i * (BAR_WIDTH + BAR_GAP)} y={(SVG_HEIGHT - 4) / 2} width={BAR_WIDTH} height={4} rx={BAR_WIDTH / 2} />
              ))}</Svg></View>
<View style={__tw("flex shrink-0 items-center gap-1.5").viewStyle}><Tooltip content={muted ? 'Unmute microphone' : 'Mute microphone'}><Button size="sm" variant={muted ? 'danger' : 'secondary'} onClick={() => setMuted((m) => !m)} aria-pressed={muted} className="min-w-[76px]">{(muted ? <MicOff className="h-3.5 w-3.5" __inheritCls={cn('surface-frame flex flex-col p-5 outline-none', className)} /> : <Mic className="h-3.5 w-3.5" __inheritCls={cn('surface-frame flex flex-col p-5 outline-none', className)} />)}
{(muted ? <Text style={__twText("text-[12px] font-medium")}>{'Muted'}</Text> : <Text style={__twText("text-[12px] font-medium")}>{'Mute'}</Text>)}</Button></Tooltip>
<Tooltip content={canInterrupt
                  ? 'Barge in and switch to listening'
                  : mode === 'listening'
                    ? 'End active listening turn'
                    : 'Nothing to interrupt'}><Button size="sm" variant={canInterrupt ? 'amber' : 'ghost'} disabled={mode === 'idle'} onClick={handleInterrupt}><Hand className="h-3.5 w-3.5" __inheritCls={cn('surface-frame flex flex-col p-5 outline-none', className)} />
{(mode === 'listening' ? <Text style={__twText("text-[12px] font-medium")}>{'End turn'}</Text> : <Text style={__twText("text-[12px] font-medium")}>{'Interrupt'}</Text>)}</Button></Tooltip></View></View>
<View style={__tw("flex items-start justify-between gap-3 border-t border-[var(--hairline)] px-3.5 py-2.5").viewStyle}><View style={__tw("min-h-[38px] min-w-0 flex-1").viewStyle}><AnimatePresence mode="wait"><View key={`${mode}-${interruptedNote ? 'int' : 'std'}`} style={[{ flexDirection: "row", flexWrap: "wrap", alignItems: "center" }, __tw(cn(
                  'text-[12.5px] leading-[1.45] tracking-[-0.005em]',
                  mode === 'idle' ? 'text-[var(--fg-subtle)]' : 'text-[var(--fg)]'
                ), undefined, { opacity: 1, y: 0 }).viewStyle]}>{(Boolean(interruptedNote) && <View style={[{ flexDirection: "row", flexWrap: "wrap", alignItems: "center" }, __tw("mr-1.5 inline-flex items-center rounded-[5px] bg-amber-500/12 px-1.5 py-[1px] text-[10.5px] font-medium text-amber-700 dark:text-amber-300").viewStyle]}><Text style={__twText([cn('surface-frame flex flex-col p-5 outline-none', className), cn(
                  'text-[12.5px] leading-[1.45] tracking-[-0.005em]',
                  mode === 'idle' ? 'text-[var(--fg-subtle)]' : 'text-[var(--fg)]'
                ), "mr-1.5 inline-flex items-center rounded-[5px] bg-amber-500/12 px-1.5 py-[1px] text-[10.5px] font-medium text-amber-700 dark:text-amber-300"])}>Interrupted</Text></View>)}
{(muted && mode === 'listening' ? <Text style={__twText([cn('surface-frame flex flex-col p-5 outline-none', className), cn(
                  'text-[12.5px] leading-[1.45] tracking-[-0.005em]',
                  mode === 'idle' ? 'text-[var(--fg-subtle)]' : 'text-[var(--fg)]'
                )])}>{'Microphone muted — unmute to continue capturing speech.'}</Text> : __rnTextWrap(displayedCaption, __twText([cn('surface-frame flex flex-col p-5 outline-none', className), cn(
                  'text-[12.5px] leading-[1.45] tracking-[-0.005em]',
                  mode === 'idle' ? 'text-[var(--fg-subtle)]' : 'text-[var(--fg)]'
                )])))}
{(Boolean(isStreaming && !(muted && mode === 'listening')) && <View style={__tw("ml-1 inline-block h-[11px] w-[1.5px] translate-y-[1px] rounded-full bg-[var(--fg-subtle)] opacity-75").viewStyle} />)}</View></AnimatePresence></View>
<Tooltip content="Replay caption stream"><Button size="icon" variant="ghost" onClick={handleReplayCaption} aria-label="Replay caption" className="shrink-0 text-[var(--fg-subtle)]"><RotateCcw className="h-3 w-3" __inheritCls={[cn('surface-frame flex flex-col p-5 outline-none', className), "shrink-0 text-[var(--fg-subtle)]"]} /></Button></Tooltip></View></View>
<View style={__tw("mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--fg-subtle)]").viewStyle}><View style={[{ flexDirection: "row", flexWrap: "wrap", alignItems: "center" }, __tw("flex items-center gap-2").viewStyle]}>{(muted && mode === 'listening' ? <Text style={__twText([cn('surface-frame flex flex-col p-5 outline-none', className), "mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--fg-subtle)]"])}>Input silenced</Text> : <ShimmerText active={isShimmeringStatus} __inheritCls={[cn('surface-frame flex flex-col p-5 outline-none', className), "mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--fg-subtle)]"]}>{activeConfig.statusHint}</ShimmerText>)}</View>
<View style={__tw("flex items-center gap-2.5").viewStyle}><Text style={__twText([cn('surface-frame flex flex-col p-5 outline-none', className), "mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--fg-subtle)]", "font-mono-num"])}>
            Level <AnimatedCount value={smoothDb} suffix=" dB" className="text-[var(--fg-muted)]" __inheritCls={[cn('surface-frame flex flex-col p-5 outline-none', className), "mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--fg-subtle)]", "font-mono-num"]} />
          </Text>
<View style={[{ flexDirection: "row", flexWrap: "wrap", alignItems: "center" }, __tw("hidden items-center gap-1 sm:inline-flex").viewStyle]}><Kbd><Text style={__twText([cn('surface-frame flex flex-col p-5 outline-none', className), "mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--fg-subtle)]"])}>M</Text></Kbd>
<Text style={__twText([cn('surface-frame flex flex-col p-5 outline-none', className), "mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--fg-subtle)]"])}>mute</Text></View></View></View></View>
  );
};

export default VoiceWaveformBar;
