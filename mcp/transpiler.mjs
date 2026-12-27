const RESERVED_IDENT = new Set([
    'class', 'struct', 'enum', 'switch', 'case', 'default', 'return', 'import', 'export',
    'in', 'is', 'as', 'var', 'let', 'const', 'final', 'static', 'public', 'private',
    'void', 'null', 'true', 'false', 'for', 'while', 'do', 'if', 'else', 'try', 'catch',
    'continue', 'break', 'new', 'this', 'super', 'extends', 'implements', 'with',
]);
function toPascal(id) {
    const raw = id
        .split(/[^a-zA-Z0-9]+/)
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join('');
    const safe = /^[0-9]/.test(raw) ? `Ui${raw}` : raw || 'AgentComponent';
    return RESERVED_IDENT.has(safe.toLowerCase()) ? `${safe}Card` : safe;
}
function toSnake(id) {
    const raw = id
        .replace(/[^a-zA-Z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .toLowerCase();
    const safe = /^[0-9]/.test(raw) ? `ui_${raw}` : raw || 'agent_component';
    return RESERVED_IDENT.has(safe) ? `${safe}_widget` : safe;
}
function toKebab(id) {
    const raw = id
        .replace(/[^a-zA-Z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .toLowerCase();
    return /^[0-9]/.test(raw) ? `ui-${raw}` : raw || 'agent-component';
}
function cleanText(raw, maxLen = 120) {
    return raw
        .replace(/[\r\n\t]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, maxLen);
}
function escTs(s) {
    return JSON.stringify(s);
}
function escDart(s) {
    return ("'" +
        s
            .replace(/\\/g, '\\\\')
            .replace(/'/g, "\\'")
            .replace(/\$/g, '\\$')
            .replace(/\r/g, '\\r')
            .replace(/\n/g, '\\n')
            .replace(/\t/g, '\\t') +
        "'");
}
function escSwift(s) {
    return ('"' +
        s
            .replace(/\\/g, '\\\\')
            .replace(/"/g, '\\"')
            .replace(/\r/g, '\\r')
            .replace(/\n/g, '\\n')
            .replace(/\t/g, '\\t') +
        '"');
}
function escHtml(s) {
    return s
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}
function detectAccent(code, category) {
    if (/emerald-|green-|#10b981|#1e9e68/i.test(code))
        return 'green';
    if (/amber-|orange-|#f59e0b|#d97706/i.test(code))
        return 'amber';
    if (/rose-|red-|#ef4444|#e5484d/i.test(code))
        return 'red';
    if (/violet-|purple-|indigo-|#8b5cf6|#6b5bc6/i.test(code))
        return 'violet';
    if (/sky-|blue-|#0ea5e9|#0190fe/i.test(code))
        return 'blue';
    if (category === 'observability' || category === 'data')
        return 'blue';
    if (category === 'control')
        return 'amber';
    if (category === 'orchestration' || category === 'collaboration')
        return 'green';
    if (category === 'prompts' || category === 'spatial')
        return 'violet';
    return 'blue';
}
function hexForAccent(accent) {
    const map = {
        blue: '#0190fe',
        green: '#1e9e68',
        amber: '#d97706',
        red: '#e5484d',
        violet: '#6b5bc6',
        slate: '#64748b',
    };
    return map[accent];
}
class LiteralReader {
    i = 0;
    src;
    constructor(src) {
        this.src = src;
    }
    skipWsAndComments() {
        const n = this.src.length;
        while (this.i < n) {
            const ch = this.src[this.i];
            if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
                this.i++;
                continue;
            }
            if (ch === '/' && this.src[this.i + 1] === '/') {
                this.i += 2;
                while (this.i < n && this.src[this.i] !== '\n')
                    this.i++;
                continue;
            }
            if (ch === '/' && this.src[this.i + 1] === '*') {
                this.i += 2;
                while (this.i < n - 1 && !(this.src[this.i] === '*' && this.src[this.i + 1] === '/'))
                    this.i++;
                this.i = Math.min(n, this.i + 2);
                continue;
            }
            break;
        }
    }
    readString() {
        const quote = this.src[this.i];
        if (quote !== "'" && quote !== '"' && quote !== '`')
            return null;
        this.i++;
        let out = '';
        const n = this.src.length;
        while (this.i < n) {
            const ch = this.src[this.i++];
            if (ch === '\\' && this.i < n) {
                const next = this.src[this.i++];
                if (next === 'n')
                    out += '\n';
                else if (next === 't')
                    out += '\t';
                else if (next === 'r')
                    out += '\r';
                else
                    out += next;
                continue;
            }
            if (quote === '`' && ch === '$' && this.src[this.i] === '{') {
                // Skip template interpolation safely
                let depth = 1;
                this.i++;
                while (this.i < n && depth > 0) {
                    if (this.src[this.i] === '{')
                        depth++;
                    else if (this.src[this.i] === '}')
                        depth--;
                    this.i++;
                }
                continue;
            }
            if (ch === quote)
                return out;
            out += ch;
        }
        return out;
    }
    skipUnknownExpr() {
        const n = this.src.length;
        let depthParen = 0;
        let depthBrace = 0;
        let depthBracket = 0;
        while (this.i < n) {
            const ch = this.src[this.i];
            if (ch === "'" || ch === '"' || ch === '`') {
                this.readString();
                continue;
            }
            if (ch === '(')
                depthParen++;
            else if (ch === ')') {
                if (depthParen === 0)
                    break;
                depthParen--;
            }
            else if (ch === '{')
                depthBrace++;
            else if (ch === '}') {
                if (depthBrace === 0 && depthParen === 0 && depthBracket === 0)
                    break;
                depthBrace--;
            }
            else if (ch === '[')
                depthBracket++;
            else if (ch === ']') {
                if (depthBracket === 0 && depthParen === 0 && depthBrace === 0)
                    break;
                depthBracket--;
            }
            else if (ch === ',' && depthParen === 0 && depthBrace === 0 && depthBracket === 0) {
                break;
            }
            this.i++;
        }
    }
    readValue(depth = 0) {
        if (depth > 4) {
            this.skipUnknownExpr();
            return null;
        }
        this.skipWsAndComments();
        const ch = this.src[this.i];
        if (!ch)
            return null;
        if (ch === "'" || ch === '"' || ch === '`') {
            const s = this.readString();
            this.skipTsAssertion();
            return s;
        }
        if (ch === '[')
            return this.readArray(depth + 1);
        if (ch === '{')
            return this.readObject(depth + 1);
        const rest = this.src.slice(this.i);
        const numMatch = rest.match(/^-?\d+(?:\.\d+)?/);
        if (numMatch) {
            this.i += numMatch[0].length;
            this.skipTsAssertion();
            return Number(numMatch[0]);
        }
        if (rest.startsWith('true') && !/[a-zA-Z0-9_$]/.test(rest[4] || '')) {
            this.i += 4;
            this.skipTsAssertion();
            return true;
        }
        if (rest.startsWith('false') && !/[a-zA-Z0-9_$]/.test(rest[5] || '')) {
            this.i += 5;
            this.skipTsAssertion();
            return false;
        }
        if (rest.startsWith('null') && !/[a-zA-Z0-9_$]/.test(rest[4] || '')) {
            this.i += 4;
            this.skipTsAssertion();
            return null;
        }
        this.skipUnknownExpr();
        return null;
    }
    skipTsAssertion() {
        this.skipWsAndComments();
        if (this.src.slice(this.i, this.i + 3) === 'as ' || this.src.slice(this.i, this.i + 3) === 'as\n') {
            this.i += 2;
            this.skipUnknownExpr();
        }
    }
    readArray(depth = 0) {
        const out = [];
        this.skipWsAndComments();
        if (this.src[this.i] !== '[')
            return out;
        this.i++;
        const n = this.src.length;
        while (this.i < n && out.length < 24) {
            this.skipWsAndComments();
            if (this.src[this.i] === ']') {
                this.i++;
                break;
            }
            if (this.src[this.i] === ',') {
                this.i++;
                continue;
            }
            const val = this.readValue(depth);
            if (val !== null)
                out.push(val);
            this.skipWsAndComments();
            if (this.src[this.i] === ',')
                this.i++;
            else if (this.src[this.i] === ']') {
                this.i++;
                break;
            }
            else {
                this.skipUnknownExpr();
                if (this.src[this.i] === ',')
                    this.i++;
                else
                    break;
            }
        }
        return out;
    }
    readObject(depth = 0) {
        const obj = {};
        this.skipWsAndComments();
        if (this.src[this.i] !== '{')
            return obj;
        this.i++;
        const n = this.src.length;
        let safety = 0;
        while (this.i < n && safety++ < 32) {
            this.skipWsAndComments();
            if (this.src[this.i] === '}') {
                this.i++;
                break;
            }
            if (this.src[this.i] === ',') {
                this.i++;
                continue;
            }
            let key = '';
            if (this.src[this.i] === "'" || this.src[this.i] === '"') {
                key = this.readString() ?? '';
            }
            else {
                const km = this.src.slice(this.i).match(/^[a-zA-Z_$][a-zA-Z0-9_$]*/);
                if (!km) {
                    this.skipUnknownExpr();
                    if (this.src[this.i] === ',')
                        this.i++;
                    continue;
                }
                key = km[0];
                this.i += key.length;
            }
            this.skipWsAndComments();
            if (this.src[this.i] === ':') {
                this.i++;
                const val = this.readValue(depth);
                if (key && val !== null)
                    obj[key] = val;
            }
            else {
                this.skipUnknownExpr();
            }
            this.skipWsAndComments();
            if (this.src[this.i] === ',')
                this.i++;
            else if (this.src[this.i] === '}') {
                this.i++;
                break;
            }
        }
        return obj;
    }
}
function extractConstArrays(code) {
    const results = [];
    const regex = /\bconst\s+([A-Za-z_][A-Za-z0-9_]*)\s*(?::[^=;\n]{1,120})?=\s*\[/g;
    let m;
    while ((m = regex.exec(code)) !== null && results.length < 14) {
        const bracketStart = m.index + m[0].length - 1;
        const reader = new LiteralReader(code.slice(bracketStart, bracketStart + 8000));
        const values = reader.readArray(0);
        if (values.length > 0) {
            results.push({ name: m[1], values });
        }
    }
    return results;
}
function pickStr(obj, keys) {
    for (const k of keys) {
        const v = obj[k];
        if (typeof v === 'string' && v.trim())
            return cleanText(v, 110);
    }
    return '';
}
function pickNum(obj, keys) {
    for (const k of keys) {
        const v = obj[k];
        if (typeof v === 'number' && Number.isFinite(v))
            return v;
    }
    return null;
}
function pickBool(obj, keys) {
    for (const k of keys) {
        const v = obj[k];
        if (typeof v === 'boolean')
            return v;
    }
    return null;
}
function pickNumSeries(obj) {
    for (const v of Object.values(obj)) {
        if (Array.isArray(v) && v.length >= 2 && v.every((x) => typeof x === 'number' && Number.isFinite(x))) {
            return v;
        }
    }
    return null;
}
function accentFromHexOrStatus(raw, fallback) {
    const lower = raw.toLowerCase();
    if (/done|ok|pass|active|verified|approved|success|online|healthy|open|#10b981|#1e9e68|emerald|green/.test(lower)) {
        return 'green';
    }
    if (/warn|pending|wait|pause|review|retry|amber|yellow|#f59e0b|#d97706/.test(lower))
        return 'amber';
    if (/fail|err|block|reject|danger|critical|red|rose|#ef4444|#e5484d/.test(lower))
        return 'red';
    if (/violet|purple|indigo|reasoning|prompt|#8b5cf6|#6b5bc6/.test(lower))
        return 'violet';
    if (/run|info|sky|blue|stream|#0ea5e9|#0190fe/.test(lower))
        return 'blue';
    return fallback;
}
function extractComponentModel(payload) {
    const code = payload.tsxCode || '';
    const pascalName = toPascal(payload.id);
    const snakeName = toSnake(payload.id);
    const kebabName = toKebab(payload.id);
    const accent = detectAccent(code, payload.category);
    const constArrays = extractConstArrays(code);
    let tabs = [];
    let chartSeries = [];
    const rawObjects = [];
    for (const arr of constArrays) {
        const allStrings = arr.values.every((v) => typeof v === 'string');
        const allNumbers = arr.values.every((v) => typeof v === 'number');
        const allObjects = arr.values.every((v) => v && typeof v === 'object' && !Array.isArray(v));
        if (allStrings && arr.values.length >= 2 && arr.values.length <= 7 && tabs.length === 0) {
            tabs = arr.values
                .map((s) => cleanText(s, 28))
                .filter((s) => s.length > 0 && !s.startsWith('#') && !s.startsWith('http'));
        }
        else if (allNumbers && arr.values.length >= 4 && chartSeries.length === 0) {
            chartSeries = arr.values.slice(0, 16);
        }
        else if (allObjects && arr.values.length >= 2 && rawObjects.length === 0) {
            for (const o of arr.values.slice(0, 7)) {
                rawObjects.push(o);
            }
        }
    }
    // Extract items from object arrays or string arrays or fallback domain items
    const items = [];
    if (rawObjects.length > 0) {
        const extractedNums = [];
        for (let idx = 0; idx < rawObjects.length; idx++) {
            const obj = rawObjects[idx];
            const title = pickStr(obj, ['title', 'name', 'label', 'heading', 'step', 'action', 'tool', 'model', 'agent', 'key', 'path', 'command', 'text']) ||
                `${payload.name} ${idx + 1}`;
            const subtitle = pickStr(obj, ['subtitle', 'description', 'desc', 'summary', 'quote', 'detail', 'body', 'message', 'domain', 'author', 'role', 'target', 'url', 'note']) ||
                '';
            const badge = pickStr(obj, ['tag', 'status', 'state', 'badge', 'category', 'family', 'track', 'kind', 'type', 'tier', 'env', 'phase', 'level', 'unit']) ||
                '';
            const meta = pickStr(obj, ['savedAt', 'time', 'timestamp', 'duration', 'latency', 'cost', 'delta', 'version', 'eta', 'date', 'owner']) ||
                '';
            const detail = pickStr(obj, ['quote', 'detail', 'snippet', 'code', 'payload', 'reason', 'output', 'url']) ||
                subtitle;
            const series = pickNumSeries(obj);
            if (series && chartSeries.length === 0) {
                chartSeries = series.slice(0, 12);
            }
            const startSec = pickNum(obj, ['startSec', 'start', 'offset']);
            const endSec = pickNum(obj, ['endSec', 'end']);
            let numVal = pickNum(obj, ['score', 'value', 'pct', 'percent', 'progress', 'count', 'tokens', 'ms', 'latencyMs', 'cost', 'amount', 'weight', 'rate', 'durationSec']) ??
                (series ? series[series.length - 1] : null) ??
                (startSec !== null && endSec !== null ? Number((endSec - startSec).toFixed(1)) : null);
            if (numVal === null)
                numVal = Math.max(18, 92 - idx * 11);
            extractedNums.push(Math.abs(numVal));
            const activeBool = pickBool(obj, ['pinned', 'enabled', 'active', 'checked', 'selected', 'approved', 'done', 'open']);
            const colorHint = pickStr(obj, ['color', 'tone', 'status', 'state', 'level', 'tag']);
            items.push({
                id: pickStr(obj, ['id', 'key']) || `item-${idx + 1}`,
                title,
                subtitle: subtitle === title ? '' : subtitle,
                badge: badge || (activeBool === true ? 'Active' : activeBool === false ? 'Idle' : `0${idx + 1}`),
                meta: meta ||
                    (startSec !== null && endSec !== null
                        ? `${startSec}s–${endSec}s`
                        : Number.isFinite(numVal)
                            ? String(numVal)
                            : ''),
                detail: detail === title ? subtitle || payload.description : detail,
                value: numVal,
                maxValue: 100,
                active: activeBool ?? idx === 0,
                accent: colorHint ? accentFromHexOrStatus(colorHint, accent) : accent,
            });
        }
        const maxVal = Math.max(...extractedNums, 1);
        for (const item of items) {
            item.maxValue = maxVal <= 1 ? 1 : maxVal <= 100 ? 100 : Math.ceil(maxVal * 1.15);
        }
    }
    else if (tabs.length >= 2) {
        for (let idx = 0; idx < tabs.length; idx++) {
            items.push({
                id: `opt-${idx + 1}`,
                title: tabs[idx],
                subtitle: payload.description,
                badge: idx === 0 ? 'Active' : 'Ready',
                meta: `${88 - idx * 7}%`,
                detail: payload.description,
                value: Math.max(24, 88 - idx * 12),
                maxValue: 100,
                active: idx === 0,
                accent,
            });
        }
    }
    else {
        // Extract concise string literals from component as realistic state items
        const foundStrings = [];
        const strRe = /['"]([A-Z][a-zA-Z0-9 .:/_-]{2,42})['"]/g;
        let sm;
        while ((sm = strRe.exec(code)) !== null && foundStrings.length < 4) {
            const candidate = cleanText(sm[1], 44);
            if (!foundStrings.includes(candidate) &&
                !/^(React|lucide|motion|M\d|rgba|hsl|cubic|px|rem|var\()/i.test(candidate)) {
                foundStrings.push(candidate);
            }
        }
        const labels = foundStrings.length >= 2
            ? foundStrings
            : [`${payload.name} · Primary`, `${payload.name} · Secondary`, `${payload.name} · Detail`];
        labels.forEach((lbl, idx) => {
            items.push({
                id: `state-${idx + 1}`,
                title: lbl,
                subtitle: payload.description,
                badge: idx === 0 ? 'Active' : 'Ready',
                meta: `${92 - idx * 9}%`,
                detail: payload.description,
                value: Math.max(28, 92 - idx * 14),
                maxValue: 100,
                active: idx === 0,
                accent,
            });
        });
    }
    // Derive distinct category tabs from item badges if no explicit string array existed
    if (tabs.length === 0) {
        const distinctBadges = [...new Set(items.map((i) => i.badge).filter(Boolean))];
        if (distinctBadges.length >= 2 && distinctBadges.length <= 5) {
            tabs = ['All', ...distinctBadges];
        }
    }
    const hasSvg = /<svg\b/i.test(code);
    const hasTimeline = /startSec|endSec|timeline|playhead|step|pipeline|stage/i.test(payload.id + ' ' + code);
    const hasChart = hasSvg ||
        chartSeries.length >= 4 ||
        /chart|spark|trend|meter|gauge|bar|histogram|donut|funnel|burn|rate|race|forecast/i.test(payload.id);
    const hasInput = /<input\b(?![^>]*type=['"](?:range|checkbox|radio)['"])|<textarea\b/i.test(code);
    const hasSlider = /type=['"]range['"]|slider/i.test(code);
    const hasExpandable = /FoldPanel|Accordion|ChevronDown|openId|expanded/i.test(code);
    const hasToggle = /toggle|pinned|Switch|checkbox|enabled|active/i.test(code);
    const hasCopy = /CopyMorphButton|clipboard\.writeText/i.test(code);
    const hasAutoPlay = /useAutoPlayState|setInterval/i.test(code);
    if (hasChart && chartSeries.length < 4) {
        chartSeries = items.map((i) => Math.max(10, Math.round((i.value / i.maxValue) * 100)));
        if (chartSeries.length < 4)
            chartSeries = [42, 58, 53, 74, 69, 88, 94];
    }
    const placeholderMatch = code.match(/placeholder=['"]([^'"]{3,64})['"]/);
    const inputPlaceholder = placeholderMatch ? cleanText(placeholderMatch[1], 60) : `Add item to ${payload.name}...`;
    const minMatch = code.match(/\bmin=\{?(-?\d+(?:\.\d+)?)\}?/);
    const maxMatch = code.match(/\bmax=\{?(-?\d+(?:\.\d+)?)\}?/);
    const sliderMin = minMatch ? Number(minMatch[1]) : 0;
    const sliderMax = maxMatch && Number(maxMatch[1]) > sliderMin ? Number(maxMatch[1]) : 100;
    const sliderInitial = Math.round((sliderMin + sliderMax) * 0.64);
    const primaryActionLabel = /approve/i.test(code)
        ? 'Approve'
        : /confirm/i.test(code)
            ? 'Confirm'
            : /run|execute|start/i.test(code)
                ? 'Run'
                : hasCopy
                    ? 'Copy'
                    : 'Select';
    const secondaryActionLabel = /reject|deny|cancel/i.test(code)
        ? 'Dismiss'
        : /reset|replay/i.test(code)
            ? 'Reset'
            : hasAutoPlay
                ? 'Pause'
                : 'Toggle';
    let archetype = 'interactive-list';
    if (hasChart)
        archetype = 'chart';
    else if (hasTimeline)
        archetype = 'timeline';
    else if (hasInput)
        archetype = 'workspace-input';
    else if (hasSlider || hasToggle)
        archetype = 'control-panel';
    return {
        id: payload.id,
        name: payload.name,
        pascalName,
        snakeName,
        kebabName,
        category: payload.category,
        description: cleanText(payload.description || payload.name, 160),
        archetype,
        accent,
        tabs: tabs.slice(0, 6),
        items: items.slice(0, 7),
        chartSeries: chartSeries.slice(0, 12),
        primaryActionLabel,
        secondaryActionLabel,
        hasChart,
        hasTimeline,
        hasInput,
        inputPlaceholder,
        hasSlider,
        sliderMin,
        sliderMax,
        sliderInitial,
        hasExpandable,
        hasToggle,
        hasCopy,
        hasAutoPlay,
    };
}
function buildSvgPolylinePoints(series, width = 320, height = 84, pad = 8) {
    if (series.length < 2)
        return `0,${height - pad} ${width},${pad}`;
    const min = Math.min(...series);
    const max = Math.max(...series);
    const span = Math.max(max - min, 1);
    return series
        .map((v, idx) => {
        const x = pad + (idx / (series.length - 1)) * (width - pad * 2);
        const y = height - pad - ((v - min) / span) * (height - pad * 2);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
        .join(' ');
}
// ── 1. Vue 3 SFC Emitter (.vue) ──────────────────────────────────────────────
function emitVue(m) {
    const accentHex = hexForAccent(m.accent);
    const itemsJson = JSON.stringify(m.items, null, 2);
    const tabsJson = JSON.stringify(m.tabs);
    const seriesJson = JSON.stringify(m.chartSeries);
    const svgPoints = buildSvgPolylinePoints(m.chartSeries);
    const content = `<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';

export interface ${m.pascalName}Item {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  meta: string;
  detail: string;
  value: number;
  maxValue: number;
  active: boolean;
}

const DEFAULT_ITEMS: ${m.pascalName}Item[] = ${itemsJson};
const TABS: string[] = ${tabsJson};
const SERIES: number[] = ${seriesJson};

const props = withDefaults(
  defineProps<{
    title?: string;
    description?: string;
    items?: ${m.pascalName}Item[];
  }>(),
  {
    title: ${escTs(m.name)},
    description: ${escTs(m.description)},
  }
);

const emit = defineEmits<{
  select: [item: ${m.pascalName}Item];
  action: [item: ${m.pascalName}Item];
}>();

const localItems = ref<${m.pascalName}Item[]>(
  (props.items ?? DEFAULT_ITEMS).map((item) => ({ ...item }))
);
const activeTab = ref<string>(TABS[0] ?? 'All');
const selectedId = ref<string>(localItems.value[0]?.id ?? '');
const expandedId = ref<string | null>(${m.hasExpandable ? 'localItems.value[0]?.id ?? null' : 'null'});
const draftText = ref('');
const sliderValue = ref(${m.sliderInitial});
const playing = ref(${m.hasAutoPlay ? 'true' : 'false'});
const copiedId = ref<string | null>(null);

const visibleItems = computed(() => {
  const list = localItems.value;
  if (!activeTab.value || activeTab.value === 'All') return list;
  const filtered = list.filter(
    (item) =>
      item.badge.toLowerCase() === activeTab.value.toLowerCase() ||
      item.title.toLowerCase().includes(activeTab.value.toLowerCase())
  );
  return filtered.length > 0 ? filtered : list;
});

const selectedItem = computed(
  () => visibleItems.value.find((i) => i.id === selectedId.value) ?? visibleItems.value[0]
);

const activeCount = computed(() => localItems.value.filter((i) => i.active).length);

function selectItem(item: ${m.pascalName}Item) {
  playing.value = false;
  selectedId.value = item.id;
  if (${m.hasExpandable ? 'true' : 'false'}) {
    expandedId.value = expandedId.value === item.id ? null : item.id;
  }
  emit('select', item);
}

function toggleItem(item: ${m.pascalName}Item) {
  playing.value = false;
  item.active = !item.active;
  emit('action', item);
}

function addDraftItem() {
  const text = draftText.value.trim();
  if (!text) return;
  playing.value = false;
  const next: ${m.pascalName}Item = {
    id: \`item-\${Date.now()}\`,
    title: text,
    subtitle: props.description,
    badge: 'Active',
    meta: 'Just now',
    detail: text,
    value: 84,
    maxValue: 100,
    active: true,
  };
  localItems.value.unshift(next);
  selectedId.value = next.id;
  draftText.value = '';
}

async function copyItem(item: ${m.pascalName}Item) {
  try {
    await navigator.clipboard?.writeText(item.detail || item.title);
    copiedId.value = item.id;
    window.setTimeout(() => {
      if (copiedId.value === item.id) copiedId.value = null;
    }, 1400);
  } catch {
    // Clipboard unavailable
  }
}

let timer: number | null = null;
onMounted(() => {
  if (!playing.value || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  timer = window.setInterval(() => {
    if (!playing.value || visibleItems.value.length < 2) return;
    const idx = visibleItems.value.findIndex((i) => i.id === selectedId.value);
    const next = visibleItems.value[(idx + 1) % visibleItems.value.length];
    if (next) selectedId.value = next.id;
  }, 2400);
});

onUnmounted(() => {
  if (timer !== null) window.clearInterval(timer);
});
</script>

<template>
  <section class="aui-frame" :style="{ '--aui-accent': '${accentHex}' }">
    <header class="aui-header">
      <div class="aui-heading">
        <h3 class="aui-title">{{ title }}</h3>
        <p class="aui-desc">{{ description }}</p>
      </div>
      <div class="aui-header-meta">
        <span class="aui-pill">{{ activeCount }} / {{ localItems.length }}</span>
        <button
          v-if="${m.hasAutoPlay ? 'true' : 'false'}"
          type="button"
          class="aui-btn"
          @click="playing = !playing"
        >
          {{ playing ? 'Pause' : 'Play' }}
        </button>
      </div>
    </header>

    <div v-if="TABS.length > 0" class="aui-tabs" role="tablist">
      <button
        v-for="tab in TABS"
        :key="tab"
        type="button"
        role="tab"
        :aria-selected="activeTab === tab"
        :class="['aui-tab', { 'is-active': activeTab === tab }]"
        @click="playing = false; activeTab = tab"
      >
        {{ tab }}
      </button>
    </div>

    <div v-if="${m.hasChart ? 'true' : 'false'} && SERIES.length > 1" class="aui-chart-box">
      <svg viewBox="0 0 320 84" class="aui-svg" preserveAspectRatio="none" aria-hidden="true">
        <polyline
          fill="none"
          stroke="var(--aui-accent)"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          points="${svgPoints}"
        />
      </svg>
    </div>

    <div v-if="${m.hasSlider ? 'true' : 'false'}" class="aui-slider-row">
      <input
        v-model.number="sliderValue"
        type="range"
        min="${m.sliderMin}"
        max="${m.sliderMax}"
        class="aui-range"
      />
      <span class="aui-mono">{{ sliderValue }}</span>
    </div>

    <form v-if="${m.hasInput ? 'true' : 'false'}" class="aui-input-row" @submit.prevent="addDraftItem">
      <input
        v-model="draftText"
        type="text"
        placeholder="${escHtml(m.inputPlaceholder)}"
        class="aui-input"
      />
      <button type="submit" class="aui-btn aui-btn-primary">Add</button>
    </form>

    <div class="aui-list">
      <div
        v-for="item in visibleItems"
        :key="item.id"
        :class="['aui-row', { 'is-selected': selectedId === item.id }]"
        @click="selectItem(item)"
      >
        <div class="aui-row-top">
          <div class="aui-row-main">
            <span class="aui-dot" :class="{ 'is-on': item.active }" />
            <div class="aui-row-text">
              <div class="aui-row-title">{{ item.title }}</div>
              <div v-if="item.subtitle" class="aui-row-sub">{{ item.subtitle }}</div>
            </div>
          </div>
          <div class="aui-row-right">
            <span v-if="item.badge" class="aui-badge">{{ item.badge }}</span>
            <span v-if="item.meta" class="aui-mono">{{ item.meta }}</span>
            <button
              v-if="${m.hasCopy ? 'true' : 'false'}"
              type="button"
              class="aui-btn"
              @click.stop="copyItem(item)"
            >
              {{ copiedId === item.id ? 'Copied' : 'Copy' }}
            </button>
            <button
              v-if="${m.hasToggle ? 'true' : 'false'}"
              type="button"
              class="aui-btn"
              @click.stop="toggleItem(item)"
            >
              {{ item.active ? 'On' : 'Off' }}
            </button>
          </div>
        </div>

        <div class="aui-bar-track">
          <div
            class="aui-bar-fill"
            :style="{ width: Math.min(100, Math.max(8, (item.value / Math.max(item.maxValue, 1)) * 100)) + '%' }"
          />
        </div>

        <p v-if="expandedId === item.id && item.detail" class="aui-detail">
          {{ item.detail }}
        </p>
      </div>
    </div>

    <footer v-if="selectedItem" class="aui-footer">
      <span>{{ selectedItem.title }}</span>
      <span class="aui-mono">{{ selectedItem.meta || selectedItem.badge }}</span>
    </footer>
  </section>
</template>

<style scoped>
.aui-frame {
  background: var(--surface, #ffffff);
  color: var(--fg, #0f172a);
  border: 0.5px solid var(--hairline, rgba(15, 23, 42, 0.08));
  border-radius: 14px;
  padding: 18px;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 12px rgba(15, 23, 42, 0.03);
  font-family: Inter, Geist, system-ui, sans-serif;
}
.aui-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 12px; }
.aui-title { margin: 0; font-size: 13.5px; font-weight: 600; letter-spacing: -0.015em; color: var(--fg-strong, #0c1220); }
.aui-desc { margin: 2px 0 0; font-size: 11.5px; color: var(--fg-muted, rgba(15, 23, 42, 0.62)); }
.aui-header-meta { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
.aui-pill { font-variant-numeric: tabular-nums; font-size: 11px; padding: 2px 8px; border-radius: 999px; background: var(--surface-subtle, rgba(15, 23, 42, 0.03)); border: 0.5px solid var(--hairline, rgba(15, 23, 42, 0.08)); }
.aui-tabs { display: inline-flex; flex-wrap: wrap; gap: 4px; padding: 3px; border-radius: 9px; background: var(--surface-subtle, rgba(15, 23, 42, 0.03)); border: 0.5px solid var(--hairline, rgba(15, 23, 42, 0.08)); margin-bottom: 12px; }
.aui-tab { border: 0; background: transparent; padding: 4px 9px; border-radius: 6px; font-size: 11px; font-weight: 500; color: var(--fg-muted, rgba(15, 23, 42, 0.62)); cursor: pointer; transition: all 180ms cubic-bezier(0.22, 1, 0.36, 1); }
.aui-tab.is-active { background: var(--surface, #ffffff); color: var(--fg-strong, #0c1220); box-shadow: 0 1px 2px rgba(15, 23, 42, 0.07); }
.aui-chart-box { margin-bottom: 12px; padding: 10px 12px; border-radius: 10px; background: var(--surface-subtle, rgba(15, 23, 42, 0.028)); border: 0.5px solid var(--hairline, rgba(15, 23, 42, 0.08)); }
.aui-svg { width: 100%; height: 68px; display: block; }
.aui-slider-row, .aui-input-row { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }
.aui-range { flex: 1; accent-color: var(--aui-accent); }
.aui-input { flex: 1; height: 30px; padding: 0 10px; border-radius: 7px; border: 0.5px solid var(--hairline-strong, rgba(15, 23, 42, 0.14)); background: var(--surface-subtle, rgba(15, 23, 42, 0.025)); font-size: 12px; color: inherit; }
.aui-list { display: flex; flex-direction: column; gap: 7px; }
.aui-row { padding: 10px 12px; border-radius: 9px; background: var(--surface-subtle, rgba(15, 23, 42, 0.028)); border: 0.5px solid var(--hairline, rgba(15, 23, 42, 0.08)); cursor: pointer; transition: border-color 180ms cubic-bezier(0.22, 1, 0.36, 1), background-color 180ms ease; }
.aui-row.is-selected { border-color: var(--aui-accent); background: rgba(1, 144, 254, 0.04); }
.aui-row-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.aui-row-main { display: flex; align-items: center; gap: 8px; min-width: 0; }
.aui-dot { width: 7px; height: 7px; border-radius: 999px; background: rgba(15, 23, 42, 0.22); flex-shrink: 0; transition: background-color 180ms ease; }
.aui-dot.is-on { background: var(--aui-accent); }
.aui-row-text { min-width: 0; }
.aui-row-title { font-size: 12.5px; font-weight: 500; color: var(--fg-strong, #0c1220); }
.aui-row-sub { font-size: 11px; color: var(--fg-muted, rgba(15, 23, 42, 0.62)); }
.aui-row-right { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
.aui-badge { font-size: 10.5px; font-weight: 500; padding: 2px 7px; border-radius: 999px; background: var(--surface, #fff); border: 0.5px solid var(--hairline, rgba(15, 23, 42, 0.08)); }
.aui-mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-variant-numeric: tabular-nums; font-size: 11px; color: var(--fg-muted, rgba(15, 23, 42, 0.62)); }
.aui-btn { height: 24px; padding: 0 8px; border-radius: 6px; border: 0.5px solid var(--hairline, rgba(15, 23, 42, 0.12)); background: var(--surface, #fff); font-size: 11px; font-weight: 500; cursor: pointer; }
.aui-btn-primary { background: #111318; color: #fff; border-color: #111318; }
.aui-bar-track { margin-top: 8px; height: 4px; border-radius: 999px; background: rgba(15, 23, 42, 0.06); overflow: hidden; }
.aui-bar-fill { height: 100%; border-radius: 999px; background: var(--aui-accent); transition: width 360ms cubic-bezier(0.22, 1, 0.36, 1); }
.aui-detail { margin: 8px 0 0; padding-top: 8px; border-top: 0.5px solid var(--hairline, rgba(15, 23, 42, 0.08)); font-size: 11.5px; line-height: 1.5; color: var(--fg-muted, rgba(15, 23, 42, 0.62)); }
.aui-footer { margin-top: 12px; padding-top: 10px; border-top: 0.5px solid var(--hairline, rgba(15, 23, 42, 0.08)); display: flex; justify-content: space-between; font-size: 11.5px; color: var(--fg-muted, rgba(15, 23, 42, 0.62)); }
</style>
`;
    return {
        fileName: `${m.pascalName}.vue`,
        extension: '.vue',
        dependencies: ['vue'],
        content,
        extractedSummary: {
            archetype: m.archetype,
            itemCount: m.items.length,
            tabCount: m.tabs.length,
            hasChart: m.hasChart,
            hasInput: m.hasInput,
            hasSlider: m.hasSlider,
            hasExpandable: m.hasExpandable,
            hasAutoPlay: m.hasAutoPlay,
        },
    };
}
// ── 2. Svelte 5 Runes Emitter (.svelte) ──────────────────────────────────────
function emitSvelte(m) {
    const accentHex = hexForAccent(m.accent);
    const itemsJson = JSON.stringify(m.items, null, 2);
    const tabsJson = JSON.stringify(m.tabs);
    const seriesJson = JSON.stringify(m.chartSeries);
    const svgPoints = buildSvgPolylinePoints(m.chartSeries);
    const content = `<script lang="ts">
  export interface ${m.pascalName}Item {
    id: string;
    title: string;
    subtitle: string;
    badge: string;
    meta: string;
    detail: string;
    value: number;
    maxValue: number;
    active: boolean;
  }

  const DEFAULT_ITEMS: ${m.pascalName}Item[] = ${itemsJson};
  const TABS: string[] = ${tabsJson};
  const SERIES: number[] = ${seriesJson};

  interface Props {
    title?: string;
    description?: string;
    initialItems?: ${m.pascalName}Item[];
  }

  let {
    title = ${escTs(m.name)},
    description = ${escTs(m.description)},
    initialItems = DEFAULT_ITEMS,
  }: Props = $props();

  let items = $state<${m.pascalName}Item[]>(initialItems.map((i) => ({ ...i })));
  let activeTab = $state<string>(TABS[0] ?? 'All');
  let selectedId = $state<string>(initialItems[0]?.id ?? '');
  let expandedId = $state<string | null>(${m.hasExpandable ? 'initialItems[0]?.id ?? null' : 'null'});
  let draftText = $state('');
  let sliderValue = $state(${m.sliderInitial});
  let playing = $state(${m.hasAutoPlay ? 'true' : 'false'});

  const visibleItems = $derived.by(() => {
    if (!activeTab || activeTab === 'All') return items;
    const matched = items.filter(
      (i) =>
        i.badge.toLowerCase() === activeTab.toLowerCase() ||
        i.title.toLowerCase().includes(activeTab.toLowerCase())
    );
    return matched.length > 0 ? matched : items;
  });

  const selectedItem = $derived(visibleItems.find((i) => i.id === selectedId) ?? visibleItems[0]);
  const activeCount = $derived(items.filter((i) => i.active).length);

  $effect(() => {
    if (!playing || visibleItems.length < 2) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      const idx = visibleItems.findIndex((i) => i.id === selectedId);
      const next = visibleItems[(idx + 1) % visibleItems.length];
      if (next) selectedId = next.id;
    }, 2400);
    return () => window.clearInterval(id);
  });

  function selectItem(item: ${m.pascalName}Item) {
    playing = false;
    selectedId = item.id;
    if (${m.hasExpandable ? 'true' : 'false'}) {
      expandedId = expandedId === item.id ? null : item.id;
    }
  }

  function toggleItem(itemId: string) {
    playing = false;
    items = items.map((i) => (i.id === itemId ? { ...i, active: !i.active } : i));
  }

  function addDraftItem(e: SubmitEvent) {
    e.preventDefault();
    const text = draftText.trim();
    if (!text) return;
    playing = false;
    const next: ${m.pascalName}Item = {
      id: \`item-\${Date.now()}\`,
      title: text,
      subtitle: description,
      badge: 'Active',
      meta: 'Just now',
      detail: text,
      value: 84,
      maxValue: 100,
      active: true,
    };
    items = [next, ...items];
    selectedId = next.id;
    draftText = '';
  }
</script>

<section class="aui-frame" style="--aui-accent: ${accentHex}">
  <header class="aui-header">
    <div>
      <h3 class="aui-title">{title}</h3>
      <p class="aui-desc">{description}</p>
    </div>
    <div class="aui-meta">
      <span class="aui-pill">{activeCount} / {items.length}</span>
      {#if ${m.hasAutoPlay ? 'true' : 'false'}}
        <button type="button" class="aui-btn" onclick={() => (playing = !playing)}>
          {playing ? 'Pause' : 'Play'}
        </button>
      {/if}
    </div>
  </header>

  {#if TABS.length > 0}
    <div class="aui-tabs" role="tablist">
      {#each TABS as tab}
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === tab}
          class="aui-tab"
          class:is-active={activeTab === tab}
          onclick={() => {
            playing = false;
            activeTab = tab;
          }}
        >
          {tab}
        </button>
      {/each}
    </div>
  {/if}

  {#if ${m.hasChart ? 'true' : 'false'} && SERIES.length > 1}
    <div class="aui-chart">
      <svg viewBox="0 0 320 84" class="aui-svg" preserveAspectRatio="none" aria-hidden="true">
        <polyline
          fill="none"
          stroke="var(--aui-accent)"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          points="${svgPoints}"
        />
      </svg>
    </div>
  {/if}

  {#if ${m.hasSlider ? 'true' : 'false'}}
    <div class="aui-slider-row">
      <input type="range" min="${m.sliderMin}" max="${m.sliderMax}" bind:value={sliderValue} class="aui-range" />
      <span class="aui-mono">{sliderValue}</span>
    </div>
  {/if}

  {#if ${m.hasInput ? 'true' : 'false'}}
    <form class="aui-input-row" onsubmit={addDraftItem}>
      <input type="text" bind:value={draftText} placeholder="${escHtml(m.inputPlaceholder)}" class="aui-input" />
      <button type="submit" class="aui-btn aui-btn-primary">Add</button>
    </form>
  {/if}

  <div class="aui-list">
    {#each visibleItems as item (item.id)}
      <div
        class="aui-row"
        class:is-selected={selectedId === item.id}
        role="button"
        tabindex="0"
        onclick={() => selectItem(item)}
        onkeydown={(e) => e.key === 'Enter' && selectItem(item)}
      >
        <div class="aui-row-top">
          <div class="aui-row-main">
            <span class="aui-dot" class:is-on={item.active}></span>
            <div>
              <div class="aui-row-title">{item.title}</div>
              {#if item.subtitle}
                <div class="aui-row-sub">{item.subtitle}</div>
              {/if}
            </div>
          </div>
          <div class="aui-row-right">
            {#if item.badge}<span class="aui-badge">{item.badge}</span>{/if}
            {#if item.meta}<span class="aui-mono">{item.meta}</span>{/if}
            {#if ${m.hasToggle ? 'true' : 'false'}}
              <button
                type="button"
                class="aui-btn"
                onclick={(e) => {
                  e.stopPropagation();
                  toggleItem(item.id);
                }}
              >
                {item.active ? 'On' : 'Off'}
              </button>
            {/if}
          </div>
        </div>

        <div class="aui-bar-track">
          <div
            class="aui-bar-fill"
            style="width: {Math.min(100, Math.max(8, (item.value / Math.max(item.maxValue, 1)) * 100))}%"
          ></div>
        </div>

        {#if expandedId === item.id && item.detail}
          <p class="aui-detail">{item.detail}</p>
        {/if}
      </div>
    {/each}
  </div>

  {#if selectedItem}
    <footer class="aui-footer">
      <span>{selectedItem.title}</span>
      <span class="aui-mono">{selectedItem.meta || selectedItem.badge}</span>
    </footer>
  {/if}
</section>

<style>
  .aui-frame { background: var(--surface, #fff); color: var(--fg, #0f172a); border: 0.5px solid var(--hairline, rgba(15, 23, 42, 0.08)); border-radius: 14px; padding: 18px; box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 12px rgba(15, 23, 42, 0.03); font-family: Inter, Geist, system-ui, sans-serif; }
  .aui-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 12px; }
  .aui-title { margin: 0; font-size: 13.5px; font-weight: 600; color: var(--fg-strong, #0c1220); }
  .aui-desc { margin: 2px 0 0; font-size: 11.5px; color: var(--fg-muted, rgba(15, 23, 42, 0.62)); }
  .aui-meta { display: flex; align-items: center; gap: 6px; }
  .aui-pill { font-variant-numeric: tabular-nums; font-size: 11px; padding: 2px 8px; border-radius: 999px; background: var(--surface-subtle, rgba(15, 23, 42, 0.03)); border: 0.5px solid var(--hairline, rgba(15, 23, 42, 0.08)); }
  .aui-tabs { display: inline-flex; flex-wrap: wrap; gap: 4px; padding: 3px; border-radius: 9px; background: var(--surface-subtle, rgba(15, 23, 42, 0.03)); border: 0.5px solid var(--hairline, rgba(15, 23, 42, 0.08)); margin-bottom: 12px; }
  .aui-tab { border: 0; background: transparent; padding: 4px 9px; border-radius: 6px; font-size: 11px; font-weight: 500; color: var(--fg-muted, rgba(15, 23, 42, 0.62)); cursor: pointer; }
  .aui-tab.is-active { background: var(--surface, #fff); color: var(--fg-strong, #0c1220); box-shadow: 0 1px 2px rgba(15, 23, 42, 0.07); }
  .aui-chart { margin-bottom: 12px; padding: 10px 12px; border-radius: 10px; background: var(--surface-subtle, rgba(15, 23, 42, 0.028)); border: 0.5px solid var(--hairline, rgba(15, 23, 42, 0.08)); }
  .aui-svg { width: 100%; height: 68px; display: block; }
  .aui-slider-row, .aui-input-row { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }
  .aui-range { flex: 1; accent-color: var(--aui-accent); }
  .aui-input { flex: 1; height: 30px; padding: 0 10px; border-radius: 7px; border: 0.5px solid var(--hairline-strong, rgba(15, 23, 42, 0.14)); font-size: 12px; }
  .aui-list { display: flex; flex-direction: column; gap: 7px; }
  .aui-row { padding: 10px 12px; border-radius: 9px; background: var(--surface-subtle, rgba(15, 23, 42, 0.028)); border: 0.5px solid var(--hairline, rgba(15, 23, 42, 0.08)); cursor: pointer; transition: border-color 180ms cubic-bezier(0.22, 1, 0.36, 1); }
  .aui-row.is-selected { border-color: var(--aui-accent); background: rgba(1, 144, 254, 0.04); }
  .aui-row-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
  .aui-row-main { display: flex; align-items: center; gap: 8px; }
  .aui-dot { width: 7px; height: 7px; border-radius: 999px; background: rgba(15, 23, 42, 0.22); }
  .aui-dot.is-on { background: var(--aui-accent); }
  .aui-row-title { font-size: 12.5px; font-weight: 500; color: var(--fg-strong, #0c1220); }
  .aui-row-sub { font-size: 11px; color: var(--fg-muted, rgba(15, 23, 42, 0.62)); }
  .aui-row-right { display: flex; align-items: center; gap: 6px; }
  .aui-badge { font-size: 10.5px; padding: 2px 7px; border-radius: 999px; background: var(--surface, #fff); border: 0.5px solid var(--hairline, rgba(15, 23, 42, 0.08)); }
  .aui-mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-variant-numeric: tabular-nums; font-size: 11px; color: var(--fg-muted, rgba(15, 23, 42, 0.62)); }
  .aui-btn { height: 24px; padding: 0 8px; border-radius: 6px; border: 0.5px solid var(--hairline, rgba(15, 23, 42, 0.12)); background: var(--surface, #fff); font-size: 11px; font-weight: 500; cursor: pointer; }
  .aui-btn-primary { background: #111318; color: #fff; border-color: #111318; }
  .aui-bar-track { margin-top: 8px; height: 4px; border-radius: 999px; background: rgba(15, 23, 42, 0.06); overflow: hidden; }
  .aui-bar-fill { height: 100%; border-radius: 999px; background: var(--aui-accent); transition: width 360ms cubic-bezier(0.22, 1, 0.36, 1); }
  .aui-detail { margin: 8px 0 0; padding-top: 8px; border-top: 0.5px solid var(--hairline, rgba(15, 23, 42, 0.08)); font-size: 11.5px; color: var(--fg-muted, rgba(15, 23, 42, 0.62)); }
  .aui-footer { margin-top: 12px; padding-top: 10px; border-top: 0.5px solid var(--hairline, rgba(15, 23, 42, 0.08)); display: flex; justify-content: space-between; font-size: 11.5px; color: var(--fg-muted, rgba(15, 23, 42, 0.62)); }
</style>
`;
    return {
        fileName: `${m.pascalName}.svelte`,
        extension: '.svelte',
        dependencies: ['svelte'],
        content,
        extractedSummary: {
            archetype: m.archetype,
            itemCount: m.items.length,
            tabCount: m.tabs.length,
            hasChart: m.hasChart,
            hasInput: m.hasInput,
            hasSlider: m.hasSlider,
            hasExpandable: m.hasExpandable,
            hasAutoPlay: m.hasAutoPlay,
        },
    };
}
// ── 3. HTML / Vanilla JS Web Component Emitter (.html) ───────────────────────
function emitHtml(m) {
    const accentHex = hexForAccent(m.accent);
    const tagName = `agent-ui-${m.kebabName}`;
    const itemsJson = JSON.stringify(m.items).replace(/<\//g, '<\\/');
    const tabsJson = JSON.stringify(m.tabs).replace(/<\//g, '<\\/');
    const svgPoints = buildSvgPolylinePoints(m.chartSeries);
    const content = `<!-- ${escHtml(m.name)} — Standalone Zero-Dependency HTML / Vanilla JS Web Component -->
<${tagName}></${tagName}>

<script type="module">
class ${m.pascalName}Element extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.items = ${itemsJson};
    this.tabs = ${tabsJson};
    this.activeTab = this.tabs[0] || 'All';
    this.selectedId = this.items[0]?.id || '';
    this.expandedId = ${m.hasExpandable ? "this.items[0]?.id || null" : 'null'};
    this.sliderValue = ${m.sliderInitial};
    this.playing = ${m.hasAutoPlay ? 'true' : 'false'};
    this.timer = null;
  }

  connectedCallback() {
    this.render();
    if (this.playing && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.timer = window.setInterval(() => {
        if (!this.playing) return;
        const list = this.getVisible();
        if (list.length < 2) return;
        const idx = list.findIndex((i) => i.id === this.selectedId);
        this.selectedId = list[(idx + 1) % list.length].id;
        this.render();
      }, 2400);
    }
  }

  disconnectedCallback() {
    if (this.timer) window.clearInterval(this.timer);
  }

  getVisible() {
    if (!this.activeTab || this.activeTab === 'All') return this.items;
    const filtered = this.items.filter(
      (i) => i.badge.toLowerCase() === this.activeTab.toLowerCase()
    );
    return filtered.length > 0 ? filtered : this.items;
  }

  esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  render() {
    const visible = this.getVisible();
    const activeCount = this.items.filter((i) => i.active).length;
    const selected = visible.find((i) => i.id === this.selectedId) || visible[0];

    this.shadowRoot.innerHTML = \`
      <style>
        :host { display: block; font-family: Inter, Geist, system-ui, sans-serif; --aui-accent: ${accentHex}; }
        .frame { background: #fff; color: #0f172a; border: 0.5px solid rgba(15,23,42,.08); border-radius: 14px; padding: 18px; box-shadow: 0 1px 2px rgba(15,23,42,.04), 0 4px 12px rgba(15,23,42,.03); }
        .head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 12px; }
        h3 { margin: 0; font-size: 13.5px; font-weight: 600; color: #0c1220; }
        .desc { margin: 2px 0 0; font-size: 11.5px; color: rgba(15,23,42,.62); }
        .pill { font-variant-numeric: tabular-nums; font-size: 11px; padding: 2px 8px; border-radius: 999px; background: rgba(15,23,42,.03); border: 0.5px solid rgba(15,23,42,.08); }
        .tabs { display: inline-flex; flex-wrap: wrap; gap: 4px; padding: 3px; border-radius: 9px; background: rgba(15,23,42,.03); border: 0.5px solid rgba(15,23,42,.08); margin-bottom: 12px; }
        .tab { border: 0; background: transparent; padding: 4px 9px; border-radius: 6px; font-size: 11px; font-weight: 500; color: rgba(15,23,42,.62); cursor: pointer; }
        .tab.active { background: #fff; color: #0c1220; box-shadow: 0 1px 2px rgba(15,23,42,.07); }
        .chart { margin-bottom: 12px; padding: 10px 12px; border-radius: 10px; background: rgba(15,23,42,.028); border: 0.5px solid rgba(15,23,42,.08); }
        .list { display: flex; flex-direction: column; gap: 7px; }
        .row { padding: 10px 12px; border-radius: 9px; background: rgba(15,23,42,.028); border: 0.5px solid rgba(15,23,42,.08); cursor: pointer; }
        .row.selected { border-color: var(--aui-accent); background: rgba(1,144,254,.04); }
        .row-top { display: flex; justify-content: space-between; align-items: center; gap: 10px; }
        .row-title { font-size: 12.5px; font-weight: 500; color: #0c1220; }
        .row-sub { font-size: 11px; color: rgba(15,23,42,.62); }
        .badge { font-size: 10.5px; padding: 2px 7px; border-radius: 999px; background: #fff; border: 0.5px solid rgba(15,23,42,.08); }
        .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-variant-numeric: tabular-nums; font-size: 11px; color: rgba(15,23,42,.62); }
        .track { margin-top: 8px; height: 4px; border-radius: 999px; background: rgba(15,23,42,.06); overflow: hidden; }
        .fill { height: 100%; border-radius: 999px; background: var(--aui-accent); transition: width 320ms cubic-bezier(.22,1,.36,1); }
        .detail { margin: 8px 0 0; padding-top: 8px; border-top: 0.5px solid rgba(15,23,42,.08); font-size: 11.5px; color: rgba(15,23,42,.62); }
        .foot { margin-top: 12px; padding-top: 10px; border-top: 0.5px solid rgba(15,23,42,.08); display: flex; justify-content: space-between; font-size: 11.5px; color: rgba(15,23,42,.62); }
      </style>
      <section class="frame">
        <div class="head">
          <div>
            <h3>${escHtml(m.name)}</h3>
            <p class="desc">${escHtml(m.description)}</p>
          </div>
          <span class="pill">\${activeCount} / \${this.items.length}</span>
        </div>
        \${this.tabs.length ? \`<div class="tabs">\${this.tabs.map((t) => \`<button type="button" class="tab \${this.activeTab === t ? 'active' : ''}" data-tab="\${this.esc(t)}">\${this.esc(t)}</button>\`).join('')}</div>\` : ''}
        ${m.hasChart ? `<div class="chart"><svg viewBox="0 0 320 84" style="width:100%;height:68px;display:block" preserveAspectRatio="none"><polyline fill="none" stroke="var(--aui-accent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points="${svgPoints}" /></svg></div>` : ''}
        <div class="list">
          \${visible.map((item) => {
            const pct = Math.min(100, Math.max(8, (item.value / Math.max(item.maxValue, 1)) * 100));
            return \`<div class="row \${this.selectedId === item.id ? 'selected' : ''}" data-id="\${this.esc(item.id)}">
              <div class="row-top">
                <div>
                  <div class="row-title">\${this.esc(item.title)}</div>
                  \${item.subtitle ? \`<div class="row-sub">\${this.esc(item.subtitle)}</div>\` : ''}
                </div>
                <div style="display:flex;align-items:center;gap:6px">
                  \${item.badge ? \`<span class="badge">\${this.esc(item.badge)}</span>\` : ''}
                  \${item.meta ? \`<span class="mono">\${this.esc(item.meta)}</span>\` : ''}
                </div>
              </div>
              <div class="track"><div class="fill" style="width:\${pct}%"></div></div>
              \${this.expandedId === item.id && item.detail ? \`<p class="detail">\${this.esc(item.detail)}</p>\` : ''}
            </div>\`;
          }).join('')}
        </div>
        \${selected ? \`<div class="foot"><span>\${this.esc(selected.title)}</span><span class="mono">\${this.esc(selected.meta || selected.badge)}</span></div>\` : ''}
      </section>
    \`;

    this.shadowRoot.querySelectorAll('[data-tab]').forEach((el) => {
      el.addEventListener('click', () => {
        this.playing = false;
        this.activeTab = el.getAttribute('data-tab') || 'All';
        this.render();
      });
    });
    this.shadowRoot.querySelectorAll('[data-id]').forEach((el) => {
      el.addEventListener('click', () => {
        this.playing = false;
        const id = el.getAttribute('data-id') || '';
        this.selectedId = id;
        if (${m.hasExpandable ? 'true' : 'false'}) {
          this.expandedId = this.expandedId === id ? null : id;
        }
        this.render();
      });
    });
  }
}

if (!customElements.get('${tagName}')) {
  customElements.define('${tagName}', ${m.pascalName}Element);
}
</script>
`;
    return {
        fileName: `${m.kebabName}.html`,
        extension: '.html',
        dependencies: [],
        content,
        extractedSummary: {
            archetype: m.archetype,
            itemCount: m.items.length,
            tabCount: m.tabs.length,
            hasChart: m.hasChart,
            hasInput: m.hasInput,
            hasSlider: m.hasSlider,
            hasExpandable: m.hasExpandable,
            hasAutoPlay: m.hasAutoPlay,
        },
    };
}
// ── 4. Angular 19+ Standalone Signal Component Emitter (.component.ts) ───────
function emitAngular(m) {
    const accentHex = hexForAccent(m.accent);
    const itemsJson = JSON.stringify(m.items, null, 2);
    const tabsJson = JSON.stringify(m.tabs);
    const svgPoints = buildSvgPolylinePoints(m.chartSeries);
    const content = `import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, computed, signal } from '@angular/core';

export interface ${m.pascalName}Item {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  meta: string;
  detail: string;
  value: number;
  maxValue: number;
  active: boolean;
}

const DEFAULT_ITEMS: ${m.pascalName}Item[] = ${itemsJson};
const DEFAULT_TABS: string[] = ${tabsJson};

@Component({
  selector: 'agent-ui-${m.kebabName}',
  standalone: true,
  imports: [CommonModule],
  template: \`
    <section class="aui-frame" style="--aui-accent: ${accentHex}">
      <header class="aui-header">
        <div>
          <h3 class="aui-title">${escHtml(m.name)}</h3>
          <p class="aui-desc">${escHtml(m.description)}</p>
        </div>
        <div class="aui-meta">
          <span class="aui-pill">{{ activeCount() }} / {{ items().length }}</span>
          @if (${m.hasAutoPlay ? 'true' : 'false'}) {
            <button type="button" class="aui-btn" (click)="togglePlay()">
              {{ playing() ? 'Pause' : 'Play' }}
            </button>
          }
        </div>
      </header>

      @if (tabs.length > 0) {
        <div class="aui-tabs" role="tablist">
          @for (tab of tabs; track tab) {
            <button
              type="button"
              role="tab"
              class="aui-tab"
              [class.is-active]="activeTab() === tab"
              (click)="selectTab(tab)"
            >
              {{ tab }}
            </button>
          }
        </div>
      }

      @if (${m.hasChart ? 'true' : 'false'}) {
        <div class="aui-chart">
          <svg viewBox="0 0 320 84" class="aui-svg" preserveAspectRatio="none" aria-hidden="true">
            <polyline
              fill="none"
              stroke="var(--aui-accent)"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              points="${svgPoints}"
            />
          </svg>
        </div>
      }

      <div class="aui-list">
        @for (item of visibleItems(); track item.id) {
          <div
            class="aui-row"
            [class.is-selected]="selectedId() === item.id"
            (click)="selectItem(item)"
          >
            <div class="aui-row-top">
              <div class="aui-row-main">
                <span class="aui-dot" [class.is-on]="item.active"></span>
                <div>
                  <div class="aui-row-title">{{ item.title }}</div>
                  @if (item.subtitle) {
                    <div class="aui-row-sub">{{ item.subtitle }}</div>
                  }
                </div>
              </div>
              <div class="aui-row-right">
                @if (item.badge) { <span class="aui-badge">{{ item.badge }}</span> }
                @if (item.meta) { <span class="aui-mono">{{ item.meta }}</span> }
                @if (${m.hasToggle ? 'true' : 'false'}) {
                  <button type="button" class="aui-btn" (click)="toggleItem($event, item.id)">
                    {{ item.active ? 'On' : 'Off' }}
                  </button>
                }
              </div>
            </div>
            <div class="aui-bar-track">
              <div class="aui-bar-fill" [style.width.%]="barPercent(item)"></div>
            </div>
            @if (expandedId() === item.id && item.detail) {
              <p class="aui-detail">{{ item.detail }}</p>
            }
          </div>
        }
      </div>

      @if (selectedItem(); as current) {
        <footer class="aui-footer">
          <span>{{ current.title }}</span>
          <span class="aui-mono">{{ current.meta || current.badge }}</span>
        </footer>
      }
    </section>
  \`,
  styles: [\`
    .aui-frame { background: var(--surface, #fff); color: var(--fg, #0f172a); border: 0.5px solid var(--hairline, rgba(15,23,42,.08)); border-radius: 14px; padding: 18px; box-shadow: 0 1px 2px rgba(15,23,42,.04), 0 4px 12px rgba(15,23,42,.03); font-family: Inter, Geist, system-ui, sans-serif; }
    .aui-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 12px; }
    .aui-title { margin: 0; font-size: 13.5px; font-weight: 600; color: var(--fg-strong, #0c1220); }
    .aui-desc { margin: 2px 0 0; font-size: 11.5px; color: var(--fg-muted, rgba(15,23,42,.62)); }
    .aui-meta, .aui-row-right { display: flex; align-items: center; gap: 6px; }
    .aui-pill { font-variant-numeric: tabular-nums; font-size: 11px; padding: 2px 8px; border-radius: 999px; background: rgba(15,23,42,.03); border: 0.5px solid rgba(15,23,42,.08); }
    .aui-tabs { display: inline-flex; flex-wrap: wrap; gap: 4px; padding: 3px; border-radius: 9px; background: rgba(15,23,42,.03); border: 0.5px solid rgba(15,23,42,.08); margin-bottom: 12px; }
    .aui-tab { border: 0; background: transparent; padding: 4px 9px; border-radius: 6px; font-size: 11px; font-weight: 500; color: rgba(15,23,42,.62); cursor: pointer; }
    .aui-tab.is-active { background: #fff; color: #0c1220; box-shadow: 0 1px 2px rgba(15,23,42,.07); }
    .aui-chart { margin-bottom: 12px; padding: 10px 12px; border-radius: 10px; background: rgba(15,23,42,.028); border: 0.5px solid rgba(15,23,42,.08); }
    .aui-svg { width: 100%; height: 68px; display: block; }
    .aui-list { display: flex; flex-direction: column; gap: 7px; }
    .aui-row { padding: 10px 12px; border-radius: 9px; background: rgba(15,23,42,.028); border: 0.5px solid rgba(15,23,42,.08); cursor: pointer; }
    .aui-row.is-selected { border-color: var(--aui-accent); background: rgba(1,144,254,.04); }
    .aui-row-top { display: flex; justify-content: space-between; align-items: center; gap: 10px; }
    .aui-row-main { display: flex; align-items: center; gap: 8px; }
    .aui-dot { width: 7px; height: 7px; border-radius: 999px; background: rgba(15,23,42,.22); }
    .aui-dot.is-on { background: var(--aui-accent); }
    .aui-row-title { font-size: 12.5px; font-weight: 500; color: #0c1220; }
    .aui-row-sub { font-size: 11px; color: rgba(15,23,42,.62); }
    .aui-badge { font-size: 10.5px; padding: 2px 7px; border-radius: 999px; background: #fff; border: 0.5px solid rgba(15,23,42,.08); }
    .aui-mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-variant-numeric: tabular-nums; font-size: 11px; color: rgba(15,23,42,.62); }
    .aui-btn { height: 24px; padding: 0 8px; border-radius: 6px; border: 0.5px solid rgba(15,23,42,.12); background: #fff; font-size: 11px; font-weight: 500; cursor: pointer; }
    .aui-bar-track { margin-top: 8px; height: 4px; border-radius: 999px; background: rgba(15,23,42,.06); overflow: hidden; }
    .aui-bar-fill { height: 100%; border-radius: 999px; background: var(--aui-accent); transition: width 360ms cubic-bezier(.22,1,.36,1); }
    .aui-detail { margin: 8px 0 0; padding-top: 8px; border-top: 0.5px solid rgba(15,23,42,.08); font-size: 11.5px; color: rgba(15,23,42,.62); }
    .aui-footer { margin-top: 12px; padding-top: 10px; border-top: 0.5px solid rgba(15,23,42,.08); display: flex; justify-content: space-between; font-size: 11.5px; color: rgba(15,23,42,.62); }
  \`],
})
export class ${m.pascalName}Component implements OnInit, OnDestroy {
  readonly tabs = DEFAULT_TABS;
  readonly items = signal<${m.pascalName}Item[]>(DEFAULT_ITEMS.map((i) => ({ ...i })));
  readonly activeTab = signal<string>(DEFAULT_TABS[0] ?? 'All');
  readonly selectedId = signal<string>(DEFAULT_ITEMS[0]?.id ?? '');
  readonly expandedId = signal<string | null>(${m.hasExpandable ? 'DEFAULT_ITEMS[0]?.id ?? null' : 'null'});
  readonly playing = signal<boolean>(${m.hasAutoPlay ? 'true' : 'false'});

  readonly visibleItems = computed(() => {
    const tab = this.activeTab();
    const list = this.items();
    if (!tab || tab === 'All') return list;
    const matched = list.filter((i) => i.badge.toLowerCase() === tab.toLowerCase());
    return matched.length > 0 ? matched : list;
  });

  readonly selectedItem = computed(() => {
    const list = this.visibleItems();
    return list.find((i) => i.id === this.selectedId()) ?? list[0] ?? null;
  });

  readonly activeCount = computed(() => this.items().filter((i) => i.active).length);

  private timer: ReturnType<typeof setInterval> | null = null;

  ngOnInit(): void {
    if (!this.playing()) return;
    this.timer = setInterval(() => {
      if (!this.playing()) return;
      const list = this.visibleItems();
      if (list.length < 2) return;
      const idx = list.findIndex((i) => i.id === this.selectedId());
      this.selectedId.set(list[(idx + 1) % list.length].id);
    }, 2400);
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  selectTab(tab: string): void {
    this.playing.set(false);
    this.activeTab.set(tab);
  }

  selectItem(item: ${m.pascalName}Item): void {
    this.playing.set(false);
    this.selectedId.set(item.id);
    if (${m.hasExpandable ? 'true' : 'false'}) {
      this.expandedId.set(this.expandedId() === item.id ? null : item.id);
    }
  }

  toggleItem(event: MouseEvent, id: string): void {
    event.stopPropagation();
    this.playing.set(false);
    this.items.update((prev) => prev.map((i) => (i.id === id ? { ...i, active: !i.active } : i)));
  }

  togglePlay(): void {
    this.playing.update((v) => !v);
  }

  barPercent(item: ${m.pascalName}Item): number {
    return Math.min(100, Math.max(8, (item.value / Math.max(item.maxValue, 1)) * 100));
  }
}
`;
    return {
        fileName: `${m.kebabName}.component.ts`,
        extension: '.component.ts',
        dependencies: ['@angular/core', '@angular/common'],
        content,
        extractedSummary: {
            archetype: m.archetype,
            itemCount: m.items.length,
            tabCount: m.tabs.length,
            hasChart: m.hasChart,
            hasInput: m.hasInput,
            hasSlider: m.hasSlider,
            hasExpandable: m.hasExpandable,
            hasAutoPlay: m.hasAutoPlay,
        },
    };
}
// ── 5. SolidJS Signal Component Emitter (.tsx) ───────────────────────────────
function emitSolid(m) {
    const accentHex = hexForAccent(m.accent);
    const itemsJson = JSON.stringify(m.items, null, 2);
    const tabsJson = JSON.stringify(m.tabs);
    const svgPoints = buildSvgPolylinePoints(m.chartSeries);
    const content = `import { For, Show, createMemo, createSignal, onCleanup, onMount } from 'solid-js';

export interface ${m.pascalName}Item {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  meta: string;
  detail: string;
  value: number;
  maxValue: number;
  active: boolean;
}

const DEFAULT_ITEMS: ${m.pascalName}Item[] = ${itemsJson};
const TABS: string[] = ${tabsJson};

export function ${m.pascalName}(props: { title?: string; description?: string; items?: ${m.pascalName}Item[] }) {
  const [items, setItems] = createSignal<${m.pascalName}Item[]>(
    (props.items ?? DEFAULT_ITEMS).map((i) => ({ ...i }))
  );
  const [activeTab, setActiveTab] = createSignal<string>(TABS[0] ?? 'All');
  const [selectedId, setSelectedId] = createSignal<string>(items()[0]?.id ?? '');
  const [expandedId, setExpandedId] = createSignal<string | null>(${m.hasExpandable ? 'items()[0]?.id ?? null' : 'null'});
  const [playing, setPlaying] = createSignal<boolean>(${m.hasAutoPlay ? 'true' : 'false'});
  const [sliderValue, setSliderValue] = createSignal<number>(${m.sliderInitial});

  const visibleItems = createMemo(() => {
    const tab = activeTab();
    const list = items();
    if (!tab || tab === 'All') return list;
    const filtered = list.filter((i) => i.badge.toLowerCase() === tab.toLowerCase());
    return filtered.length > 0 ? filtered : list;
  });

  const selectedItem = createMemo(
    () => visibleItems().find((i) => i.id === selectedId()) ?? visibleItems()[0]
  );

  const activeCount = createMemo(() => items().filter((i) => i.active).length);

  onMount(() => {
    if (!playing()) return;
    const timer = window.setInterval(() => {
      if (!playing()) return;
      const list = visibleItems();
      if (list.length < 2) return;
      const idx = list.findIndex((i) => i.id === selectedId());
      setSelectedId(list[(idx + 1) % list.length].id);
    }, 2400);
    onCleanup(() => window.clearInterval(timer));
  });

  const toggleItem = (id: string) => {
    setPlaying(false);
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, active: !i.active } : i)));
  };

  return (
    <section
      style={{
        background: 'var(--surface, #ffffff)',
        color: 'var(--fg, #0f172a)',
        border: '0.5px solid var(--hairline, rgba(15, 23, 42, 0.08))',
        'border-radius': '14px',
        padding: '18px',
        'box-shadow': '0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 12px rgba(15, 23, 42, 0.03)',
        'font-family': 'Inter, Geist, system-ui, sans-serif',
      }}
    >
      <header style={{ display: 'flex', 'justify-content': 'space-between', gap: '12px', 'margin-bottom': '12px' }}>
        <div>
          <h3 style={{ margin: '0', 'font-size': '13.5px', 'font-weight': '600', color: 'var(--fg-strong, #0c1220)' }}>
            {props.title ?? ${escTs(m.name)}}
          </h3>
          <p style={{ margin: '2px 0 0', 'font-size': '11.5px', color: 'var(--fg-muted, rgba(15, 23, 42, 0.62))' }}>
            {props.description ?? ${escTs(m.description)}}
          </p>
        </div>
        <div style={{ display: 'flex', 'align-items': 'center', gap: '6px' }}>
          <span
            style={{
              'font-variant-numeric': 'tabular-nums',
              'font-size': '11px',
              padding: '2px 8px',
              'border-radius': '999px',
              background: 'rgba(15, 23, 42, 0.03)',
              border: '0.5px solid rgba(15, 23, 42, 0.08)',
            }}
          >
            {activeCount()} / {items().length}
          </span>
          <Show when={${m.hasAutoPlay ? 'true' : 'false'}}>
            <button
              type="button"
              onClick={() => setPlaying((v) => !v)}
              style={{
                height: '24px',
                padding: '0 8px',
                'border-radius': '6px',
                border: '0.5px solid rgba(15, 23, 42, 0.12)',
                background: '#fff',
                'font-size': '11px',
                cursor: 'pointer',
              }}
            >
              {playing() ? 'Pause' : 'Play'}
            </button>
          </Show>
        </div>
      </header>

      <Show when={TABS.length > 0}>
        <div style={{ display: 'inline-flex', 'flex-wrap': 'wrap', gap: '4px', padding: '3px', 'border-radius': '9px', background: 'rgba(15, 23, 42, 0.03)', border: '0.5px solid rgba(15, 23, 42, 0.08)', 'margin-bottom': '12px' }}>
          <For each={TABS}>
            {(tab) => (
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setActiveTab(tab);
                }}
                style={{
                  border: '0',
                  padding: '4px 9px',
                  'border-radius': '6px',
                  'font-size': '11px',
                  'font-weight': '500',
                  cursor: 'pointer',
                  background: activeTab() === tab ? '#fff' : 'transparent',
                  color: activeTab() === tab ? '#0c1220' : 'rgba(15, 23, 42, 0.62)',
                }}
              >
                {tab}
              </button>
            )}
          </For>
        </div>
      </Show>

      <Show when={${m.hasChart ? 'true' : 'false'}}>
        <div style={{ 'margin-bottom': '12px', padding: '10px 12px', 'border-radius': '10px', background: 'rgba(15, 23, 42, 0.028)', border: '0.5px solid rgba(15, 23, 42, 0.08)' }}>
          <svg viewBox="0 0 320 84" style={{ width: '100%', height: '68px', display: 'block' }} preserveAspectRatio="none">
            <polyline fill="none" stroke="${accentHex}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points="${svgPoints}" />
          </svg>
        </div>
      </Show>

      <Show when={${m.hasSlider ? 'true' : 'false'}}>
        <div style={{ display: 'flex', 'align-items': 'center', gap: '8px', 'margin-bottom': '12px' }}>
          <input
            type="range"
            min={${m.sliderMin}}
            max={${m.sliderMax}}
            value={sliderValue()}
            onInput={(e) => setSliderValue(Number(e.currentTarget.value))}
            style={{ flex: '1', 'accent-color': '${accentHex}' }}
          />
          <span style={{ 'font-family': 'ui-monospace, monospace', 'font-size': '11px' }}>{sliderValue()}</span>
        </div>
      </Show>

      <div style={{ display: 'flex', 'flex-direction': 'column', gap: '7px' }}>
        <For each={visibleItems()}>
          {(item) => {
            const pct = () => Math.min(100, Math.max(8, (item.value / Math.max(item.maxValue, 1)) * 100));
            return (
              <div
                onClick={() => {
                  setPlaying(false);
                  setSelectedId(item.id);
                  if (${m.hasExpandable ? 'true' : 'false'}) {
                    setExpandedId((prev) => (prev === item.id ? null : item.id));
                  }
                }}
                style={{
                  padding: '10px 12px',
                  'border-radius': '9px',
                  cursor: 'pointer',
                  background: selectedId() === item.id ? 'rgba(1, 144, 254, 0.04)' : 'rgba(15, 23, 42, 0.028)',
                  border: selectedId() === item.id ? '0.5px solid ${accentHex}' : '0.5px solid rgba(15, 23, 42, 0.08)',
                }}
              >
                <div style={{ display: 'flex', 'justify-content': 'space-between', 'align-items': 'center', gap: '10px' }}>
                  <div>
                    <div style={{ 'font-size': '12.5px', 'font-weight': '500', color: '#0c1220' }}>{item.title}</div>
                    <Show when={item.subtitle}>
                      <div style={{ 'font-size': '11px', color: 'rgba(15, 23, 42, 0.62)' }}>{item.subtitle}</div>
                    </Show>
                  </div>
                  <div style={{ display: 'flex', 'align-items': 'center', gap: '6px' }}>
                    <Show when={item.badge}>
                      <span style={{ 'font-size': '10.5px', padding: '2px 7px', 'border-radius': '999px', background: '#fff', border: '0.5px solid rgba(15, 23, 42, 0.08)' }}>
                        {item.badge}
                      </span>
                    </Show>
                    <Show when={${m.hasToggle ? 'true' : 'false'}}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleItem(item.id);
                        }}
                        style={{ height: '24px', padding: '0 8px', 'border-radius': '6px', border: '0.5px solid rgba(15, 23, 42, 0.12)', background: '#fff', 'font-size': '11px', cursor: 'pointer' }}
                      >
                        {item.active ? 'On' : 'Off'}
                      </button>
                    </Show>
                  </div>
                </div>
                <div style={{ 'margin-top': '8px', height: '4px', 'border-radius': '999px', background: 'rgba(15, 23, 42, 0.06)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: \`\${pct()}%\`, background: '${accentHex}', transition: 'width 320ms cubic-bezier(0.22, 1, 0.36, 1)' }} />
                </div>
                <Show when={expandedId() === item.id && item.detail}>
                  <p style={{ margin: '8px 0 0', 'padding-top': '8px', 'border-top': '0.5px solid rgba(15, 23, 42, 0.08)', 'font-size': '11.5px', color: 'rgba(15, 23, 42, 0.62)' }}>
                    {item.detail}
                  </p>
                </Show>
              </div>
            );
          }}
        </For>
      </div>

      <Show when={selectedItem()}>
        {(sel) => (
          <footer style={{ 'margin-top': '12px', 'padding-top': '10px', 'border-top': '0.5px solid rgba(15, 23, 42, 0.08)', display: 'flex', 'justify-content': 'space-between', 'font-size': '11.5px', color: 'rgba(15, 23, 42, 0.62)' }}>
            <span>{sel().title}</span>
            <span style={{ 'font-family': 'ui-monospace, monospace' }}>{sel().meta || sel().badge}</span>
          </footer>
        )}
      </Show>
    </section>
  );
}
`;
    return {
        fileName: `${m.pascalName}.tsx`,
        extension: '.tsx',
        dependencies: ['solid-js'],
        content,
        extractedSummary: {
            archetype: m.archetype,
            itemCount: m.items.length,
            tabCount: m.tabs.length,
            hasChart: m.hasChart,
            hasInput: m.hasInput,
            hasSlider: m.hasSlider,
            hasExpandable: m.hasExpandable,
            hasAutoPlay: m.hasAutoPlay,
        },
    };
}
// ── 6. React Native / Expo Emitter (.tsx — ZERO DOM tags!) ───────────────────
function emitReactNative(m) {
    const accentToken = `tokens.colors.${m.accent}`;
    const itemsJson = JSON.stringify(m.items, null, 2);
    const tabsJson = JSON.stringify(m.tabs);
    const seriesJson = JSON.stringify(m.chartSeries);
    const content = `import React, { useEffect, useMemo, useState } from 'react';
import {
  LayoutAnimation,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SurfaceFrame, SurfaceInset, StudioButton } from '../foundation/SurfaceFrame';
import { tokens } from '../foundation/tokens';

export interface ${m.pascalName}Item {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  meta: string;
  detail: string;
  value: number;
  maxValue: number;
  active: boolean;
}

const DEFAULT_ITEMS: ${m.pascalName}Item[] = ${itemsJson};
const TABS: string[] = ${tabsJson};
const SERIES: number[] = ${seriesJson};

export interface ${m.pascalName}Props {
  title?: string;
  description?: string;
  initialItems?: ${m.pascalName}Item[];
  onSelect?: (item: ${m.pascalName}Item) => void;
}

export const ${m.pascalName}: React.FC<${m.pascalName}Props> = ({
  title = ${escTs(m.name)},
  description = ${escTs(m.description)},
  initialItems = DEFAULT_ITEMS,
  onSelect,
}) => {
  const [items, setItems] = useState<${m.pascalName}Item[]>(() =>
    initialItems.map((i) => ({ ...i }))
  );
  const [activeTab, setActiveTab] = useState<string>(TABS[0] ?? 'All');
  const [selectedId, setSelectedId] = useState<string>(initialItems[0]?.id ?? '');
  const [expandedId, setExpandedId] = useState<string | null>(
    ${m.hasExpandable ? 'initialItems[0]?.id ?? null' : 'null'}
  );
  const [draft, setDraft] = useState('');
  const [playing, setPlaying] = useState(${m.hasAutoPlay ? 'true' : 'false'});

  const visibleItems = useMemo(() => {
    if (!activeTab || activeTab === 'All') return items;
    const matched = items.filter((i) => i.badge.toLowerCase() === activeTab.toLowerCase());
    return matched.length > 0 ? matched : items;
  }, [activeTab, items]);

  const selectedItem = visibleItems.find((i) => i.id === selectedId) ?? visibleItems[0];
  const activeCount = items.filter((i) => i.active).length;

  useEffect(() => {
    if (!playing || visibleItems.length < 2) return;
    const id = setInterval(() => {
      setSelectedId((prev) => {
        const idx = visibleItems.findIndex((i) => i.id === prev);
        return visibleItems[(idx + 1) % visibleItems.length]?.id ?? prev;
      });
    }, 2400);
    return () => clearInterval(id);
  }, [playing, visibleItems]);

  const handleSelect = (item: ${m.pascalName}Item) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setPlaying(false);
    setSelectedId(item.id);
    if (${m.hasExpandable ? 'true' : 'false'}) {
      setExpandedId((prev) => (prev === item.id ? null : item.id));
    }
    onSelect?.(item);
  };

  const handleToggle = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setPlaying(false);
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, active: !i.active } : i)));
  };

  const handleAdd = () => {
    const text = draft.trim();
    if (!text) return;
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    const next: ${m.pascalName}Item = {
      id: \`item-\${Date.now()}\`,
      title: text,
      subtitle: description,
      badge: 'Active',
      meta: 'Now',
      detail: text,
      value: 84,
      maxValue: 100,
      active: true,
    };
    setItems((prev) => [next, ...prev]);
    setSelectedId(next.id);
    setDraft('');
  };

  const seriesMax = Math.max(...SERIES, 1);

  return (
    <SurfaceFrame>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.desc} numberOfLines={2}>{description}</Text>
        </View>
        <View style={styles.headerActions}>
          <View style={styles.countPill}>
            <Text style={styles.mono}>{activeCount} / {items.length}</Text>
          </View>
          {${m.hasAutoPlay ? 'true' : 'false'} && (
            <StudioButton
              label={playing ? 'Pause' : 'Play'}
              size="xs"
              variant="secondary"
              onPress={() => setPlaying((p) => !p)}
            />
          )}
        </View>
      </View>

      {TABS.length > 0 && (
        <View style={styles.tabRow}>
          {TABS.map((tab) => {
            const active = activeTab === tab;
            return (
              <Pressable
                key={tab}
                onPress={() => {
                  setPlaying(false);
                  setActiveTab(tab);
                }}
                style={[styles.tab, active && styles.tabActive]}
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>{tab}</Text>
              </Pressable>
            );
          })}
        </View>
      )}

      {${m.hasChart ? 'true' : 'false'} && SERIES.length > 1 && (
        <SurfaceInset style={styles.chartBox}>
          <View style={styles.chartBars}>
            {SERIES.map((val, idx) => (
              <View key={idx} style={styles.chartBarCol}>
                <View
                  style={[
                    styles.chartBar,
                    { height: Math.max(8, Math.round((val / seriesMax) * 52)) },
                  ]}
                />
              </View>
            ))}
          </View>
        </SurfaceInset>
      )}

      {${m.hasInput ? 'true' : 'false'} && (
        <View style={styles.inputRow}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={handleAdd}
            placeholder=${escTs(m.inputPlaceholder)}
            placeholderTextColor={tokens.colors.fgSubtle}
            style={styles.input}
          />
          <StudioButton label="Add" size="xs" variant="primary" onPress={handleAdd} />
        </View>
      )}

      <View style={styles.list}>
        {visibleItems.map((item) => {
          const isSelected = selectedId === item.id;
          const pct = Math.min(100, Math.max(8, Math.round((item.value / Math.max(item.maxValue, 1)) * 100)));
          return (
            <Pressable
              key={item.id}
              onPress={() => handleSelect(item)}
              style={[styles.row, isSelected && styles.rowSelected]}
            >
              <View style={styles.rowTop}>
                <View style={styles.rowLeft}>
                  <View style={[styles.dot, item.active && styles.dotOn]} />
                  <View style={styles.rowCopy}>
                    <Text style={styles.rowTitle} numberOfLines={1}>{item.title}</Text>
                    {!!item.subtitle && (
                      <Text style={styles.rowSub} numberOfLines={1}>{item.subtitle}</Text>
                    )}
                  </View>
                </View>
                <View style={styles.rowRight}>
                  {!!item.badge && (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{item.badge}</Text>
                    </View>
                  )}
                  {${m.hasToggle ? 'true' : 'false'} && (
                    <StudioButton
                      label={item.active ? 'On' : 'Off'}
                      size="xs"
                      variant="ghost"
                      onPress={() => handleToggle(item.id)}
                    />
                  )}
                </View>
              </View>

              <View style={styles.barTrack}>
                <View style={[styles.barFill, { width: \`\${pct}%\` }]} />
              </View>

              {expandedId === item.id && !!item.detail && (
                <Text style={styles.detail}>{item.detail}</Text>
              )}
            </Pressable>
          );
        })}
      </View>

      {selectedItem && (
        <View style={styles.footer}>
          <Text style={styles.footerText} numberOfLines={1}>{selectedItem.title}</Text>
          <Text style={styles.mono}>{selectedItem.meta || selectedItem.badge}</Text>
        </View>
      )}
    </SurfaceFrame>
  );
};

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, marginBottom: 12 },
  headerText: { flex: 1 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { fontSize: 14, fontWeight: '600', color: tokens.colors.fgStrong },
  desc: { fontSize: 12, color: tokens.colors.fgMuted, marginTop: 2 },
  countPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, backgroundColor: tokens.colors.surfaceSubtle, borderWidth: 0.5, borderColor: tokens.colors.hairline },
  mono: { fontFamily: tokens.typography.monoFont, fontSize: 11, color: tokens.colors.fgMuted, fontVariant: ['tabular-nums'] },
  tabRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, padding: 3, borderRadius: 9, backgroundColor: tokens.colors.surfaceSubtle, borderWidth: 0.5, borderColor: tokens.colors.hairline, marginBottom: 12 },
  tab: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 6 },
  tabActive: { backgroundColor: tokens.colors.surface },
  tabText: { fontSize: 11, fontWeight: '500', color: tokens.colors.fgMuted },
  tabTextActive: { color: tokens.colors.fgStrong },
  chartBox: { marginBottom: 12, paddingVertical: 10, paddingHorizontal: 10 },
  chartBars: { flexDirection: 'row', alignItems: 'flex-end', height: 56, gap: 6 },
  chartBarCol: { flex: 1, justifyContent: 'flex-end' },
  chartBar: { borderRadius: 4, backgroundColor: ${accentToken} },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  input: { flex: 1, height: 34, paddingHorizontal: 10, borderRadius: 8, borderWidth: 0.5, borderColor: tokens.colors.hairlineStrong, backgroundColor: tokens.colors.surfaceSubtle, fontSize: 12, color: tokens.colors.fg },
  list: { gap: 8 },
  row: { padding: 11, borderRadius: 10, backgroundColor: tokens.colors.surfaceSubtle, borderWidth: 0.5, borderColor: tokens.colors.hairline },
  rowSelected: { borderColor: ${accentToken}, backgroundColor: tokens.colors.blueSoft },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  rowCopy: { flex: 1 },
  dot: { width: 7, height: 7, borderRadius: 99, backgroundColor: tokens.colors.hairlineStrong },
  dotOn: { backgroundColor: ${accentToken} },
  rowTitle: { fontSize: 12.5, fontWeight: '500', color: tokens.colors.fgStrong },
  rowSub: { fontSize: 11, color: tokens.colors.fgMuted, marginTop: 1 },
  rowRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  badge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 999, backgroundColor: tokens.colors.surface, borderWidth: 0.5, borderColor: tokens.colors.hairline },
  badgeText: { fontSize: 10.5, fontWeight: '500', color: tokens.colors.fg },
  barTrack: { marginTop: 8, height: 4, borderRadius: 99, backgroundColor: tokens.colors.surfaceMuted, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 99, backgroundColor: ${accentToken} },
  detail: { marginTop: 8, paddingTop: 8, borderTopWidth: 0.5, borderTopColor: tokens.colors.hairline, fontSize: 11.5, lineHeight: 17, color: tokens.colors.fgMuted },
  footer: { marginTop: 12, paddingTop: 10, borderTopWidth: 0.5, borderTopColor: tokens.colors.hairline, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  footerText: { fontSize: 11.5, color: tokens.colors.fgMuted, flex: 1, marginRight: 8 },
});
`;
    return {
        fileName: `${m.pascalName}.tsx`,
        extension: '.tsx',
        dependencies: ['react', 'react-native'],
        content,
        extractedSummary: {
            archetype: m.archetype,
            itemCount: m.items.length,
            tabCount: m.tabs.length,
            hasChart: m.hasChart,
            hasInput: m.hasInput,
            hasSlider: m.hasSlider,
            hasExpandable: m.hasExpandable,
            hasAutoPlay: m.hasAutoPlay,
        },
    };
}
// ── 7. Flutter (Dart 3 + Material 3) Emitter (.dart) ─────────────────────────
function emitFlutter(m) {
    const accentColorRef = `AgentUiTokens.${m.accent}`;
    const dartItems = m.items
        .map((i) => `    ${m.pascalName}Item(
      id: ${escDart(i.id)},
      title: ${escDart(i.title)},
      subtitle: ${escDart(i.subtitle)},
      badge: ${escDart(i.badge)},
      meta: ${escDart(i.meta)},
      detail: ${escDart(i.detail)},
      value: ${Number(i.value).toFixed(2)},
      maxValue: ${Math.max(Number(i.maxValue), 1).toFixed(2)},
      active: ${i.active ? 'true' : 'false'},
    ),`)
        .join('\n');
    const dartTabs = m.tabs.map((t) => escDart(t)).join(', ');
    const dartSeries = m.chartSeries.map((n) => Number(n).toFixed(2)).join(', ');
    const chartPainterBlock = m.hasChart
        ? `
class _${m.pascalName}TrendPainter extends CustomPainter {
  const _${m.pascalName}TrendPainter({required this.series, required this.color});

  final List<double> series;
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    if (series.length < 2) return;
    final minVal = series.reduce(math.min);
    final maxVal = series.reduce(math.max);
    final span = math.max(maxVal - minVal, 1.0);

    final points = <Offset>[];
    for (var i = 0; i < series.length; i++) {
      final dx = 6 + (i / (series.length - 1)) * (size.width - 12);
      final dy = size.height - 8 - ((series[i] - minVal) / span) * (size.height - 16);
      points.add(Offset(dx, dy));
    }

    final path = Path()..moveTo(points.first.dx, points.first.dy);
    for (var i = 0; i < points.length - 1; i++) {
      final p0 = points[i];
      final p1 = points[i + 1];
      final midX = (p0.dx + p1.dx) / 2;
      path.cubicTo(midX, p0.dy, midX, p1.dy, p1.dx, p1.dy);
    }

    final fillPath = Path.from(path)
      ..lineTo(points.last.dx, size.height)
      ..lineTo(points.first.dx, size.height)
      ..close();

    final fillPaint = Paint()
      ..shader = LinearGradient(
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
        colors: [color.withValues(alpha: 0.16), color.withValues(alpha: 0.0)],
      ).createShader(Rect.fromLTWH(0, 0, size.width, size.height));

    canvas.drawPath(fillPath, fillPaint);

    final strokePaint = Paint()
      ..color = color
      ..strokeWidth = 2.0
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;

    canvas.drawPath(path, strokePaint);
  }

  @override
  bool shouldRepaint(covariant _${m.pascalName}TrendPainter oldDelegate) =>
      oldDelegate.series != series || oldDelegate.color != color;
}
`
        : '';
    const content = `import 'dart:async';
${m.hasChart ? "import 'dart:math' as math;\n" : ''}import 'package:flutter/material.dart';
import '../foundation/agent_ui_tokens.dart';
import '../foundation/surface_frame.dart';

class ${m.pascalName}Item {
  const ${m.pascalName}Item({
    required this.id,
    required this.title,
    required this.subtitle,
    required this.badge,
    required this.meta,
    required this.detail,
    required this.value,
    required this.maxValue,
    required this.active,
  });

  final String id;
  final String title;
  final String subtitle;
  final String badge;
  final String meta;
  final String detail;
  final double value;
  final double maxValue;
  final bool active;

  ${m.pascalName}Item copyWith({bool? active}) => ${m.pascalName}Item(
        id: id,
        title: title,
        subtitle: subtitle,
        badge: badge,
        meta: meta,
        detail: detail,
        value: value,
        maxValue: maxValue,
        active: active ?? this.active,
      );
}

/// Native Flutter (Dart 3 + Material 3) implementation of ${m.name}.
/// Uses Quiet Studio tokens, 0.5px concentric hairlines, and silky spring curves.
class ${m.pascalName} extends StatefulWidget {
  const ${m.pascalName}({
    super.key,
    this.title = ${escDart(m.name)},
    this.description = ${escDart(m.description)},
    this.initialItems,
    this.onSelect,
  });

  final String title;
  final String description;
  final List<${m.pascalName}Item>? initialItems;
  final ValueChanged<${m.pascalName}Item>? onSelect;

  static const List<${m.pascalName}Item> defaultItems = [
${dartItems}
  ];

  static const List<String> defaultTabs = [${dartTabs}];
  static const List<double> defaultSeries = [${dartSeries}];

  @override
  State<${m.pascalName}> createState() => _${m.pascalName}State();
}

class _${m.pascalName}State extends State<${m.pascalName}> {
  late List<${m.pascalName}Item> _items;
  late String _activeTab;
  late String _selectedId;
  String? _expandedId;
  bool _playing = ${m.hasAutoPlay ? 'true' : 'false'};
  double _sliderValue = ${Number(m.sliderInitial).toFixed(1)};
  final TextEditingController _inputController = TextEditingController();
  Timer? _autoTimer;

  @override
  void initState() {
    super.initState();
    _items = List<${m.pascalName}Item>.from(widget.initialItems ?? ${m.pascalName}.defaultItems);
    _activeTab = ${m.pascalName}.defaultTabs.isNotEmpty ? ${m.pascalName}.defaultTabs.first : 'All';
    _selectedId = _items.isNotEmpty ? _items.first.id : '';
    _expandedId = ${m.hasExpandable ? '_items.isNotEmpty ? _items.first.id : null' : 'null'};
    if (_playing) {
      _autoTimer = Timer.periodic(const Duration(milliseconds: 2400), (_) {
        if (!mounted || !_playing) return;
        final visible = _visibleItems;
        if (visible.length < 2) return;
        final idx = visible.indexWhere((i) => i.id == _selectedId);
        setState(() {
          _selectedId = visible[(idx + 1) % visible.length].id;
        });
      });
    }
  }

  @override
  void dispose() {
    _autoTimer?.cancel();
    _inputController.dispose();
    super.dispose();
  }

  List<${m.pascalName}Item> get _visibleItems {
    if (_activeTab.isEmpty || _activeTab == 'All') return _items;
    final filtered = _items
        .where((i) => i.badge.toLowerCase() == _activeTab.toLowerCase())
        .toList();
    return filtered.isNotEmpty ? filtered : _items;
  }

  void _selectItem(${m.pascalName}Item item) {
    setState(() {
      _playing = false;
      _selectedId = item.id;
      if (${m.hasExpandable ? 'true' : 'false'}) {
        _expandedId = _expandedId == item.id ? null : item.id;
      }
    });
    widget.onSelect?.call(item);
  }

  void _toggleItem(String id) {
    setState(() {
      _playing = false;
      _items = _items
          .map((item) => item.id == id ? item.copyWith(active: !item.active) : item)
          .toList();
    });
  }

  void _addDraft() {
    final text = _inputController.text.trim();
    if (text.isEmpty) return;
    final next = ${m.pascalName}Item(
      id: 'item_\${DateTime.now().millisecondsSinceEpoch}',
      title: text,
      subtitle: widget.description,
      badge: 'Active',
      meta: 'Now',
      detail: text,
      value: 84,
      maxValue: 100,
      active: true,
    );
    setState(() {
      _playing = false;
      _items = [next, ..._items];
      _selectedId = next.id;
    });
    _inputController.clear();
  }

  @override
  Widget build(BuildContext context) {
    final visible = _visibleItems;
    final activeCount = _items.where((i) => i.active).length;
    final selected = visible.isEmpty
        ? null
        : visible.firstWhere((i) => i.id == _selectedId, orElse: () => visible.first);

    return SurfaceFrame(
      padding: const EdgeInsets.all(18),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(widget.title, style: AgentUiTokens.titleStyle(fontSize: 13.5)),
                    const SizedBox(height: 2),
                    Text(widget.description, style: AgentUiTokens.subtleStyle(fontSize: 11.5)),
                  ],
                ),
              ),
              const SizedBox(width: 8),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                decoration: AgentUiTokens.badgeDecoration(
                  fill: AgentUiTokens.surfaceSubtle,
                  borderColor: AgentUiTokens.hairline,
                  radius: 999,
                ),
                child: Text(
                  '\$activeCount / \${_items.length}',
                  style: AgentUiTokens.tabularStyle(fontSize: 11),
                ),
              ),
              if (${m.hasAutoPlay ? 'true' : 'false'}) ...[
                const SizedBox(width: 6),
                AgentButton(
                  label: _playing ? 'Pause' : 'Play',
                  variant: AgentButtonVariant.secondary,
                  onPressed: () => setState(() => _playing = !_playing),
                ),
              ],
            ],
          ),
          if (${m.pascalName}.defaultTabs.isNotEmpty) ...[
            const SizedBox(height: 12),
            Wrap(
              spacing: 6,
              runSpacing: 6,
              children: ${m.pascalName}.defaultTabs.map((tab) {
                final active = _activeTab == tab;
                return GestureDetector(
                  onTap: () => setState(() {
                    _playing = false;
                    _activeTab = tab;
                  }),
                  child: AnimatedContainer(
                    duration: AgentUiTokens.fastDuration,
                    curve: AgentUiTokens.silkyCurve,
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                    decoration: AgentUiTokens.badgeDecoration(
                      fill: active ? AgentUiTokens.primary : AgentUiTokens.surfaceSubtle,
                      borderColor: active ? AgentUiTokens.primary : AgentUiTokens.hairline,
                      radius: AgentUiTokens.radiusControl,
                    ),
                    child: Text(
                      tab,
                      style: AgentUiTokens.subtleStyle(
                        color: active ? AgentUiTokens.onPrimary : AgentUiTokens.fgMuted,
                        fontSize: 11,
                        weight: FontWeight.w500,
                      ),
                    ),
                  ),
                );
              }).toList(),
            ),
          ],
          if (${m.hasChart ? 'true' : 'false'} && ${m.pascalName}.defaultSeries.length > 1) ...[
            const SizedBox(height: 12),
            SurfaceInset(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
              child: SizedBox(
                height: 68,
                width: double.infinity,
                child: CustomPaint(
                  painter: ${m.hasChart ? `_${m.pascalName}TrendPainter(series: ${m.pascalName}.defaultSeries, color: ${accentColorRef})` : 'null'},
                ),
              ),
            ),
          ],
          if (${m.hasSlider ? 'true' : 'false'}) ...[
            const SizedBox(height: 10),
            Row(
              children: [
                Expanded(
                  child: Slider(
                    value: _sliderValue.clamp(${Number(m.sliderMin).toFixed(1)}, ${Number(m.sliderMax).toFixed(1)}),
                    min: ${Number(m.sliderMin).toFixed(1)},
                    max: ${Number(m.sliderMax).toFixed(1)},
                    activeColor: ${accentColorRef},
                    onChanged: (val) => setState(() {
                      _playing = false;
                      _sliderValue = val;
                    }),
                  ),
                ),
                Text(_sliderValue.toStringAsFixed(0), style: AgentUiTokens.tabularStyle(fontSize: 11.5)),
              ],
            ),
          ],
          if (${m.hasInput ? 'true' : 'false'}) ...[
            const SizedBox(height: 10),
            Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _inputController,
                    onSubmitted: (_) => _addDraft(),
                    style: AgentUiTokens.bodyStyle(fontSize: 12),
                    decoration: InputDecoration(
                      isDense: true,
                      hintText: ${escDart(m.inputPlaceholder)},
                      contentPadding: const EdgeInsets.symmetric(horizontal: 10, vertical: 9),
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(AgentUiTokens.radiusControl),
                        borderSide: const BorderSide(color: AgentUiTokens.hairlineStrong, width: 0.5),
                      ),
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                AgentButton(
                  label: 'Add',
                  variant: AgentButtonVariant.primary,
                  onPressed: _addDraft,
                ),
              ],
            ),
          ],
          const SizedBox(height: 12),
          ...visible.map((item) {
            final isSelected = _selectedId == item.id;
            final ratio = (item.value / (item.maxValue <= 0 ? 1 : item.maxValue)).clamp(0.08, 1.0);
            return Padding(
              padding: const EdgeInsets.only(bottom: 8),
              child: GestureDetector(
                onTap: () => _selectItem(item),
                child: AnimatedContainer(
                  duration: AgentUiTokens.fastDuration,
                  curve: AgentUiTokens.silkyCurve,
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                  decoration: AgentUiTokens.insetDecoration(
                    radius: AgentUiTokens.radiusInner,
                    color: isSelected ? ${accentColorRef}.withValues(alpha: 0.05) : AgentUiTokens.surfaceSubtle,
                    borderColor: isSelected ? ${accentColorRef} : AgentUiTokens.hairline,
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Row(
                        children: [
                          Container(
                            width: 7,
                            height: 7,
                            decoration: BoxDecoration(
                              shape: BoxShape.circle,
                              color: item.active ? ${accentColorRef} : AgentUiTokens.hairlineStrong,
                            ),
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  item.title,
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: AgentUiTokens.bodyStyle(fontSize: 12.5, weight: FontWeight.w500),
                                ),
                                if (item.subtitle.isNotEmpty)
                                  Text(
                                    item.subtitle,
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: AgentUiTokens.subtleStyle(fontSize: 11),
                                  ),
                              ],
                            ),
                          ),
                          if (item.badge.isNotEmpty) ...[
                            const SizedBox(width: 6),
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                              decoration: AgentUiTokens.badgeDecoration(
                                fill: AgentUiTokens.surface,
                                borderColor: AgentUiTokens.hairline,
                                radius: 999,
                              ),
                              child: Text(item.badge, style: AgentUiTokens.subtleStyle(color: AgentUiTokens.fg, fontSize: 10.5)),
                            ),
                          ],
                          if (${m.hasToggle ? 'true' : 'false'}) ...[
                            const SizedBox(width: 6),
                            AgentButton(
                              label: item.active ? 'On' : 'Off',
                              variant: AgentButtonVariant.ghost,
                              onPressed: () => _toggleItem(item.id),
                            ),
                          ],
                        ],
                      ),
                      const SizedBox(height: 8),
                      ClipRRect(
                        borderRadius: BorderRadius.circular(999),
                        child: LinearProgressIndicator(
                          value: ratio,
                          minHeight: 4,
                          backgroundColor: AgentUiTokens.surfaceMuted,
                          valueColor: const AlwaysStoppedAnimation<Color>(${accentColorRef}),
                        ),
                      ),
                      if (_expandedId == item.id && item.detail.isNotEmpty) ...[
                        const SizedBox(height: 8),
                        const Divider(height: 1, thickness: 0.5, color: AgentUiTokens.hairline),
                        const SizedBox(height: 8),
                        Text(item.detail, style: AgentUiTokens.subtleStyle(fontSize: 11.5)),
                      ],
                    ],
                  ),
                ),
              ),
            );
          }),
          if (selected != null) ...[
            const SizedBox(height: 4),
            const Divider(height: 1, thickness: 0.5, color: AgentUiTokens.hairline),
            const SizedBox(height: 10),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Text(
                    selected.title,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: AgentUiTokens.subtleStyle(fontSize: 11.5),
                  ),
                ),
                Text(
                  selected.meta.isNotEmpty ? selected.meta : selected.badge,
                  style: AgentUiTokens.tabularStyle(color: AgentUiTokens.fgMuted, fontSize: 11),
                ),
              ],
            ),
          ],
        ],
      ),
    );
  }
}
${chartPainterBlock}`;
    return {
        fileName: `${m.snakeName}.dart`,
        extension: '.dart',
        dependencies: ['flutter'],
        content,
        extractedSummary: {
            archetype: m.archetype,
            itemCount: m.items.length,
            tabCount: m.tabs.length,
            hasChart: m.hasChart,
            hasInput: m.hasInput,
            hasSlider: m.hasSlider,
            hasExpandable: m.hasExpandable,
            hasAutoPlay: m.hasAutoPlay,
        },
    };
}
// ── 8. SwiftUI (Swift / iOS 17+ / macOS 14+) Emitter (.swift) ────────────────
function emitSwiftUI(m) {
    const swiftAccent = m.accent === 'slate' ? 'AgentUI.ColorToken.zinc' : `AgentUI.ColorToken.${m.accent}`;
    const swiftItems = m.items
        .map((i) => `        ${m.pascalName}Item(
            id: ${escSwift(i.id)},
            title: ${escSwift(i.title)},
            subtitle: ${escSwift(i.subtitle)},
            badge: ${escSwift(i.badge)},
            meta: ${escSwift(i.meta)},
            detail: ${escSwift(i.detail)},
            value: ${Number(i.value).toFixed(2)},
            maxValue: ${Math.max(Number(i.maxValue), 1).toFixed(2)},
            active: ${i.active ? 'true' : 'false'}
        )`)
        .join(',\n');
    const swiftTabs = m.tabs.map((t) => escSwift(t)).join(', ');
    const swiftSeries = m.chartSeries.map((n) => Number(n).toFixed(2)).join(', ');
    const content = `import SwiftUI

public struct ${m.pascalName}Item: Identifiable, Hashable {
    public let id: String
    public var title: String
    public var subtitle: String
    public var badge: String
    public var meta: String
    public var detail: String
    public var value: Double
    public var maxValue: Double
    public var active: Bool

    public init(
        id: String,
        title: String,
        subtitle: String,
        badge: String,
        meta: String,
        detail: String,
        value: Double,
        maxValue: Double,
        active: Bool
    ) {
        self.id = id
        self.title = title
        self.subtitle = subtitle
        self.badge = badge
        self.meta = meta
        self.detail = detail
        self.value = value
        self.maxValue = maxValue
        self.active = active
    }
}

/// Native SwiftUI (iOS 17+ / macOS 14+) implementation of ${m.name}.
public struct ${m.pascalName}View: View {
    public static let defaultItems: [${m.pascalName}Item] = [
${swiftItems}
    ]
    public static let defaultTabs: [String] = [${swiftTabs}]
    public static let defaultSeries: [Double] = [${swiftSeries}]

    private let title: String
    private let subtitle: String

    @State private var items: [${m.pascalName}Item]
    @State private var activeTab: String
    @State private var selectedId: String
    @State private var expandedId: String?
    @State private var draftText: String = ""
    @State private var sliderValue: Double = ${Number(m.sliderInitial).toFixed(1)}

    public init(
        title: String = ${escSwift(m.name)},
        subtitle: String = ${escSwift(m.description)},
        items: [${m.pascalName}Item] = ${m.pascalName}View.defaultItems
    ) {
        self.title = title
        self.subtitle = subtitle
        _items = State(initialValue: items)
        _activeTab = State(initialValue: Self.defaultTabs.first ?? "All")
        _selectedId = State(initialValue: items.first?.id ?? "")
        _expandedId = State(initialValue: ${m.hasExpandable ? 'items.first?.id' : 'nil'})
    }

    private var visibleItems: [${m.pascalName}Item] {
        if activeTab.isEmpty || activeTab == "All" { return items }
        let matched = items.filter { $0.badge.lowercased() == activeTab.lowercased() }
        return matched.isEmpty ? items : matched
    }

    private var selectedItem: ${m.pascalName}Item? {
        visibleItems.first(where: { $0.id == selectedId }) ?? visibleItems.first
    }

    private var activeCount: Int {
        items.filter(\\.active).count
    }

    public var body: some View {
        SurfaceFrame {
            VStack(alignment: .leading, spacing: 12) {
                HStack(alignment: .top, spacing: 8) {
                    VStack(alignment: .leading, spacing: 2) {
                        Text(title)
                            .font(.system(size: 13.5, weight: .semibold))
                            .foregroundStyle(AgentUI.ColorToken.fgStrong)
                        Text(subtitle)
                            .font(.system(size: 11.5))
                            .foregroundStyle(AgentUI.ColorToken.fgMuted)
                            .lineLimit(2)
                    }
                    Spacer(minLength: 8)
                    Text("\\(activeCount) / \\(items.count)")
                        .agentNumericText(size: 11, weight: .medium)
                        .foregroundStyle(AgentUI.ColorToken.fgMuted)
                        .padding(.horizontal, 8)
                        .padding(.vertical, 3)
                        .background(Capsule().fill(AgentUI.ColorToken.surfaceSubtle))
                        .overlay(Capsule().strokeBorder(AgentUI.ColorToken.hairline, lineWidth: 0.5))
                }

                if !Self.defaultTabs.isEmpty {
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 4) {
                            ForEach(Self.defaultTabs, id: \\.self) { tab in
                                let isActive = activeTab == tab
                                Button {
                                    withAnimation(AgentUI.Motion.crisp) {
                                        activeTab = tab
                                    }
                                } label: {
                                    Text(tab)
                                        .font(.system(size: 11, weight: .medium))
                                        .foregroundStyle(isActive ? AgentUI.ColorToken.onPrimary : AgentUI.ColorToken.fgMuted)
                                        .padding(.horizontal, 9)
                                        .padding(.vertical, 5)
                                        .background(
                                            RoundedRectangle(cornerRadius: AgentUI.Radius.control, style: .continuous)
                                                .fill(isActive ? AgentUI.ColorToken.primary : AgentUI.ColorToken.surfaceSubtle)
                                        )
                                }
                                .buttonStyle(.plain)
                            }
                        }
                    }
                }

                if ${m.hasChart ? 'true' : 'false'} && Self.defaultSeries.count > 1 {
                    SurfaceInset {
                        GeometryReader { geo in
                            let vals = Self.defaultSeries
                            let minV = vals.min() ?? 0
                            let maxV = vals.max() ?? 1
                            let span = max(maxV - minV, 1)
                            Path { path in
                                for (idx, val) in vals.enumerated() {
                                    let x = 4 + CGFloat(idx) / CGFloat(max(vals.count - 1, 1)) * (geo.size.width - 8)
                                    let y = geo.size.height - 6 - CGFloat((val - minV) / span) * (geo.size.height - 12)
                                    if idx == 0 {
                                        path.move(to: CGPoint(x: x, y: y))
                                    } else {
                                        path.addLine(to: CGPoint(x: x, y: y))
                                    }
                                }
                            }
                            .stroke(${swiftAccent}, style: StrokeStyle(lineWidth: 2, lineCap: .round, lineJoin: .round))
                        }
                        .frame(height: 64)
                    }
                }

                if ${m.hasSlider ? 'true' : 'false'} {
                    HStack(spacing: 8) {
                        Slider(value: $sliderValue, in: ${Number(m.sliderMin).toFixed(1)}...${Number(m.sliderMax).toFixed(1)})
                            .tint(${swiftAccent})
                        Text("\\(Int(sliderValue))")
                            .agentNumericText(size: 11.5)
                            .foregroundStyle(AgentUI.ColorToken.fgMuted)
                    }
                }

                if ${m.hasInput ? 'true' : 'false'} {
                    HStack(spacing: 8) {
                        TextField(${escSwift(m.inputPlaceholder)}, text: $draftText)
                            .textFieldStyle(.roundedBorder)
                            .font(.system(size: 12))
                        Button("Add") {
                            let trimmed = draftText.trimmingCharacters(in: .whitespacesAndNewlines)
                            guard !trimmed.isEmpty else { return }
                            let next = ${m.pascalName}Item(
                                id: UUID().uuidString,
                                title: trimmed,
                                subtitle: subtitle,
                                badge: "Active",
                                meta: "Now",
                                detail: trimmed,
                                value: 84,
                                maxValue: 100,
                                active: true
                            )
                            withAnimation(AgentUI.Motion.snappy) {
                                items.insert(next, at: 0)
                                selectedId = next.id
                                draftText = ""
                            }
                        }
                        .buttonStyle(.borderedProminent)
                        .controlSize(.small)
                    }
                }

                VStack(spacing: 7) {
                    ForEach(visibleItems) { item in
                        let isSelected = selectedId == item.id
                        let ratio = min(1.0, max(0.08, item.value / max(item.maxValue, 1)))
                        VStack(alignment: .leading, spacing: 7) {
                            HStack(spacing: 8) {
                                Circle()
                                    .fill(item.active ? ${swiftAccent} : AgentUI.ColorToken.hairlineStrong)
                                    .frame(width: 7, height: 7)
                                VStack(alignment: .leading, spacing: 1) {
                                    Text(item.title)
                                        .font(.system(size: 12.5, weight: .medium))
                                        .foregroundStyle(AgentUI.ColorToken.fgStrong)
                                        .lineLimit(1)
                                    if !item.subtitle.isEmpty {
                                        Text(item.subtitle)
                                            .font(.system(size: 11))
                                            .foregroundStyle(AgentUI.ColorToken.fgMuted)
                                            .lineLimit(1)
                                    }
                                }
                                Spacer(minLength: 6)
                                if !item.badge.isEmpty {
                                    Text(item.badge)
                                        .font(.system(size: 10.5, weight: .medium))
                                        .foregroundStyle(AgentUI.ColorToken.fg)
                                        .padding(.horizontal, 7)
                                        .padding(.vertical, 2)
                                        .background(Capsule().fill(AgentUI.ColorToken.surface))
                                        .overlay(Capsule().strokeBorder(AgentUI.ColorToken.hairline, lineWidth: 0.5))
                                }
                                if ${m.hasToggle ? 'true' : 'false'} {
                                    Button(item.active ? "On" : "Off") {
                                        withAnimation(AgentUI.Motion.crisp) {
                                            if let idx = items.firstIndex(where: { $0.id == item.id }) {
                                                items[idx].active.toggle()
                                            }
                                        }
                                    }
                                    .font(.system(size: 10.5, weight: .medium))
                                    .buttonStyle(.bordered)
                                    .controlSize(.mini)
                                }
                            }

                            GeometryReader { barGeo in
                                ZStack(alignment: .leading) {
                                    Capsule().fill(AgentUI.ColorToken.surfaceMuted)
                                    Capsule()
                                        .fill(${swiftAccent})
                                        .frame(width: barGeo.size.width * ratio)
                                }
                            }
                            .frame(height: 4)

                            if expandedId == item.id && !item.detail.isEmpty {
                                Divider().overlay(AgentUI.ColorToken.hairline)
                                Text(item.detail)
                                    .font(.system(size: 11.5))
                                    .foregroundStyle(AgentUI.ColorToken.fgMuted)
                            }
                        }
                        .padding(11)
                        .background(
                            RoundedRectangle(cornerRadius: AgentUI.Radius.inner, style: .continuous)
                                .fill(isSelected ? ${swiftAccent}.opacity(0.05) : AgentUI.ColorToken.surfaceSubtle)
                        )
                        .overlay(
                            RoundedRectangle(cornerRadius: AgentUI.Radius.inner, style: .continuous)
                                .strokeBorder(isSelected ? ${swiftAccent} : AgentUI.ColorToken.hairline, lineWidth: 0.5)
                        )
                        .contentShape(Rectangle())
                        .onTapGesture {
                            withAnimation(AgentUI.Motion.snappy) {
                                selectedId = item.id
                                if ${m.hasExpandable ? 'true' : 'false'} {
                                    expandedId = expandedId == item.id ? nil : item.id
                                }
                            }
                        }
                    }
                }

                if let current = selectedItem {
                    Divider().overlay(AgentUI.ColorToken.hairline)
                    HStack {
                        Text(current.title)
                            .font(.system(size: 11.5))
                            .foregroundStyle(AgentUI.ColorToken.fgMuted)
                            .lineLimit(1)
                        Spacer()
                        Text(current.meta.isEmpty ? current.badge : current.meta)
                            .agentNumericText(size: 11)
                            .foregroundStyle(AgentUI.ColorToken.fgMuted)
                    }
                }
            }
        }
    }
}
`;
    return {
        fileName: `${m.pascalName}View.swift`,
        extension: '.swift',
        dependencies: ['SwiftUI'],
        content,
        extractedSummary: {
            archetype: m.archetype,
            itemCount: m.items.length,
            tabCount: m.tabs.length,
            hasChart: m.hasChart,
            hasInput: m.hasInput,
            hasSlider: m.hasSlider,
            hasExpandable: m.hasExpandable,
            hasAutoPlay: m.hasAutoPlay,
        },
    };
}
/**
 * Deterministic, zero-dependency TSX -> Native 8-Framework Compiler.
 * Runs in < 1.2 ms per component inside Cloudflare Workers (Free Plan safe) and Node.js.
 */
export function compileComponentToFramework(payload, framework) {
    const model = extractComponentModel(payload);
    switch (framework) {
        case 'vue':
            return emitVue(model);
        case 'svelte':
            return emitSvelte(model);
        case 'html':
            return emitHtml(model);
        case 'angular':
            return emitAngular(model);
        case 'solid':
            return emitSolid(model);
        case 'react-native':
            return emitReactNative(model);
        case 'flutter':
            return emitFlutter(model);
        case 'swiftui':
            return emitSwiftUI(model);
    }
}
