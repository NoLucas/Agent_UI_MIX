#!/usr/bin/env node
/**
 * Agent UI Mix (Free Open-Source Edition) — Local 10-Framework MCP Stdio Server
 *
 * Serves all 79 Free MIT components (React TS, lossless React JS, plus 70 native ports
 * & 24 foundation files across React, Vue 3, Svelte 5, HTML/JS, Angular, SolidJS,
 * React Native, Flutter, and SwiftUI) directly from this repository with zero API keys.
 *
 * Need all 5,202 components (Core Pro 2802 +@ + 4 Ultra Specialty Theme Packs · 1,800 UIs)?
 * Connect to our hosted Remote MCP:
 *   https://mcp.agentuimix.dev/mcp  (https://agentuimix.dev/pricing)
 */

import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const REGISTRY_DIR = path.join(ROOT, 'registry');
const FRAMEWORKS_DIR = path.join(ROOT, 'frameworks');

const INDEX = JSON.parse(fs.readFileSync(path.join(REGISTRY_DIR, 'index.json'), 'utf8'));
const ITEMS_BY_ID = new Map(INDEX.items.map((item) => [item.id, item]));

const REACT_DEPS = [
  'motion',
  'lucide-react',
  'clsx',
  'tailwind-merge',
  'class-variance-authority',
  '@number-flow/react',
  '@radix-ui/react-slot',
  '@radix-ui/react-popover',
  '@radix-ui/react-tooltip',
  '@radix-ui/react-switch',
  '@dnd-kit/core',
];
const REACT_INSTALL_CMD = `npm install ${REACT_DEPS.join(' ')}`;

function buildReactInstallCmd(extraDeps) {
  const merged = new Set(REACT_DEPS);
  for (const dep of extraDeps || []) {
    if (dep && dep !== 'react' && dep !== 'react-dom') merged.add(dep);
  }
  return `npm install ${[...merged].join(' ')}`;
}

const NON_REACT_TARGET_BASE = {
  vue: 'src/agent-ui',
  svelte: 'src/lib/agent-ui',
  html: 'agent-ui',
  angular: 'src/app/agent-ui',
  solid: 'src/agent-ui',
  'react-native': 'src/agent-ui',
  flutter: 'lib/agent_ui',
  swiftui: 'Sources/AgentUI',
};

const FRAMEWORKS = {
  'react-tsx': { id: 'react-tsx', label: 'React (TypeScript)', extension: '.tsx', installHint: REACT_INSTALL_CMD },
  'react-jsx': { id: 'react-jsx', label: 'React (JavaScript)', extension: '.jsx', installHint: REACT_INSTALL_CMD },
  vue: { id: 'vue', label: 'Vue 3', extension: '.vue', installHint: 'npm install lucide-vue-next (Vue 3.5+ <script setup lang="ts"> + tokens.css)' },
  svelte: { id: 'svelte', label: 'Svelte 5', extension: '.svelte', installHint: 'npm install lucide-svelte (Svelte 5 Runes + tokens.css)' },
  html: { id: 'html', label: 'HTML / Vanilla JS', extension: '.html', installHint: 'Zero build step — drop-in HTML/CSS/ESM' },
  angular: { id: 'angular', label: 'Angular 19+', extension: '.component.ts', installHint: 'Angular 19+ standalone component (@angular/core, @angular/common, @angular/platform-browser)' },
  solid: { id: 'solid', label: 'SolidJS', extension: '.tsx', installHint: 'SolidJS 1.9+ signals' },
  'react-native': { id: 'react-native', label: 'React Native', extension: '.tsx', installHint: 'npm install react-native-svg (React Native / Expo + tokens.ts)' },
  flutter: { id: 'flutter', label: 'Flutter (Dart 3)', extension: '.dart', installHint: 'Flutter 3.24+ / Dart 3 (tokens.dart)' },
  swiftui: { id: 'swiftui', label: 'SwiftUI (Swift)', extension: '.swift', installHint: 'iOS 17+ / macOS 14+ SwiftUI (StudioTokens.swift)' },
};

