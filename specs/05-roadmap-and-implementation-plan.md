# Spec Kit: Implementation Roadmap - Hephaestus ⚒️

**Project Name**: Hephaestus ⚒️: The Gamified Terminal & Agent Runner  
**Target Platform**: Desktop (Tauri v2 + Rust + React 19 + Phaser 3 + xterm.js)  
**Core Agent Engine**: Exclusively `pi` coding agent harness (`@earendil-works/pi-coding-agent`)  

---

## 1. Phased Execution Roadmap

Hephaestus follows a practical, process-focused roadmap:

```
[Phase 0: One Session Comes Alive] ──> [Phase 1: Herdr Sidebar, Tabs & Split Engine] ──> [Phase 2: Metrics, Resizer & View Modes] ──> [Phase 3: Release]
```

---

## 2. Detailed Milestone Breakdown

### Phase 0 — "One Session Comes Alive" (MVP Core)
- [ ] Initialize Monorepo workspace (`apps/desktop`, `packages/event-model`).
- [ ] Setup Tauri v2 backend with `portable-pty` spawning 1 `pi` CLI process (`pi --rpc`).
- [ ] Implement `xterm.js` terminal tab in React connected to the PTY stream.
- [ ] Build basic Phaser 3 canvas rendering 1 workstation & 1 character sprite.
- [ ] Connect stdout event stream to Phaser sprite animations (`IDLE`, `CODING`, `SUCCESS`, `ERROR`) and overhead Activity speech bubble.
- [ ] **Validation Goal**: Achieving a working visual terminal session with live activity feedback.

### Phase 1 — Herdr Sidebar, Workspace Isolation & Split Engine
- [ ] Implement Herdr Left Sidebar (Workspaces list + Global Active `pi` Agents list with workspace badges).
- [ ] Build workspace switcher with state persistence (`~/.hephaestus/workspaces/{id}.json`).
- [ ] Build Herdr Terminal Tabs system (`Tab 1`, `Tab 2`, `Tab 3`).
- [ ] Implement per-tab split pane engine (Single pane by default, split horizontally `|` or vertically `-` up to 4x per tab).
- [ ] Map each active PTY pane across all tabs to an open workstation desk in the Phaser 3 2D map.

### Phase 2 — Developer Metrics, Resizer Bar & Fluid Layout
- [ ] Parse `pi --rpc` output into clean Activity Feeds (`⚙️ Running cargo test`, `✏️ Editing file`).
- [ ] Implement Developer Metrics cards (Context Window Capacity, Token Budget Spend, Tasks Completed).
- [ ] Implement fluid drag resizer bar between 2D World View and Overlay Terminal Container (100% Top to 100% Bottom).
- [ ] Implement 2D World Camera Drag & Pan engine.

### Phase 3 — Release & Polishing
- [ ] Refine pixel art graphics, workstation sprites, and optional typing sound effects.
- [ ] Verify PTY performance and clean process cleanup on app exit.
- [ ] Package desktop binaries using Tauri bundler.
