# Spec Kit: System Architecture - Hephaestus ⚒️

**Project Name**: Hephaestus ⚒️: The Gamified Terminal & Agent Runner  
**Target Platform**: Desktop (Tauri v2 + Rust 19 + Phaser 3 + xterm.js)  
**Core Agent Engine**: Exclusively `pi` coding agent harness (`@earendil-works/pi-coding-agent`)  

---

## 1. High-Level Architecture & Layered Rendering Model

To guarantee 60 FPS performance without canvas layout recalculation lag during resize, Hephaestus uses a **Layered Floating Terminal Drawer Architecture**:

```
+---------------------------------------------------------------------------------------------------+
|                                      HEPHAESTUS DESKTOP APP                                       |
+---------------------------------------------------------------------------------------------------+
|  FRONTEND LAYER (React 19 + TypeScript + Vite)                                                    |
|                                                                                                   |
|  [LAYER 1: BACKGROUND 2D GAME CANVAS]                                                            |
|  - Phaser 3 renders fixed 2D World Map in background                                              |
|  - Pan / Drag / Scroll camera navigation                                                          |
|  - Character Sprites & Activity Speech Bubbles                                                    |
|                                                                                                   |
|  [LAYER 2: FLOATING OVERLAY TERMINAL DRAWER (Sliding Z-Index Overlay)]                            |
|  - Resizer Bar slides terminal drawer UP/DOWN over the background 2D map                          |
|  - Zero Phaser Canvas re-renders during resize operations                                         |
|  - Herdr Tab & Split Pane Engine (xterm.js WebGL 1x-4x)                                           |
|                                                                                                   |
|  [LAYER 3: HERDR LEFT SIDEBAR]                                                                    |
|  - Workspaces List & Local pi AGENTS                                                              |
+---------------------------------------------------------------------------------------------------+
                                                  |
                                      System OS & PTY Processes
                                                  |
                         +--------------------------------------------------+
                         | Active `pi` AI Agent Sessions (`pi`, `pi --rpc`) |
                         +--------------------------------------------------+
```

---

## 2. Monorepo Project Structure

```
hephaestus/
├── apps/
│   └── desktop/               # Tauri v2 + React 19 + Phaser 3 + xterm.js Desktop App
│       ├── src/
│       │   ├── app/           # Workspace Shell & Layered Viewport Manager
│       │   ├── components/    # Header, Herdr Sidebar, Inspector Card, Resizer Bar
│       │   ├── game/          # Phaser 3 Fixed World Map & Sprite Manager
│       │   ├── terminal/      # Layered Overlay xterm.js Tab & Split Pane Drawer
│       │   └── main.tsx
│       └── src-tauri/
│           └── src/
│               ├── pty/       # Rust Process Manager (portable-pty for pi CLI)
│               ├── events/    # Output Event Stream Parser
│               └── state/     # pi Session & Workspace State Manager
├── packages/
│   ├── event-model/           # Canonical Event Definitions
│   └── shared-types/          # pi Session & Process Types
├── assets/                    # Pixel Art Sprites, Tiles, Icons & Audio
├── specs/                     # Spec Kit Documentation Suite
├── preview.html               # Live Visual Prototype
└── README.md
```

---

## 3. Data Flow & Event Bus

1. **Session Spawning**: User clicks "+ Spawn Agent" in sidebar or "+" in terminal tab bar. Tauri backend allocates a `portable-pty` instance spawning `pi` or `pi --rpc`.
2. **Raw Byte Stream**: Direct stdin/stdout IPC pipe connects PTY buffer with frontend `xterm.js` pane for interactive terminal usage.
3. **Structured Event Stream**: `pi --rpc` JSON output feeds into the `Canonical Event Bus`, emitting events (`tool_use`, `thinking`, `finish`) that update Phaser 3 sprite states and activity speech bubbles.
4. **State Persistence**: Workspace configurations, active tabs, split pane layouts, selected map themes, and context token stats are serialized to `~/.hephaestus/workspaces/{workspace_id}.json`.