const ALIASES = {
  react: 'react-tsx', tsx: 'react-tsx', ts: 'react-tsx',
  jsx: 'react-jsx', js: 'react-jsx',
  vue3: 'vue', nuxt: 'vue', svelte5: 'svelte', vanilla: 'html',
  ng: 'angular', solidjs: 'solid', rn: 'react-native', expo: 'react-native',
  dart: 'flutter', swift: 'swiftui', ios: 'swiftui',
};

function normFw(raw) {
  if (!raw) return 'react-tsx';
  const k = String(raw).trim().toLowerCase();
  return FRAMEWORKS[k] ? k : (ALIASES[k] || 'react-tsx');
}

const TOOLS = [
  {
    name: 'check_access',
    description: 'Check active MCP edition (Free MIT local stdio: 79 components unlocked across all 10 frameworks) and Remote MCP upgrade endpoint.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'list_frameworks',
    description: 'List all 10 supported languages & frameworks in Agent UI Mix Free.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'list_components',
    description: 'List the 79 Free MIT components, optionally filtered by category or framework.',
    inputSchema: {
      type: 'object',
      properties: {
        category: { type: 'string' },
        framework: { type: 'string' },
      },
    },
  },
  {
    name: 'search_components',
    description: 'Search the 79 Free MIT components by keyword.',
    inputSchema: {
      type: 'object',
      required: ['query'],
      properties: { query: { type: 'string' } },
    },
  },
  {
    name: 'get_foundation_files',
    description: 'Get native Quiet Studio design tokens & motion foundation files for any of the 10 frameworks.',
    inputSchema: {
      type: 'object',
      properties: { framework: { type: 'string' } },
    },
  },
  {
    name: 'get_component_code',
    description: 'Get complete source code for any of the 79 Free MIT components across all 10 frameworks.',
    inputSchema: {
      type: 'object',
      required: ['id'],
      properties: {
        id: { type: 'string' },
        framework: { type: 'string' },
      },
    },
  },
];

function toolRes(payload, isError = false) {
  return {
    content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }],
    ...(isError ? { isError: true } : {}),
  };
}

