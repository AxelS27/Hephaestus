# Spec Kit: Terminal & Per-Tab Split Pane Specification - Hephaestus ⚒️

**Project Name**: Hephaestus ⚒️: The Gamified Terminal & Agent Runner  
**Target Platform**: Desktop (Tauri v2 + Rust 19 + Phaser 3 + xterm.js)  
**Core Agent Engine**: Exclusively `pi` coding agent harness (`@earendil-works/pi-coding-agent`)  

---

## 1. Herdr Terminal Tab & Split Pane Engine

Hephaestus provides a Herdr-style tabbed terminal runner for `pi` agents with per-tab flexible pane splitting and dynamic naming.

### 1.1 Clean Tab & Pane Naming (Herdr Naming Convention)
- **Default Tab Naming**:
  - Tabs are cleanly named by default as **`Tab 1`**, **`Tab 2`**, **`Tab 3`**...
  - Double-clicking or right-clicking a tab allows user or `pi` agent to rename it (e.g. `Auth System`, `Database Swarm`).
  - When custom named, display **ONLY the custom text**.
- **Default Pane Naming**:
  - Panes are numbered cleanly by default as **`1`**, **`2`**, **`3`**, **`4`**.
  - When custom named, display **ONLY the custom text** (e.g. `searching-for-auth-bug`, `orchestrating-spec-review`). No prefix numbers (`1:`) and no text tags (`(FOCUSED)`).
  - Pane focus state is indicated **strictly via visual glowing cyan outline border** (`box-shadow`).

### 1.2 Balanced 50/50 Split Engine Capabilities
- **Perfect Equal Split Layout**:
  - **Single Pane Mode**: 100% full width pane.
  - **2-Pane Split**: Balanced 50/50 equal width split (`grid-template-columns: 1fr 1fr`).
  - **4-Pane Grid**: Perfectly balanced 2x2 equal grid (`1fr 1fr` x `1fr 1fr`).
  - **Up to 4x Split Grid per Tab**: Any tab can host up to 4 concurrent split `pi` agent PTY panes.
  - **Resize Borders**: Drag split dividers to adjust terminal dimensions dynamically.
- **Supported Executables**: Exclusively `pi` CLI (interactive TUI or `pi --rpc` stream mode).
- **Process Signals**: Interrupt (`SIGINT / Ctrl+C`), Terminate/Close Pane (`SIGKILL`).
