<p align="center">
  <a href="https://agentuimix.dev">
    <picture>
      <source srcset="./.github/assets/banner.webp" type="image/webp">
      <img alt="Agent UI Mix — Beautiful AI Component Library, Made for Coding Agents. 5,202 Living UIs across 10 Native Stacks via Remote MCP." src="./.github/assets/banner.png" width="100%">
    </picture>
  </a>
</p>

<p align="center">
  <a href="./LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-171717?style=flat-square&labelColor=171717&color=262626"></a>
  <a href="https://agentuimix.dev/library/free"><img alt="79 Free MIT UIs" src="https://img.shields.io/badge/free%20MIT-79%20UIs%20%C3%97%2010%20stacks-10b981?style=flat-square&labelColor=171717"></a>
  <a href="https://agentuimix.dev"><img alt="5,202 Living UIs" src="https://img.shields.io/badge/catalog-5%2C202%20living%20UIs-FF557D?style=flat-square&labelColor=171717"></a>
  <a href="https://agentuimix.dev/themes"><img alt="4 Specialty Theme Packs" src="https://img.shields.io/badge/theme%20packs-4%20worlds%20(1%2C800%20UIs)-d946ef?style=flat-square&labelColor=171717"></a>
  <a href="#one-library-10-native-languages--frameworks"><img alt="10 Native Stacks" src="https://img.shields.io/badge/native%20output-10%20frameworks-0ea5e9?style=flat-square&labelColor=171717"></a>
  <a href="#connect-your-coding-agent-in-10-seconds"><img alt="Remote MCP" src="https://img.shields.io/badge/Remote%20MCP-streamable%20HTTP-f59e0b?style=flat-square&labelColor=171717"></a>
  <a href="https://github.com/NoLucas/Agent_UI_MIX/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/NoLucas/Agent_UI_MIX?style=flat-square&labelColor=171717&color=353233"></a>
</p>

<p align="center">
  <a href="https://agentuimix.dev"><b>Live Gallery (5,202)</b></a>
  &nbsp;·&nbsp;
  <a href="https://agentuimix.dev/themes"><b>4 Specialty Theme Packs</b></a>
  &nbsp;·&nbsp;
  <a href="https://agentuimix.dev/library/free"><b>Try 79 Free UIs</b></a>
  &nbsp;·&nbsp;
  <a href="#connect-your-coding-agent-in-10-seconds"><b>1-Line MCP Setup</b></a>
  &nbsp;·&nbsp;
  <a href="#one-library-10-native-languages--frameworks"><b>10 Native Stacks</b></a>
  &nbsp;·&nbsp;
  <a href="https://agentuimix.dev/pricing"><b>Lifetime Pricing</b></a>
</p>

---

### Stop letting AI invent broken UI from scratch.

When you ask an LLM to build an interface from zero, you get the same flat boilerplate every time: bouncy CSS transitions, clipped SVG labels, overshooting chart splines, and fragile React-only markup.

**Agent UI Mix** plugs a single hosted **Remote MCP** (`https://mcp.agentuimix.dev/mcp`) directly into **Claude Code, Cursor, OpenAI Codex, Windsurf, VS Code Copilot, and Antigravity** — giving your coding agent instant access to **120Hz spring-tuned, production-hardened interfaces** across **10 native languages & frameworks**:

- **Start 100% Free (MIT License, zero key required):** This repository includes **79 complete open-source components** in **every single one of our 10 frameworks** (**790 native component files** + **24 design-token & motion foundation files (7 React + 17 cross-framework)** + an offline `stdio` MCP server).
- **Scale to the Full Living Vault on [agentuimix.dev](https://agentuimix.dev):** Preview all **5,202 living components** interactively in your browser at 120Hz — spanning **Core Pro (`2802 +@` SaaS & AI Agent UIs across 10 standard categories — Pro `$79`, Theme Packs excluded)** and **4 Ultra Specialty Theme Packs (`1,800` viral motion UIs: Spatial Glass & Vision OS, Neo-Brutalist & Print Editorial, Retro CRT & Terminal 1984, and Cyberpunk & FUI — exclusive to Ultra `$149` & Team `$249`, NOT included in Pro)** — unlocked with a one-time lifetime license (no subscriptions).

---

## Connect Your Coding Agent in 10 Seconds

Zero local package install. Zero API key required for all **79 Free MIT components** and **10-framework native foundations**.

### Claude Code (1-Line CLI)

```bash
claude mcp add --transport http agent-ui-mix https://mcp.agentuimix.dev/mcp
```

### Cursor · Antigravity · Gemini CLI · Cline (`mcp.json`)

```json
{
  "mcpServers": {
    "agent-ui-mix": {
      "url": "https://mcp.agentuimix.dev/mcp"
    }
  }
}
```

<details>
<summary><b>OpenAI Codex CLI · VS Code Copilot · Windsurf · Claude Desktop · Web Connectors</b></summary>

<br>

**OpenAI Codex CLI (`~/.codex/config.toml`):**
```toml
[mcp_servers.agent-ui-mix]
url = "https://mcp.agentuimix.dev/mcp"
```

**VS Code / GitHub Copilot (`.vscode/mcp.json`):**
```json
{
  "servers": {
    "agent-ui-mix": {
      "type": "http",
      "url": "https://mcp.agentuimix.dev/mcp"
    }
  }
}
```

**Windsurf (`mcp_config.json`):**
```json
{
  "mcpServers": {
    "agent-ui-mix": {
      "serverUrl": "https://mcp.agentuimix.dev/mcp"
    }
  }
}
```

**Claude Desktop / Stdio-Only Clients (via `mcp-remote`):**
```json
{
  "mcpServers": {
    "agent-ui-mix": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://mcp.agentuimix.dev/mcp"]
    }
  }
}
```

**Unlocking Pro (`2802 +@` Core Only · No Theme Packs), Ultra (`All 5,202 + 4 Theme Packs`), or Team (`5 Seats + All Themes`):**
Add `"headers": { "Authorization": "Bearer agui_ultra_your_license_key" }` for Ultra/Team All-Access, or `"Bearer agui_pro_your_license_key"` for Core-only Pro (or `?key=agui_...` for URL-only web connectors like ChatGPT, Claude Web, Lovable, and n8n).

</details>

### Prompts to Try Immediately After Connecting

> - *"Use `agent-ui-mix` to build a multi-agent execution cockpit with an editable `AgentPlan`, `TokenCostMeter`, and `ToolApprovalGate` in React 19 TypeScript."*
> - *"Fetch the Flutter Dart 3 foundations from `agent-ui-mix` and port `agent-handoff` + `reasoning-accordion` into my mobile app."*
> - *"Search `agent-ui-mix` for Vue 3 observability charts with monotone splines and crosshair scrubbing, then wire them to our telemetry endpoint."*

---

## See the Difference: Raw AI UI vs. Agent UI Mix

<p align="center">
  <a href="https://agentuimix.dev/#home-cockpit">
    <img alt="Interactive 120Hz Before & After Cockpit Studio — Compare Raw AI Boilerplate against Agent UI Mix" src="./.github/assets/cockpit-studio.webp" width="100%">
  </a>
</p>

| Dimension | Raw LLM-Generated UI | Agent UI Mix (`agentuimix.dev`) |
| --- | --- | --- |
| **Motion Physics** | Generic `ease-in-out` CSS transitions, layout thrash, clipped shadows on collapse | **120Hz critically damped zero-overshoot springs**, Ola C1 Hermite scrubbers & shadow-safe `0fr → 1fr` `FoldPanel` |
| **Charts & SVG Geometry** | Cubic curves that overshoot data bounds, colliding labels, broken `viewBox` math | **Fritsch-Carlson monotone splines**, Apple-HIG concentric bezels (`R_outer = R_inner + pad`) & AST-verified SVG bounds |
| **AI Agent Primitives** | Repurposed generic SaaS cards pretending to be agent workflows | **Purpose-built living states**: DAG swarm trees, baton-pass handoffs, hunk patch review, KV cache breakpoints, spend circuit-breakers & MCP health |
| **Multi-Stack Fidelity** | React-only snippets or lossy LLM regex guesses | **Deterministic 1:1 native code across 10 stacks** (React TS, React JS, Vue 3, Svelte 5, HTML, Angular 19, SolidJS, React Native, Flutter, SwiftUI) |
| **Battery & Accessibility** | Runaway `setInterval` loops burning CPU off-screen | **Viewport-aware `IntersectionObserver` autoplay**, instant pointer/keyboard takeover & full `prefers-reduced-motion` support |

---

## Live 60fps Motion Showcase

Recorded live from [agentuimix.dev](https://agentuimix.dev) — every preview below is a real component running in the browser. Items badged **`FREE MIT`** ship in full inside this repository; items badged **`PRO`** are live-previewable on the site and unlocked via [Agent UI Mix Pro / Ultra](https://agentuimix.dev/pricing).

<table>
<tr>
<td width="50%" valign="top">
<a href="https://agentuimix.dev/components/agent-plan"><img alt="Agent Plan: Editable multi-step execution plan with live wall-clock timers, animated progress and step recovery" src="./.github/assets/showcase/agent-plan.webp" width="100%"></a>
<br><a href="https://agentuimix.dev/components/agent-plan"><b>Agent Plan</b></a> &nbsp;<code>FREE MIT</code><br>
<sub>Editable multi-step execution plan with wall-clock timers &amp; timeout recovery</sub>
</td>
<td width="50%" valign="top">
<a href="https://agentuimix.dev"><img alt="Multi-Agent Studio Workbench: Live Bézier swarm topology with glowing data packets, scrubbable monotone spline telemetry, autonomy physics dial and ink-bleed guard" src="./.github/assets/showcase/hero-workbench.webp" width="100%"></a>
<br><a href="https://agentuimix.dev"><b>Multi-Agent Studio Workbench</b></a> &nbsp;<a href="https://agentuimix.dev/pricing"><code>PRO</code></a><br>
<sub>Live Bézier swarm topology, scrubbable monotone spline &amp; tactile policy guards</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://agentuimix.dev/components/agent-handoff"><img alt="Agent Handoff: Specialist baton pass transferring shared-layoutId context packets smoothly across Triage, Researcher, Coder and Reviewer agents" src="./.github/assets/showcase/agent-handoff.webp" width="100%"></a>
<br><a href="https://agentuimix.dev/components/agent-handoff"><b>Agent Handoff</b></a> &nbsp;<code>FREE MIT</code><br>
<sub>Specialist baton pass with shared-layoutId context packet flight</sub>
</td>
<td width="50%" valign="top">
<a href="https://agentuimix.dev/components/aperture-blur-card"><img alt="Aperture Blur Card: Pointer-reactive circular iris lens revealing sharp schematic cards through soft peripheral blur" src="./.github/assets/showcase/aperture-blur-card.webp" width="100%"></a>
<br><a href="https://agentuimix.dev/components/aperture-blur-card"><b>Aperture Blur Card</b></a> &nbsp;<a href="https://agentuimix.dev/pricing"><code>PRO</code></a><br>
<sub>Pointer-reactive circular iris focus lens with soft peripheral blur</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://agentuimix.dev/components/token-cost-meter"><img alt="Token & Cost Meter: Proportional context-window visualizer with rolling NumberFlow metrics and one-click turn compaction" src="./.github/assets/showcase/token-cost-meter.webp" width="100%"></a>
<br><a href="https://agentuimix.dev/components/token-cost-meter"><b>Token &amp; Cost Meter</b></a> &nbsp;<code>FREE MIT</code><br>
<sub>Proportional context-window visualizer with NumberFlow odometers &amp; compaction</sub>
</td>
<td width="50%" valign="top">
<a href="https://agentuimix.dev/components/ink-bleed-switch"><img alt="Ink Bleed Switch: Circular clip-path ink spill and tactile thumb squash-stretch rebound across execution policy toggles" src="./.github/assets/showcase/ink-bleed-switch.webp" width="100%"></a>
<br><a href="https://agentuimix.dev/components/ink-bleed-switch"><b>Ink Bleed Switch</b></a> &nbsp;<a href="https://agentuimix.dev/pricing"><code>PRO</code></a><br>
<sub>Circular clip-path ink spill &amp; spring thumb squash-stretch rebound</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://agentuimix.dev/components/reasoning-accordion"><img alt="Reasoning Accordion: Zero-measure FoldPanel expanding and collapsing structured agent thinking steps with an eight-ray optical spinner" src="./.github/assets/showcase/reasoning-accordion.webp" width="100%"></a>
<br><a href="https://agentuimix.dev/components/reasoning-accordion"><b>Reasoning Accordion</b></a> &nbsp;<code>FREE MIT</code><br>
<sub>Zero-clipping FoldPanel streaming thoughts &amp; auto-collapsing on answer</sub>
</td>
<td width="50%" valign="top">
<a href="https://agentuimix.dev/components/token-forecast-chart"><img alt="Agent Token Forecast: Smooth monotone forecast curve with diagonal hatch confidence fan, 6m/12m switcher and 90ms pointer crosshair scrub" src="./.github/assets/showcase/token-forecast-chart.webp" width="100%"></a>
<br><a href="https://agentuimix.dev/components/token-forecast-chart"><b>Agent Token Forecast</b></a> &nbsp;<a href="https://agentuimix.dev/pricing"><code>PRO</code></a><br>
<sub>Monotone forecast spline with diagonal hatch confidence fan &amp; 90ms scrub</sub>
</td>
</tr>
</table>

---

## 4 Specialty Theme Worlds (`1,800` Viral Motion UIs)

Beyond our 10 standard SaaS & AI Agent categories, [Agent UI Mix Ultra (`$149`) & Team (`$249`)](https://agentuimix.dev/themes) unlock **4 dedicated, non-standard design worlds** (**450 living components each · 1,800 UIs total · compiled natively to all 10 frameworks**) engineered for viral launches, flagship hero stages, creative tools, and unmistakable brand identity *(exclusive to Ultra & Team — not included in Pro `$79`)*.

<p align="center">
  <a href="https://agentuimix.dev/themes">
    <img alt="Specialty Theme Packs Hub — 4 Ultra Design Worlds (1,800 Live UIs)" src="./.github/assets/themes/themes-hub.webp" width="100%">
  </a>
</p>

<table>
<tr>
<td width="50%" valign="top">
<a href="https://agentuimix.dev/themes/spatial-glass"><img alt="Spatial Glass & Vision OS Theme Pack — 450 Liquid Glass UIs" src="./.github/assets/themes/spatial-glass.webp" width="100%"></a>
<br><a href="https://agentuimix.dev/themes/spatial-glass"><b>Spatial Glass &amp; Vision OS</b></a> &nbsp;<code>450 LIVE UIs</code><br>
<sub>WWDC adaptive AAA smoked-glass legibility studios, macOS Tahoe liquid menus, Icon Composer 4-layer stacks, gaze-reactive VisionOS ornaments &amp; volumetric AI stages.</sub>
</td>
<td width="50%" valign="top">
<a href="https://agentuimix.dev/themes/brutalist-zine"><img alt="Neo-Brutalist & Print Editorial Theme Pack — 450 Indie, Swiss & Risograph UIs" src="./.github/assets/themes/brutalist-zine.webp" width="100%"></a>
<br><a href="https://agentuimix.dev/themes/brutalist-zine"><b>Neo-Brutalist &amp; Print Editorial</b></a> &nbsp;<code>450 LIVE UIs</code><br>
<sub>Gumroad &amp; Product Hunt #1 indie launch storefronts, Swiss 12-column Kunsthalle posters, twin-drum Risograph CMYK labs, Vignelli subway swarm maps, rubber stamps &amp; peeling vinyl stickers.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://agentuimix.dev/themes/retro-crt"><img alt="Retro CRT & Terminal 1984 Theme Pack — 450 Hardware, Dither & Phosphor UIs" src="./.github/assets/themes/retro-crt.webp" width="100%"></a>
<br><a href="https://agentuimix.dev/themes/retro-crt"><b>Retro CRT &amp; Terminal 1984</b></a> &nbsp;<code>450 LIVE UIs</code><br>
<sub>Teenage-Engineering OP-XY anodized hardware sequencers, 1-Bit Bayer &amp; Atkinson dither shaders, Ghostty phosphor-bloom AI terminals, Lumon MDR, WOPR DEFCON &amp; Solari split-flap boards.</sub>
</td>
<td width="50%" valign="top">
<a href="https://agentuimix.dev/themes/cyberpunk"><img alt="Cyberpunk & FUI Theme Pack — 450 Futuristic Sci-Fi HUDs" src="./.github/assets/themes/cyberpunk.webp" width="100%"></a>
<br><a href="https://agentuimix.dev/themes/cyberpunk"><b>Cyberpunk &amp; FUI</b></a> &nbsp;<code>450 LIVE UIs</code><br>
<sub>Kiroshi magnetic reticle OS, live neural AI artifact split-forges, plasma voice orbs, NERV MAGI tri-core consensus, hex breach protocol matrices &amp; tactical polar drone radars.</sub>
</td>
</tr>
</table>

---

## One Library, 10 Native Languages & Frameworks

Every component — both the **79 Free MIT components in this repo** and all **5,202 components via Remote MCP** — ships as **direct, idiomatic native source code** (`mode: "native"`), never an iframe or generic wrapper.

<p align="center">
  <a href="https://agentuimix.dev/#home-mcp">
    <img alt="Universal Remote MCP Studio — 10 Native Frameworks" src="./.github/assets/mcp-10-stacks.webp" width="100%">
  </a>
</p>

| Framework / Language | Ext | Native Architecture & Primitives | Free MIT (In This Repo) | Full MCP Catalog |
| --- | --- | --- | --- | --- |
| **React 19 (TypeScript)** | `.tsx` | Motion 15 springs, Radix primitives, Tailwind v4 tokens | **79** ([`components/`](./components)) | **5,202** native |
| **React 19 (JavaScript)** | `.jsx` | Lossless AST-compiled ESM JSX + shared foundations | **79** ([`components/`](./components)) | **5,202** native |
| **Vue 3** | `.vue` | `<script setup lang="ts">` Composition API + spring composables | **79** ([`frameworks/vue/`](./frameworks/vue)) | **5,202** native |
| **Svelte 5** | `.svelte` | Svelte 5 Runes (`$state`, `$derived`, `$effect`) + motion stores | **79** ([`frameworks/svelte/`](./frameworks/svelte)) | **5,202** native |
| **HTML / Vanilla JS** | `.html` | Zero-dependency Custom Elements / Web Components + CSS tokens | **79** ([`frameworks/html/`](./frameworks/html)) | **5,202** native |
| **Angular 19** | `.component.ts` | Standalone Components + Angular Signals (`signal`, `computed`) | **79** ([`frameworks/angular/`](./frameworks/angular)) | **5,202** native |
| **SolidJS** | `.tsx` | Fine-grained `createSignal` / `createMemo` reactivity | **79** ([`frameworks/solid/`](./frameworks/solid)) | **5,202** native |
| **React Native** | `.tsx` | Expo / RN `Pressable`, `Animated` springs & `StyleSheet` tokens | **79** ([`frameworks/react-native/`](./frameworks/react-native)) | **5,202** native |
| **Flutter (Dart 3)** | `.dart` | Stateful `Ticker` springs, `CustomPainter`, `BackdropFilter` & tokens | **79** ([`frameworks/flutter/`](./frameworks/flutter)) | **5,202** native |
| **SwiftUI (iOS 17 / macOS)** | `.swift` | Native `@State` / `.spring(response:dampingFraction:)` & `Canvas` | **79** ([`frameworks/swiftui/`](./frameworks/swiftui)) | **5,202** native |

---

## Install via `shadcn` CLI, Copy-Paste, or Offline MCP

### 1. `shadcn` CLI (React 19 TypeScript / Next.js / Vite)

Install the shared Quiet Studio design tokens & motion primitives once, then add any of the 79 free components directly by URL:

```bash
npx shadcn@latest add https://agentuimix.dev/r/tokens.json https://agentuimix.dev/r/primitives.json
npx shadcn@latest add https://agentuimix.dev/r/agent-plan.json
```

Or register the `@agentuimix` namespace in your `components.json` for short names:

```json
{
  "registries": {
    "@agentuimix": "https://agentuimix.dev/r/{name}.json"
  }
}
```

```bash
npx shadcn@latest add @agentuimix/agent-plan @agentuimix/token-cost-meter @agentuimix/reasoning-accordion
```

### 2. Drop Straight Into Your App

```tsx
import { AgentPlan } from "./components/agent-ui/AgentPlan";

export function MissionControlPanel() {
  return (
    <AgentPlan
      title="Verify zero-downtime billing migration"
      steps={steps}
      phase={phase}
      onRun={startRun}
      onRetryStep={retryStep}
    />
  );
}
```

### 3. Offline Local `stdio` MCP & Agent Skill

- **Offline Local MCP (`stdio`):** Clone this repository and point any MCP client to `node ./mcp/server.mjs` (`npm run mcp`) for air-gapped access to all 79 Free MIT components across all 10 stacks.
- **Agent Skill (`SKILL.md`):** Copy [`skills/agent-ui-mix/`](./skills/agent-ui-mix) into `.claude/skills/` or `.agents/skills/` so your coding agent automatically selects the right foundation tokens and UI archetypes.

---

## Built on 6 World-Class Design & Motion Systems

Every component in Agent UI Mix is audited against six industry layout and ergonomics standards:

1. **Apple Human Interface Guidelines:** Concentric bezel geometry (`R_outer = R_inner + padding`), adaptive smoked-glass contrast (`>= 4.5:1` AA / `7:1` AAA), and tactile pointer feedback.
2. **Google Material Design 3:** Responsive container adaptation verified down to `390×844` mobile viewports with zero horizontal overflow.
3. **Microsoft Fluent 2 & Atlassian Design:** Strict `4px` / `8px` spatial grid rhythm and unambiguous semantic hierarchy.
4. **IBM Carbon & Ant Design:** Crisp `2px–64px` spacing tokens, 24-column modular alignment, and `font-variant-numeric: tabular-nums` on every live counter so numbers never jitter at 60/120fps.

---

## All 79 Free MIT Components Included in This Repository

Every component below is included in full (`.tsx`, `.jsx`, and all 8 non-React ports under [`frameworks/`](./frameworks)) under the [MIT License](./LICENSE).

### Orchestration (8)

| Component | Description | Source | `shadcn` CLI |
| --- | --- | --- | --- |
| [Agent Handoff](https://agentuimix.dev/components/agent-handoff) | Smooth specialist baton pass with shared-layoutId context packet transfer. | [`.tsx`](./components/orchestration/AgentHandoff.tsx) · [`.jsx`](./components/orchestration/AgentHandoff.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/agent-handoff.json` |
| [Agent Branches](https://agentuimix.dev/components/agent-branches) | Fork an agent run into parallel strategies, compare tradeoffs, and merge the winner. | [`.tsx`](./components/orchestration/AgentBranches.tsx) · [`.jsx`](./components/orchestration/AgentBranches.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/agent-branches.json` |
| [Agent Consensus](https://agentuimix.dev/components/agent-consensus) | Multi-model deliberation with staggered verdict reveals and quorum synthesis. | [`.tsx`](./components/orchestration/AgentConsensus.tsx) · [`.jsx`](./components/orchestration/AgentConsensus.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/agent-consensus.json` |
| [Agent Swarm Grid](https://agentuimix.dev/components/agent-swarm-grid) | 12 micro-worker swarm tiles with live load waves, pool scaling, and inline telemetry bar. | [`.tsx`](./components/orchestration/AgentSwarmGrid.tsx) · [`.jsx`](./components/orchestration/AgentSwarmGrid.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/agent-swarm-grid.json` |
| [Agent Router Flow](https://agentuimix.dev/components/agent-router-flow) | Intent classifier and routing gate with animated confidence bars across 4 specialist routes. | [`.tsx`](./components/orchestration/AgentRouterFlow.tsx) · [`.jsx`](./components/orchestration/AgentRouterFlow.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/agent-router-flow.json` |
| [Agent Subtask Queue](https://agentuimix.dev/components/agent-subtask-queue) | Recursive dynamic subtask list with nested spawning, live rollup counts, and toggle replay. | [`.tsx`](./components/orchestration/AgentSubtaskQueue.tsx) · [`.jsx`](./components/orchestration/AgentSubtaskQueue.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/agent-subtask-queue.json` |
| [Agent Retry Backoff](https://agentuimix.dev/components/agent-retry-backoff) | Exponential retry and model fallback waterfall with live backoff countdown and 429 replay. | [`.tsx`](./components/orchestration/AgentRetryBackoff.tsx) · [`.jsx`](./components/orchestration/AgentRetryBackoff.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/agent-retry-backoff.json` |
| [Agent Pipeline Stage](https://agentuimix.dev/components/agent-pipeline-stage) | 5-stage horizontal CI/agent pipeline with sliding active indicator and artifact badges. | [`.tsx`](./components/orchestration/AgentPipelineStage.tsx) · [`.jsx`](./components/orchestration/AgentPipelineStage.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/agent-pipeline-stage.json` |

### Observability (8)

| Component | Description | Source | `shadcn` CLI |
| --- | --- | --- | --- |
| [Agent Lanes](https://agentuimix.dev/components/agent-lanes) | Continuous swimlane timeline with hover crosshair scrubbing and inline approval. | [`.tsx`](./components/observability/AgentLanes.tsx) · [`.jsx`](./components/observability/AgentLanes.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/agent-lanes.json` |
| [Agent Flame Graph](https://agentuimix.dev/components/agent-flame-graph) | Interactive nested span waterfall — click any span to zoom smoothly into its latency slice. | [`.tsx`](./components/observability/AgentFlameGraph.tsx) · [`.jsx`](./components/observability/AgentFlameGraph.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/agent-flame-graph.json` |
| [Agent Activity Log](https://agentuimix.dev/components/agent-activity-log) | Structured event stream that pauses automatically on hover and buffers new events. | [`.tsx`](./components/observability/AgentActivityLog.tsx) · [`.jsx`](./components/observability/AgentActivityLog.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/agent-activity-log.json` |
| [Token & Cost Meter](https://agentuimix.dev/components/token-cost-meter) | Proportional context-window visualizer with rolling NumberFlow metrics and compaction flow. | [`.tsx`](./components/observability/TokenCostMeter.tsx) · [`.jsx`](./components/observability/TokenCostMeter.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/token-cost-meter.json` |
| [Live Metric Spark Cards](https://agentuimix.dev/components/live-metric-spark-cards) | 4 synchronized telemetry sparklines sharing one live crosshair scrubber across all cards. | [`.tsx`](./components/observability/LiveMetricSparkCards.tsx) · [`.jsx`](./components/observability/LiveMetricSparkCards.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/live-metric-spark-cards.json` |
| [Latency Histogram](https://agentuimix.dev/components/latency-histogram) | Interactive P50/P95/P99 latency distribution with scoped metric tabs and exact bucket inspection. | [`.tsx`](./components/observability/LatencyHistogram.tsx) · [`.jsx`](./components/observability/LatencyHistogram.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/latency-histogram.json` |
| [Error Rate Heatmap](https://agentuimix.dev/components/error-rate-heatmap) | 7-day by 12-slot hourly reliability matrix with calm luminance cells, window toggle, and hover readout. | [`.tsx`](./components/observability/ErrorRateHeatmap.tsx) · [`.jsx`](./components/observability/ErrorRateHeatmap.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/error-rate-heatmap.json` |
| [Agent Throughput Gauge](https://agentuimix.dev/components/agent-throughput-gauge) | Semi-circular SVG arc gauge tracking live tok/s and concurrent streams with Steady/Burst mode. | [`.tsx`](./components/observability/AgentThroughputGauge.tsx) · [`.jsx`](./components/observability/AgentThroughputGauge.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/agent-throughput-gauge.json` |

### Control & Safety (8)

| Component | Description | Source | `shadcn` CLI |
| --- | --- | --- | --- |
| [Agent Plan](https://agentuimix.dev/components/agent-plan) | Editable step plan with wall-clock execution timers and step-4 timeout recovery. | [`.tsx`](./components/control/AgentPlan.tsx) · [`.jsx`](./components/control/AgentPlan.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/agent-plan.json` |
| [Agent Steering](https://agentuimix.dev/components/agent-steering) | Queue next-step notes or interrupt live steps with layoutId flight from queue into step. | [`.tsx`](./components/control/AgentSteering.tsx) · [`.jsx`](./components/control/AgentSteering.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/agent-steering.json` |
| [Agent Checkpoints](https://agentuimix.dev/components/agent-checkpoints) | Time-travel workspace snapshots with file diff previews and reversible one-click restore. | [`.tsx`](./components/control/AgentCheckpoints.tsx) · [`.jsx`](./components/control/AgentCheckpoints.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/agent-checkpoints.json` |
| [Tool Approval Gate](https://agentuimix.dev/components/tool-approval-gate) | Human-in-the-loop permission card with inline parameter editing and immutable execution receipt. | [`.tsx`](./components/control/ToolApprovalGate.tsx) · [`.jsx`](./components/control/ToolApprovalGate.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/tool-approval-gate.json` |
| [Agent Budget Guard](https://agentuimix.dev/components/agent-budget-guard) | Real-time spend cap, soft warning threshold, burn projection, and circuit-breaker switch. | [`.tsx`](./components/control/AgentBudgetGuard.tsx) · [`.jsx`](./components/control/AgentBudgetGuard.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/agent-budget-guard.json` |
| [Guardrail Policy Panel](https://agentuimix.dev/components/guardrail-policy-panel) | Interactive safety policy toggles with a live prompt evaluator showing instant Allowed or Blocked diagnostics. | [`.tsx`](./components/control/GuardrailPolicyPanel.tsx) · [`.jsx`](./components/control/GuardrailPolicyPanel.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/guardrail-policy-panel.json` |
| [Kill Switch Banner](https://agentuimix.dev/components/kill-switch-banner) | Safeguarded press-and-hold emergency fleet halt bar with smooth pointer progress fill and clean resume transition. | [`.tsx`](./components/control/KillSwitchBanner.tsx) · [`.jsx`](./components/control/KillSwitchBanner.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/kill-switch-banner.json` |
| [Scope Permission Matrix](https://agentuimix.dev/components/scope-permission-matrix) | Interactive resource-by-capability permission grid that smoothly recalculates aggregate risk posture in real time. | [`.tsx`](./components/control/ScopePermissionMatrix.tsx) · [`.jsx`](./components/control/ScopePermissionMatrix.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/scope-permission-matrix.json` |

### Memory & Runtime (8)

| Component | Description | Source | `shadcn` CLI |
| --- | --- | --- | --- |
| [Agent Memory Bank](https://agentuimix.dev/components/agent-memory-bank) | Filterable episodic/semantic memory inspector with pin toggles, forget slide-out, and undo. | [`.tsx`](./components/runtime/AgentMemoryBank.tsx) · [`.jsx`](./components/runtime/AgentMemoryBank.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/agent-memory-bank.json` |
| [Agent Sandbox](https://agentuimix.dev/components/agent-sandbox) | Isolated container monitor with CPU/RAM meters, egress policy popover, and live stdout. | [`.tsx`](./components/runtime/AgentSandbox.tsx) · [`.jsx`](./components/runtime/AgentSandbox.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/agent-sandbox.json` |
| [Agent Scheduler](https://agentuimix.dev/components/agent-scheduler) | Recurring autonomous job triggers with SpringSwitch toggles and live Run Now flow. | [`.tsx`](./components/runtime/AgentScheduler.tsx) · [`.jsx`](./components/runtime/AgentScheduler.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/agent-scheduler.json` |
| [Agent Eval Matrix](https://agentuimix.dev/components/agent-eval-matrix) | Sortable multi-model benchmark matrix with smooth layout reordering and expandable notes. | [`.tsx`](./components/runtime/AgentEvalMatrix.tsx) · [`.jsx`](./components/runtime/AgentEvalMatrix.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/agent-eval-matrix.json` |
| [Agent Tool Inspector](https://agentuimix.dev/components/agent-tool-inspector) | Interactive MCP/tool call debugger with Args/Response/Schema tabs and live call replay. | [`.tsx`](./components/runtime/AgentToolInspector.tsx) · [`.jsx`](./components/runtime/AgentToolInspector.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/agent-tool-inspector.json` |
| [MCP Server Status](https://agentuimix.dev/components/mcp-server-status) | Connected MCP servers monitor with live latency, exposed tool schemas, SpringSwitch toggles, and reconnect flow. | [`.tsx`](./components/runtime/McpServerStatus.tsx) · [`.jsx`](./components/runtime/McpServerStatus.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/mcp-server-status.json` |
| [Context Cache Inspector](https://agentuimix.dev/components/context-cache-inspector) | Prompt prefix KV cache visualizer with clickable breakpoints, hit-rate bar, rolling cost savings, and warm/invalidate controls. | [`.tsx`](./components/runtime/ContextCacheInspector.tsx) · [`.jsx`](./components/runtime/ContextCacheInspector.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/context-cache-inspector.json` |
| [Model Fallback Chain](https://agentuimix.dev/components/model-fallback-chain) | Priority model failover ladder with distortion-free up/down reordering and live primary outage rerouting. | [`.tsx`](./components/runtime/ModelFallbackChain.tsx) · [`.jsx`](./components/runtime/ModelFallbackChain.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/model-fallback-chain.json` |

### Collaboration (8)

| Component | Description | Source | `shadcn` CLI |
| --- | --- | --- | --- |
| [Delegate Board](https://agentuimix.dev/components/delegate-board) | Bidirectional @dnd-kit task routing with inline ghost landing slots and Auto dispatch. | [`.tsx`](./components/collaboration/DelegateBoard.tsx) · [`.jsx`](./components/collaboration/DelegateBoard.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/delegate-board.json` |
| [Agent Cursors](https://agentuimix.dev/components/agent-cursors) | GPU-interpolated spring cursors showing 3 autonomous agents editing a live canvas together. | [`.tsx`](./components/collaboration/AgentCursors.tsx) · [`.jsx`](./components/collaboration/AgentCursors.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/agent-cursors.json` |
| [Agent Fleet](https://agentuimix.dev/components/agent-fleet) | Parallel workflow fleet monitor with activity sparklines, status filters, and quick pause. | [`.tsx`](./components/collaboration/AgentFleet.tsx) · [`.jsx`](./components/collaboration/AgentFleet.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/agent-fleet.json` |
| [Agent Findings](https://agentuimix.dev/components/agent-findings) | Structured code/security triage feed with evidence snippets, PR creation, and inline undo. | [`.tsx`](./components/collaboration/AgentFindings.tsx) · [`.jsx`](./components/collaboration/AgentFindings.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/agent-findings.json` |
| [Agent Escalation](https://agentuimix.dev/components/agent-escalation) | Priority human handoff brief with ticking SLA, quick-reply choices, and smooth handback. | [`.tsx`](./components/collaboration/AgentEscalation.tsx) · [`.jsx`](./components/collaboration/AgentEscalation.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/agent-escalation.json` |
| [Agent Presence Avatars](https://agentuimix.dev/components/agent-presence-avatars) | Overlapping human and agent presence stack with Radix inspection popovers and live cursor-follow toggle. | [`.tsx`](./components/collaboration/AgentPresenceAvatars.tsx) · [`.jsx`](./components/collaboration/AgentPresenceAvatars.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/agent-presence-avatars.json` |
| [Comment Thread Inline](https://agentuimix.dev/components/comment-thread-inline) | Inline PR review thread anchored to an agent diff with live agent replies and smooth resolve/reopen collapse. | [`.tsx`](./components/collaboration/CommentThreadInline.tsx) · [`.jsx`](./components/collaboration/CommentThreadInline.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/comment-thread-inline.json` |
| [Handoff Inbox Queue](https://agentuimix.dev/components/handoff-inbox-queue) | Human triage inbox of waiting agent handoffs with urgency pills, one-click Approve/Snooze, and inline Undo. | [`.tsx`](./components/collaboration/HandoffInboxQueue.tsx) · [`.jsx`](./components/collaboration/HandoffInboxQueue.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/handoff-inbox-queue.json` |

### Prompts & Diffs (8)

| Component | Description | Source | `shadcn` CLI |
| --- | --- | --- | --- |
| [Prompt Composer](https://agentuimix.dev/components/prompt-composer) | Agent-native composer with @mention popover, context file chips, and model cycling. | [`.tsx`](./components/prompts/PromptComposer.tsx) · [`.jsx`](./components/prompts/PromptComposer.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/prompt-composer.json` |
| [Reasoning Accordion](https://agentuimix.dev/components/reasoning-accordion) | Streams thoughts live, then auto-collapses smoothly the instant final answer tokens arrive. | [`.tsx`](./components/prompts/ReasoningAccordion.tsx) · [`.jsx`](./components/prompts/ReasoningAccordion.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/reasoning-accordion.json` |
| [Live Diff Review](https://agentuimix.dev/components/live-diff-review) | Hunk-level AI patch reviewer with rationale sidecars and individual accept/reject controls. | [`.tsx`](./components/prompts/LiveDiffReview.tsx) · [`.jsx`](./components/prompts/LiveDiffReview.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/live-diff-review.json` |
| [Agent Prompt Diff](https://agentuimix.dev/components/agent-prompt-diff) | System prompt v12 vs v13 line diff paired with a live traffic rollout split selector. | [`.tsx`](./components/prompts/AgentPromptDiff.tsx) · [`.jsx`](./components/prompts/AgentPromptDiff.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/agent-prompt-diff.json` |
| [Agent Citation Card](https://agentuimix.dev/components/agent-citation-card) | Grounded answer with hoverable/clickable [1][2][3] inline pills revealing source passages. | [`.tsx`](./components/prompts/AgentCitationCard.tsx) · [`.jsx`](./components/prompts/AgentCitationCard.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/agent-citation-card.json` |
| [Structured Output Viewer](https://agentuimix.dev/components/structured-output-viewer) | Toggle smoothly between formatted schema fields and syntax-tinted JSON with validation status and one-click copy. | [`.tsx`](./components/prompts/StructuredOutputViewer.tsx) · [`.jsx`](./components/prompts/StructuredOutputViewer.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/structured-output-viewer.json` |
| [Prompt Template Builder](https://agentuimix.dev/components/prompt-template-gallery) | Interactive variable-chip prompt composer where clicking inline chips cycles realistic values and live-compiles the prompt. | [`.tsx`](./components/prompts/PromptTemplateGallery.tsx) · [`.jsx`](./components/prompts/PromptTemplateGallery.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/prompt-template-gallery.json` |
| [Token Probability Bar](https://agentuimix.dev/components/token-probability-bar) | Click any confidence-tinted token in a generated sentence to inspect its top-4 candidate probabilities and test overrides. | [`.tsx`](./components/prompts/TokenProbabilityBar.tsx) · [`.jsx`](./components/prompts/TokenProbabilityBar.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/token-probability-bar.json` |

### Spatial & Tactile (8)

| Component | Description | Source | `shadcn` CLI |
| --- | --- | --- | --- |
| [Dynamic Status Island](https://agentuimix.dev/components/dynamic-status-island) | Apple Dynamic Island-inspired morphing pill expanding cleanly across live agent states. | [`.tsx`](./components/spatial/DynamicStatusIsland.tsx) · [`.jsx`](./components/spatial/DynamicStatusIsland.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/dynamic-status-island.json` |
| [Fluid Morph Modal](https://agentuimix.dev/components/fluid-morph-modal) | Shared-layoutId card-to-detail spatial morphing with distortion-free text transitions. | [`.tsx`](./components/spatial/FluidMorphModal.tsx) · [`.jsx`](./components/spatial/FluidMorphModal.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/fluid-morph-modal.json` |
| [Magnetic Dock](https://agentuimix.dev/components/magnetic-dock) | Pointer-proximity spring magnification dock bar with Radix tooltips and active indicator. | [`.tsx`](./components/spatial/MagneticDock.tsx) · [`.jsx`](./components/spatial/MagneticDock.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/magnetic-dock.json` |
| [Segmented Flow Stepper](https://agentuimix.dev/components/segmented-flow-stepper) | 4-step deployment flow with directional horizontal slide transitions and live guardrails. | [`.tsx`](./components/spatial/SegmentedFlowStepper.tsx) · [`.jsx`](./components/spatial/SegmentedFlowStepper.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/segmented-flow-stepper.json` |
| [Notification Stack](https://agentuimix.dev/components/notification-stack) | Layered depth notification deck that fans out smoothly on hover/click with spring spacing. | [`.tsx`](./components/spatial/NotificationStack.tsx) · [`.jsx`](./components/spatial/NotificationStack.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/notification-stack.json` |
| [Radial Context Menu](https://agentuimix.dev/components/radial-context-menu) | Tactile radial quick-action wheel blooming 6 circular action pills with critically-damped springs and a live chosen-action receipt. | [`.tsx`](./components/spatial/RadialContextMenu.tsx) · [`.jsx`](./components/spatial/RadialContextMenu.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/radial-context-menu.json` |
| [Stacked Card Carousel](https://agentuimix.dev/components/stacked-card-carousel) | Spring-physics layered agent digest deck where the front card glides cleanly to the back on click or Prev/Next controls. | [`.tsx`](./components/spatial/StackedCardCarousel.tsx) · [`.jsx`](./components/spatial/StackedCardCarousel.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/stacked-card-carousel.json` |
| [Elastic Accordion List](https://agentuimix.dev/components/elastic-accordion-list) | Agent runbook disclosure list with Single/Multi mode toggle, smooth zero-shadow-clipping height reveal, and crisp chevron rotation. | [`.tsx`](./components/spatial/ElasticAccordionList.tsx) · [`.jsx`](./components/spatial/ElasticAccordionList.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/elastic-accordion-list.json` |

### Workspace & Media (8)

| Component | Description | Source | `shadcn` CLI |
| --- | --- | --- | --- |
| [Inline Editable Table](https://agentuimix.dev/components/inline-editable-table) | Linear-style task table with click-to-edit titles, status cycling, and Radix priority popovers. | [`.tsx`](./components/workspace/InlineEditableTable.tsx) · [`.jsx`](./components/workspace/InlineEditableTable.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/inline-editable-table.json` |
| [Voice Waveform Bar](https://agentuimix.dev/components/voice-waveform-bar) | 60fps RAF harmonic voice-agent wave bar with Listening/Thinking/Speaking states & live captions. | [`.tsx`](./components/workspace/VoiceWaveformBar.tsx) · [`.jsx`](./components/workspace/VoiceWaveformBar.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/voice-waveform-bar.json` |
| [File Drop Upload Flow](https://agentuimix.dev/components/file-drop-upload-flow) | Multi-file ingestion dropzone with simulated chunked progress and automatic token estimation. | [`.tsx`](./components/workspace/FileDropUploadFlow.tsx) · [`.jsx`](./components/workspace/FileDropUploadFlow.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/file-drop-upload-flow.json` |
| [Canvas Node Inspector](https://agentuimix.dev/components/canvas-node-inspector) | Figma-style inspector with horizontal pointer-scrubbable numeric labels and live card preview. | [`.tsx`](./components/workspace/CanvasNodeInspector.tsx) · [`.jsx`](./components/workspace/CanvasNodeInspector.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/canvas-node-inspector.json` |
| [Ambient Command Rail](https://agentuimix.dev/components/ambient-command-rail) | Multi-select run list lifting a floating contextual bulk action pill with Kbd shortcuts and undo. | [`.tsx`](./components/workspace/AmbientCommandRail.tsx) · [`.jsx`](./components/workspace/AmbientCommandRail.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/ambient-command-rail.json` |
| [Split Pane Resizer](https://agentuimix.dev/components/split-pane-resizer) | Interactive horizontal Prompt Spec and Live Output split pane with pointer-capture hairline divider, live ratio pill, and double-click 50/50 snap. | [`.tsx`](./components/workspace/SplitPaneResizer.tsx) · [`.jsx`](./components/workspace/SplitPaneResizer.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/split-pane-resizer.json` |
| [Filter Facet Bar](https://agentuimix.dev/components/filter-facet-bar) | Linear-style composable filter bar with removable facet pills, a + Filter popover for toggling constraints, and a smoothly reflowing run list. | [`.tsx`](./components/workspace/FilterFacetBar.tsx) · [`.jsx`](./components/workspace/FilterFacetBar.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/filter-facet-bar.json` |
| [Keyboard Shortcut Sheet](https://agentuimix.dev/components/keyboard-shortcut-sheet) | Categorized shortcut reference for Navigation, Agent Control, and Review with interactive click and live keydown keycap illumination. | [`.tsx`](./components/workspace/KeyboardShortcutSheet.tsx) · [`.jsx`](./components/workspace/KeyboardShortcutSheet.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/keyboard-shortcut-sheet.json` |

### Data & Analytics (8)

| Component | Description | Source | `shadcn` CLI |
| --- | --- | --- | --- |
| [Animated Bar Chart](https://agentuimix.dev/components/animated-bar-chart) | Spring-animated vertical bar chart comparing autonomous runs vs. human approvals across 7d/14d/30d with hover readouts. | [`.tsx`](./components/data/AnimatedBarChart.tsx) · [`.jsx`](./components/data/AnimatedBarChart.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/animated-bar-chart.json` |
| [Funnel Conversion Flow](https://agentuimix.dev/components/funnel-conversion-flow) | Multi-stage task completion funnel from Triggered to Verified with proportional bars, step conversion pills, and stage insights. | [`.tsx`](./components/data/FunnelConversionFlow.tsx) · [`.jsx`](./components/data/FunnelConversionFlow.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/funnel-conversion-flow.json` |
| [Cohort Retention Grid](https://agentuimix.dev/components/cohort-retention-grid) | Color-stepped eval pass-rate matrix across prompt versions and test suites with crosshair highlighting and cell detail readout. | [`.tsx`](./components/data/CohortRetentionGrid.tsx) · [`.jsx`](./components/data/CohortRetentionGrid.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/cohort-retention-grid.json` |
| [Live Leaderboard Card](https://agentuimix.dev/components/live-leaderboard-card) | Ranked agent efficiency leaderboard with scoped metric tabs that smoothly reorder model rows via layout position transitions. | [`.tsx`](./components/data/LiveLeaderboardCard.tsx) · [`.jsx`](./components/data/LiveLeaderboardCard.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/live-leaderboard-card.json` |
| [Distribution Donut Card](https://agentuimix.dev/components/distribution-donut-card) | SVG donut chart of tool invocation share with animated strokeDashoffset segments, slice highlighting, and centered rolling readout. | [`.tsx`](./components/data/DistributionDonutCard.tsx) · [`.jsx`](./components/data/DistributionDonutCard.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/distribution-donut-card.json` |
| [Comparison Delta Cards](https://agentuimix.dev/components/comparison-delta-cards) | 2x2 period-over-period KPI grid with scoped 7d/30d switcher, rolling count/cost numbers, and semantic delta pills. | [`.tsx`](./components/data/ComparisonDeltaCards.tsx) · [`.jsx`](./components/data/ComparisonDeltaCards.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/comparison-delta-cards.json` |
| [Timeline Milestone Rail](https://agentuimix.dev/components/timeline-milestone-rail) | Horizontal 4-stage agent sprint rail with animated completion spine, clickable milestone nodes, and deliverable summary panel. | [`.tsx`](./components/data/TimelineMilestoneRail.tsx) · [`.jsx`](./components/data/TimelineMilestoneRail.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/timeline-milestone-rail.json` |
| [Clean Area Trend Card](https://agentuimix.dev/components/clean-area-trend-card) | Minimalist monotone-spline area trend with 7D/30D switch, pointer crosshair scrub, keyboard stepping, and live tabular readout. | [`.tsx`](./components/data/CleanAreaTrendCard.tsx) · [`.jsx`](./components/data/CleanAreaTrendCard.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/clean-area-trend-card.json` |

### Micro-Interactions (7)

| Component | Description | Source | `shadcn` CLI |
| --- | --- | --- | --- |
| [Hold To Confirm Button](https://agentuimix.dev/components/hold-to-confirm-button) | Pointer press-and-hold cache purge button with RAF fill progress, release-to-cancel snapback, and reset. | [`.tsx`](./components/interaction/HoldToConfirmButton.tsx) · [`.jsx`](./components/interaction/HoldToConfirmButton.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/hold-to-confirm-button.json` |
| [Copyable Code Block](https://agentuimix.dev/components/copyable-code-block) | Multi-runner CLI snippet (npm, pnpm, bun, curl) with layoutId tab pill, line gutter, and morphing copy check. | [`.tsx`](./components/interaction/CopyableCodeBlock.tsx) · [`.jsx`](./components/interaction/CopyableCodeBlock.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/copyable-code-block.json` |
| [Smart Tag Input](https://agentuimix.dev/components/smart-tag-input) | Capability chip input with autocomplete suggestion pills, backspace highlight-then-delete, and smooth wrapping. | [`.tsx`](./components/interaction/SmartTagInput.tsx) · [`.jsx`](./components/interaction/SmartTagInput.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/smart-tag-input.json` |
| [Stepped Range Slider](https://agentuimix.dev/components/stepped-range-slider) | Tactile model temperature slider with snapped detent ticks, floating readout pill, drag support, and presets. | [`.tsx`](./components/interaction/SteppedRangeSlider.tsx) · [`.jsx`](./components/interaction/SteppedRangeSlider.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/stepped-range-slider.json` |
| [OTP Verification Input](https://agentuimix.dev/components/otp-verification-input) | 6-slot agent device pairing code input with auto-advance, paste, invalid shake, and verified check morph. | [`.tsx`](./components/interaction/OtpVerificationInput.tsx) · [`.jsx`](./components/interaction/OtpVerificationInput.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/otp-verification-input.json` |
| [Undoable Action Toast Bar](https://agentuimix.dev/components/undoable-action-toast-bar) | Interactive agent run list where archiving any row reveals a contextual bottom undo bar with a smooth 5s shrinking countdown hairline and instant recovery. | [`.tsx`](./components/interaction/UndoableActionToastBar.tsx) · [`.jsx`](./components/interaction/UndoableActionToastBar.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/undoable-action-toast-bar.json` |
| [Install Command Bar](https://agentuimix.dev/components/install-command-bar) | Sleek CLI install bar switching across npx, pnpm, and bun runners with BlurSwapLabel command transitions, --yes flag, and CopyMorphButton. | [`.tsx`](./components/interaction/InstallCommandBar.tsx) · [`.jsx`](./components/interaction/InstallCommandBar.jsx) | `npx shadcn@latest add https://agentuimix.dev/r/install-command-bar.json` |

---

## Compare Editions — One-Time Lifetime Access (Zero Subscriptions)

Test every single one of our **5,202 components** live in your browser at [agentuimix.dev](https://agentuimix.dev) before buying. When you are ready to ship faster, unlock perpetual commercial access once — **no recurring monthly or annual fees**:

| Feature | **Free Open-Source** | **Pro License** | **Ultra License** *(Popular)* | **Team License** |
| --- | --- | --- | --- | --- |
| **Price** | **$0 / forever** (MIT) | **$79** one-time | **$149** one-time | **$249** one-time |
| **Core Library (10 Categories)** | **79** unlocked | **Core `2802 +@`** unlocked *(10 standard categories only)* | **All `2802 +@`** unlocked | **All `2802 +@`** unlocked |
| **4 Specialty Theme Packs (`1,800` UIs)**<br><sub>Spatial Glass · Neo-Brutalist · Retro CRT · Cyberpunk + all future theme drops</sub> | — *(Not included)* | — *(Not included)* | **ALL Unlocked + Lifetime Future Theme Drops** | **ALL Unlocked + Lifetime Future Theme Drops** |
| **10 Native Languages & Frameworks** | 79 × 10 stacks (`790` files) | Core 10 categories only | **ALL 5,202 UIs in all 10 stacks** | **ALL 5,202 UIs in all 10 stacks** |
| **Remote MCP (`mcp.agentuimix.dev/mcp`)** | 60 fetches/hr · 300/day | Core only · 200/hr · 1,000/day | ALL + Themes · 200/hr · 1,000/day | **ALL + Themes · 200/hr · 1,000/day per seat (×5)** |
| **Website Code Unlock (`agentuimix.dev`)** | 79 Free components | Core only (Key, OTP, or `/account`) | ALL + Themes (Key, OTP, or `/account`) | ALL + Themes (Seat Key, OTP, or `/team`) |
| **Seats & Commercial Rights** | Unlimited (MIT) | 1 developer · unlimited SaaS & client apps | 1 developer · unlimited SaaS & client apps | **Up to 5 developers** + `/team` Seat Manager |

> **Explore full interactive previews & instant checkout:** [**agentuimix.dev/pricing →**](https://agentuimix.dev/pricing)
> *(100% upgrade credit anytime if moving Pro → Ultra or Team · 14-day refund policy via Paddle.com).*

---

## AI Agent & Answer-Engine Discovery

Agent UI Mix exposes structured, citation-ready endpoints for LLMs, coding agents, and MCP registries:

- **Hosted Streamable HTTP MCP:** `https://mcp.agentuimix.dev/mcp`
- **MCP Discovery Manifest:** [`https://agentuimix.dev/.well-known/mcp.json`](https://agentuimix.dev/.well-known/mcp.json)
- **Full AI Component Index (`llms.txt`):** [`https://agentuimix.dev/llms.txt`](https://agentuimix.dev/llms.txt) · Local Free Index: [`./llms.txt`](./llms.txt)
- **Extended AI Architecture Handbook:** [`https://agentuimix.dev/llms-full.txt`](https://agentuimix.dev/llms-full.txt)
- **shadcn Registry Index:** [`https://agentuimix.dev/r/index.json`](https://agentuimix.dev/r/index.json)
- **Markdown Content Negotiation:** Send `Accept: text/markdown` to any route on `https://agentuimix.dev` for clean Markdown documentation.

---

## Contributing & Support

- Found a bug or have a component request? [Open an issue](https://github.com/NoLucas/Agent_UI_MIX/issues/new) or read [CONTRIBUTING.md](./CONTRIBUTING.md).
- Need license, team seat, or MCP assistance? Email **support@agentuimix.dev** or manage your key directly at [agentuimix.dev/account](https://agentuimix.dev/account).

## License

Everything in this repository (`components/`, `foundations/`, `frameworks/`, `mcp/`, `skills/`) is released under the **[MIT License](./LICENSE)** — free for personal and commercial use forever. Pro and Ultra commercial source vaults are served separately via authenticated Remote MCP and are never stored in this repository.

---

<div align="center">

**If Agent UI Mix saves your team hours of UI work, drop a ⭐ on GitHub to help more builders discover it.**

[**Live Gallery (5,202 UIs)**](https://agentuimix.dev) &nbsp;·&nbsp; [**4 Specialty Theme Packs**](https://agentuimix.dev/themes) &nbsp;·&nbsp; [**79 Free MIT UIs**](https://agentuimix.dev/library/free) &nbsp;·&nbsp; [**Lifetime Pricing**](https://agentuimix.dev/pricing)

</div>