function handleTool(name, args = {}) {
  if (name === 'check_access') {
    return toolRes({
      server: { name: 'agent-ui-mix-free', version: '3.0.0' },
      edition: 'free-mit',
      tier: 'free',
      unlockedPro: false,
      unlockedUltra: false,
      freeComponents: INDEX.freeComponents,
      unlockedComponents: INDEX.freeComponents,
      supportedFrameworks: Object.keys(FRAMEWORKS),
      nativeDeliveryAll10Frameworks: true,
      remoteMcpEndpoint: INDEX.remoteMcpEndpoint || 'https://mcp.agentuimix.dev/mcp',
      upgradeUrl: 'https://agentuimix.dev/pricing',
    });
  }

  if (name === 'list_frameworks') {
    const frameworks = Object.values(FRAMEWORKS).map((fw) => {
      const isReact = fw.id === 'react-tsx' || fw.id === 'react-jsx';
      const handcraftedPorts = isReact
        ? INDEX.freeComponents
        : INDEX.items.filter((i) => Array.isArray(i.nativeFrameworks) && i.nativeFrameworks.includes(fw.id)).length;
      return {
        ...fw,
        deliveryMode: 'native',
        readyToUseComponents: INDEX.freeComponents,
        handcraftedPorts,
        compiledNativeComponents: INDEX.freeComponents - handcraftedPorts,
      };
    });
    return toolRes({
      edition: 'free-mit',
      deliveryMode: 'native',
      freeComponents: INDEX.freeComponents,
      remoteProMcp: INDEX.remoteMcpEndpoint,
      frameworks,
    });
  }

  if (name === 'list_components') {
    const cat = typeof args.category === 'string' ? args.category.trim().toLowerCase() : '';
    const fw = typeof args.framework === 'string' ? normFw(args.framework) : '';
    let items = INDEX.items;
    if (cat) items = items.filter((i) => i.category === cat);
    if (fw && fw !== 'react-tsx' && fw !== 'react-jsx') {
      items = [...items].sort((a, b) => {
        const aHand = Array.isArray(a.nativeFrameworks) && a.nativeFrameworks.includes(fw) ? 1 : 0;
        const bHand = Array.isArray(b.nativeFrameworks) && b.nativeFrameworks.includes(fw) ? 1 : 0;
        return bHand - aHand;
      });
    }
    const activeFw = fw || 'react-tsx';
    const mapped = items.map((i) => ({
      ...i,
      deliveryMode: 'native',
      quality:
        activeFw === 'react-tsx' ||
        activeFw === 'react-jsx' ||
        (Array.isArray(i.nativeFrameworks) && i.nativeFrameworks.includes(activeFw))
          ? 'handcrafted'
          : 'ast-compiled-native',
    }));
    return toolRes({ framework: activeFw, deliveryMode: 'native', count: mapped.length, items: mapped });
  }

  if (name === 'search_components') {
    const q = String(args.query || '').trim().toLowerCase();
    const terms = q.split(/\s+/).filter(Boolean);
    const matches = INDEX.items.filter((i) => {
      const hay = `${i.id} ${i.name} ${i.category} ${i.description}`.toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
    return toolRes({ query: q, count: matches.length, results: matches });
  }

  if (name === 'get_foundation_files') {
    const fw = normFw(args.framework);
    if (fw === 'react-jsx') {
      const jsxFdnPath = path.join(REGISTRY_DIR, 'frameworks', 'react-jsx', 'foundations.json');
      if (fs.existsSync(jsxFdnPath)) {
        const jsxFdn = JSON.parse(fs.readFileSync(jsxFdnPath, 'utf8'));
        return toolRes({
          ...jsxFdn,
          framework: 'react-jsx',
          meta: FRAMEWORKS['react-jsx'],
          dependencies: REACT_DEPS,
          installCommand: REACT_INSTALL_CMD,
        });
      }
    }
    if (fw === 'react-tsx' || fw === 'react-jsx') {
      const files = ['tokens.json', 'agent-types.json', 'motion-engine.json', 'use-viewport-autoplay.json', 'utils.json', 'primitives.json', 'tool-icons.json']
        .filter((f) => fs.existsSync(path.join(REGISTRY_DIR, f)))
        .map((f) => JSON.parse(fs.readFileSync(path.join(REGISTRY_DIR, f), 'utf8')))
        .flatMap((j) => (j.files || []).map((entry) => ({
          name: path.basename(entry.path),
          file: entry.path,
          targetPath: entry.path,
          content: entry.content,
        })));
      return toolRes({
        framework: fw,
        meta: FRAMEWORKS[fw],
        dependencies: REACT_DEPS,
        installCommand: REACT_INSTALL_CMD,
        files,
      });
    }
    const fdnPath = path.join(REGISTRY_DIR, 'frameworks', fw, 'foundations.json');
    if (!fs.existsSync(fdnPath)) {
      return toolRes({ error: 'FOUNDATION_NOT_FOUND', framework: fw }, true);
    }
    const fdnJson = JSON.parse(fs.readFileSync(fdnPath, 'utf8'));
    const baseDir = NON_REACT_TARGET_BASE[fw];
    const normalizedFiles = (fdnJson.files || []).map((entry) => {
      const rawRel = String(entry.targetPath || entry.file || entry.name || '').replace(/^\/+/, '');
      const tp = rawRel.startsWith(`${baseDir}/`) ? rawRel : `${baseDir}/${rawRel}`;
      return {
        ...entry,
        file: tp,
        targetPath: tp,
      };
    });
    return toolRes({
      ...fdnJson,
      files: normalizedFiles,
    });
  }

  if (name === 'get_component_code') {
    const id = String(args.id || '').trim();
    if (!id || !/^[a-z0-9-]+$/i.test(id)) {
      return toolRes({ error: 'INVALID_COMPONENT_ID', id, message: 'Provide a valid component ID.' }, true);
    }
    const fw = normFw(args.framework);
    const item = ITEMS_BY_ID.get(id);
    if (!item) {
      return toolRes(
        {
          error: 'NOT_IN_FREE_REPO',
          id,
          message: `"${id}" is not among the 79 Free MIT components in this repository. For all 5,202 components (Core Pro 2802 +@ + 4 Ultra Specialty Theme Packs · 1,800 UIs), connect to https://mcp.agentuimix.dev/mcp or visit https://agentuimix.dev/pricing.`,
        },
        true
      );
    }

    const regItem = JSON.parse(fs.readFileSync(path.join(REGISTRY_DIR, `${id}.json`), 'utf8'));
    const mergedReactDeps = Array.from(new Set([...REACT_DEPS, ...(regItem.dependencies || [])])).sort();
    const perComponentInstallCmd = buildReactInstallCmd(mergedReactDeps);
    if (fw === 'react-tsx') {
      const targetPath = regItem.files?.[0]?.path || `src/components/agent-ui/${item.fileName}`;
      return toolRes({
        id,
        name: item.name,
        framework: fw,
        mode: 'native',
        quality: 'handcrafted',
        fileName: item.fileName,
        targetPath,
        dependencies: mergedReactDeps,
        installCommand: perComponentInstallCmd,
        usage: regItem.usage,
        content: regItem.files[0].content,
      });
    }
    if (fw === 'react-jsx') {
      const targetPath = `src/components/agent-ui/${regItem.jsxFileName}`;
      return toolRes({
        id,
        name: item.name,
        framework: fw,
        mode: 'native',
        quality: 'ast-compiled-native',
        compiler: 'ts-ast-v2',
        fileName: regItem.jsxFileName,
        targetPath,
        dependencies: mergedReactDeps,
        installCommand: perComponentInstallCmd,
        usage: regItem.usage,
        content: regItem.jsxCode,
      });
    }

    const nativePath = path.join(REGISTRY_DIR, 'frameworks', fw, `${id}.json`);
    if (fs.existsSync(nativePath)) {
      const parsed = JSON.parse(fs.readFileSync(nativePath, 'utf8'));
      const baseDir = NON_REACT_TARGET_BASE[fw];
      const targetPath = parsed.targetPath || `${baseDir}/components/${parsed.fileName}`;
      return toolRes({
        ...parsed,
        targetPath,
        mode: 'native',
        quality: parsed.quality || 'handcrafted',
      });
    }

    return toolRes(
      {
        error: 'NATIVE_FILE_MISSING',
        id,
        framework: fw,
        message: `Native ${fw} payload missing for "${id}".`,
      },
      true
    );
  }

  return toolRes({ error: 'UNKNOWN_TOOL', name }, true);
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
function send(msg) {
  process.stdout.write(JSON.stringify(msg) + '\n');
}

rl.on('line', (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let req;
  try {
    req = JSON.parse(trimmed);
  } catch {
    return;
  }
  const { id, method, params } = req;
  if (method === 'initialize') {
    send({
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: params?.protocolVersion || '2025-03-26',
        capabilities: {
          tools: { listChanged: false },
          resources: { subscribe: false, listChanged: false },
          prompts: { listChanged: false },
        },
        serverInfo: { name: 'agent-ui-mix-free', version: '3.0.0' },
      },
    });
  } else if (method === 'notifications/initialized') {
    // no-op
  } else if (method === 'ping') {
    send({ jsonrpc: '2.0', id, result: {} });
  } else if (method === 'tools/list') {
    send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
  } else if (method === 'resources/list') {
    send({ jsonrpc: '2.0', id, result: { resources: [] } });
  } else if (method === 'prompts/list') {
    send({ jsonrpc: '2.0', id, result: { prompts: [] } });
  } else if (method === 'tools/call') {
    send({ jsonrpc: '2.0', id, result: handleTool(params?.name, params?.arguments) });
  } else if (id !== undefined) {
    send({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } });
  }
});
