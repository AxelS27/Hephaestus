# Hephaestus ⚒️

> **Herdr for AI Agents** — *"A gamified visual terminal runner & workspace manager exclusively for your pi AI coding agents."*

Hephaestus ⚒️ is a gamified desktop terminal runner and session manager (inspired by Herd, Termux, and tmux) built on **Tauri v2**, **React 19**, **Phaser 3 (2D Pixel Art Engine)**, **xterm.js**, and the **`pi`** coding agent harness (`@earendil-works/pi-coding-agent`).

Instead of juggling plain terminal windows, Hephaestus features a **Herdr Left Sidebar** displaying Workspaces with active agent count badges (`📁 Hephaestus [2 agents]`, `📁 WebApp Engine [1 agents]`) and **AGENTS** belonging strictly to the currently selected workspace. Terminal sessions run inside **Herdr-style Terminal Tabs** with flexible per-tab split panes (up to 4x), with each pane mapped to an in-game character sprite working at a desk!

---

## 📸 Key Features

- **Fluid Drag-to-Resize Layout**: Split View is the primary experience by default. Simply drag the floating terminal resizer bar UP to reveal full terminal mode, or DOWN to reveal full 2D world map!
- **Enhanced Herdr Left Sidebar**: Quick sidebar navigation for Workspaces with absolute project directory paths, active agent badges, interactive vertical section resizing between Workspaces and Agents, and direct Settings access.
- **Custom Theme & Color Controls**: Fine-tune Map, Header, Terminal, and Sidebar colors (sidebar background, card surfaces, active border, and text color) in Settings, with preset theme profiles and JSON import/export support.
- **Harmonized Sprout Lands Palette & Pixel Scrollbars**: Bright sunny visual styling with custom styled 2D pixel-art scrollbars across all UI containers.
- **Workspace Isolation**: Switch between workspaces cleanly. Inactive workspace processes continue running in the background.
- **Herdr Terminal Tabs**: Clean top-level terminal tabs with close (`×`) buttons and `+` new tab launcher (`Tab 1: pi Swarm`, `Tab 2: pi QA Reviewer`, `Tab 3: pi Grid`).
- **Per-Tab Flexible Split Panes**: Inside any tab, freely split `pi` agent panes side-by-side (`|` Horizontal) or stacked (`-` Vertical) up to 4x per tab.
- **Workspace / Project Map Context**: Visible workspace indicator (`WORKSPACE: HEPHAESTUS`) mapping CLI processes directly to project directories.
- **Visual Process Observability**: Active terminal sessions are rendered as characters working at workstations. Real-time commands (`⚙️ Running cargo test`, `✏️ Editing src/main.rs`) appear as floating overhead speech bubbles.
- **Clean Developer Metrics**: Context capacity, Token spend, and Tasks completed.

---

## 🛠️ Architecture Overview

```
+-----------------------------------------------------------------------------------------------+
|                                    HEPHAESTUS DESKTOP APP                                     |
+-----------------------------------------------------------------------------------------------+
|  FRONTEND LAYER (React 19 + TypeScript + Vite)                                                |
|  - Herdr Left Sidebar (Workspaces List with Active Agent Count, Local pi Agents Inspector)    |
|  - Phaser 3 Game Canvas (2D Workstation Canvas, Sprite State Animations, Speech Bubbles)      |
|  - Herdr Tab & Split Engine (xterm.js Multi-Tab, Per-tab 1x-4x Splitter, WebGL Accelerated)   |
|  - React HUD & Workspace Manager (WORKSPACE Indicator, Developer Metrics, Quick Launcher)     |
|                                                                                               |
|  BACKEND LAYER (Rust / Tauri v2 Core)                                                         |
|  - PTY Process Manager (`portable-pty` spawner for pi CLI, signal & resize handlers)          |
|  - Output Event Stream Parser & Canonical Event Bus                                           |
|  - Workspace State Manager & Config Persistence                                               |
+-----------------------------------------------------------------------------------------------+
```

---

## 📂 Monorepo Structure

```
hephaestus/
├── apps/
│   └── desktop/               # Tauri v2 + React 19 + Phaser 3 + xterm.js App
├── packages/
│   ├── event-model/           # Canonical Event Definitions
│   └── shared-types/          # Shared Session & Process Types
├── assets/                    # Pixel Art Sprites, Tiles & Audio
├── specs/                     # Spec Kit Documentation Suite
├── preview.html               # Live Visual Prototype
└── README.md
```

---

## 📚 Specification Suite (Spec Kit)

- [📄 01-vision-and-scope.md](./specs/01-vision-and-scope.md) – Vision, Herdr sidebar, fluid drag resizing.
- [📄 02-system-architecture.md](./specs/02-system-architecture.md) – Architecture, Monorepo layout, PTY process pipeline.
- [📄 03-game-and-ui-spec.md](./specs/03-game-and-ui-spec.md) – Herdr sidebar layout, workspace indicator, floating terminal resizer bar.
- [📄 04-terminal-and-swarm-spec.md](./specs/04-terminal-and-swarm-spec.md) – Workspace isolation & session persistence.
- [📄 05-roadmap-and-implementation-plan.md](./specs/05-roadmap-and-implementation-plan.md) – Phased execution roadmap.

---

*Hephaestus ⚒️ — Herdr for AI Agents.*
