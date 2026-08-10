# Spec Kit: Game Mechanics & UI Specification - Hephaestus ⚒️

**Project Name**: Hephaestus ⚒️: The Gamified Terminal & Agent Runner  
**Target Platform**: Desktop (Tauri v2 + Rust 19 + Phaser 3 + xterm.js)  
**Visual Style**: 2D Pixel Art Top-Down Workstation Workspace / Terminal Forge  

---

## 1. Visual Layout & Fluid Drag-Resized Viewport Specifications

```
+---------------------------------------------------------------------------------------+
| WORKSPACE: HEPHAESTUS                       ⚒️ HEPHAESTUS                             |
+---------------+===+-------------------------------------------------------------------+
| HERDR SIDEBAR | | | 2D PIXEL MAP (PHASER 3 CANVAS BACKGROUND - Fixed Size & Pan/Scroll) |
|               | | | [Workstation 1: pi-coder]   [Workstation 2: pi-architect]         |
| WORKSPACES  + | H |                                                                   |
| 📁 Hephaestus | R |                                                                   |
|   [2 agents]  | O |===================================================================+
|=== ═══ ═══ ═══| Z | === ═══ ═══  FLOATING TERMINAL RESIZER BAR (Drag Up / Down)  ═══ |
| (Drag Divider)| | |===================================================================+
|=== ═══ ═══ ═══| R | HERDR FLOATING OVERLAY TERMINAL DRAWER                            |
| AGENTS        | E | [🟢 Tab 1]  [⚪ Tab 2]                          [+]               |
| 🟢 searching- | S | +----------------------------------+------------------------------+ |
|    for-auth-bug| | | searching-for-auth-bug       | orchestrating-spec-review    | |
|    pi         | | +----------------------------------+------------------------------+ |
+---------------+===+-------------------------------------------------------------------+
```

### 1.1 Header Bar Layout
- **Left**: Title Brand (`⚒️ HEPHAESTUS`) in retro Press Start 2P gold font.
- **Center**: Clean space (active workspace is highlighted in the Herdr Left Sidebar).
- **Right**: Clean header area (no redundant view mode buttons).

### 1.2 Fluid Resizing Engine (No View Mode Switcher Buttons Needed)
- **Split View (Default)**: Floating Overlay Terminal Drawer covers ~50% of background 2D World Canvas.
- **Drag Terminal Up**: Dragging resizer bar to the top expands terminal to 100% full screen height.
- **Drag Terminal Down**: Dragging resizer bar to the bottom collapses terminal drawer, revealing 100% 2D World Canvas.

### 1.3 Enhanced Herdr Left Sidebar & Sprout Lands Palette
- **Workspace Cards with Absolute Paths**: Workspaces display their title, full absolute project directory path (e.g. `/home/axel/Experiments/Hephaestus`), and active agent badge count.
- **Vertical Section Resizer**: Draggable divider between Workspaces list and AGENTS list allows customizing sidebar section heights.
- **Settings Launcher**: Sidebar footer includes a button opening System Settings & Preferences.
- **Sprout Lands Color Palette**: Bright sunny visual styling with warm borders, card backgrounds, and status badges.

---

## 2. Character Sprite States & Activity Bubbles

Each active `pi` agent session maps to a character sprite at a workstation desk:

| Process / Session State | Visual Sprite Animation | Overhead Speech Bubble Indicator |
|---|---|---|
| **IDLE** | Sitting at desk, idle breathing | `...` |
| **THINKING / ANALYZING** | Stroking chin / aura animation | `🔍 Analyzing codebase...` |
| **CODING / WRITING** | Rapid typing at keyboard | `✏️ Editing src/main.rs` |
| **RUNNING COMMAND** | Screen glowing / gear animation | `⚙️ Running cargo test` |
| **SUCCESS** | Process finished / test passed | `Completed Task` banner |
| **ERROR** | Non-zero exit code / bug alert | `❌ Command Failed (Exit Code 1)` |

---

## 3. Developer Metrics Inspector Card

The Inspector Card displays clean, transparent developer metrics for the selected agent:
- **Context Capacity Remaining %**: Available token window before session compaction (e.g. `82% (164k / 200k tokens)`).
- **Token Spend Consumption %**: Accumulated token spend (e.g. `61% (61k / 100k tokens)`).
- **Tasks Completed**: Verified command executions and passing test suites.

---

## 4. Settings & Custom Theme System

- **Custom Sidebar & Theme Controls**: Theme tab in Settings modal provides color customization for Map, Header, Terminal, and Sidebar (sidebar background, accent, card background, borders, text color).
- **Preset Theme Profiles**: Presets include Cyber Obsidian (Default Dark), Sprout Forest (Retro Green), Sunset Synthwave (Neon), and Vintage Parchment (Warm).
- **JSON Import / Export**: Export active custom theme profiles or import custom theme JSON files.
- **Custom Pixel Scrollbars**: Styled 2D pixel art scrollbars across all scrollable containers, sidebars, and modals.
