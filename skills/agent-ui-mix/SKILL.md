---
name: agent-ui-mix
description: Install and wire Agent UI Mix components for AI products across 10 languages & frameworks (React TS/JS, Vue 3, Svelte 5, HTML/JS, Angular, SolidJS, React Native, Flutter, SwiftUI). Covers multi-agent orchestration, observability telemetry, human-in-the-loop approvals, runtime sandboxes, prompt diffs, spatial motion, and tactile micro-interactions. Use when building AI agent UIs, dashboards, or when the user mentions Agent UI Mix or agentuimix.dev.
---

# Agent UI Mix

Physically spring-tuned UI components built for AI agents and modern products — **79 Free MIT components** in this open-source repository and **5,202 living components** (**Core Pro 2802 +@** + **4 Ultra Specialty Theme Packs · 1,800 UIs**) at [agentuimix.dev](https://agentuimix.dev).

## Recommended Setup (Hosted Remote MCP — Zero Local Install)

Connect once to use all 79 Free components + 10-framework native foundations immediately with zero API key:

```bash
claude mcp add --transport http agent-ui-mix https://mcp.agentuimix.dev/mcp
```

Or add to Cursor / Windsurf / Codex / Antigravity MCP config:

```json
{
  "mcpServers": {
    "agent-ui-mix": {
      "url": "https://mcp.agentuimix.dev/mcp"
    }
  }
}
```

For Pro (`agui_pro_...` — Core 2802 +@ UIs across 10 standard categories ONLY; Specialty Theme Packs NOT included) or Ultra / Team (`agui_ultra_...` / `agui_team_...` — ALL 5,202 UIs + all 4 Specialty Theme Packs: Spatial Glass, Neo-Brutalist, Retro CRT 1984 & Cyberpunk · 1,800 UIs) across all 10 stacks, pass `"headers": { "Authorization": "Bearer <YOUR_LICENSE_KEY>" }`.

## Workflow

1. Browse [references/catalog.md](./references/catalog.md) or call `search_components({ query })` via MCP.
2. Call `get_foundation_files({ framework })` once for your target stack (`react-tsx`, `react-jsx`, `vue`, `svelte`, `html`, `angular`, `solid`, `react-native`, `flutter`, `swiftui`).
3. Call `get_component_code({ id, framework })` — or install React directly with `npx shadcn@latest add https://agentuimix.dev/r/<id>.json`.
4. Wire real runtime state & callbacks; never hardcode mock delays into production handlers.
5. Verify keyboard navigation, `prefers-reduced-motion`, and zero horizontal overflow on mobile (`390px`).
