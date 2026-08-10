# Spec Kit: Vision & Scope - Hephaestus ⚒️

**Project Name**: Hephaestus ⚒️: The Gamified Terminal & Agent Runner  
**Tagline**: *"Herdr for AI Agents — A visual, gamified terminal OS for your pi coding agents."*  
**Target Platform**: Desktop (Tauri v2 + Rust 19 + Phaser 3 + xterm.js)  
**Core Agent Engine**: Exclusively `pi` coding agent harness (`@earendil-works/pi-coding-agent`)  
**Created Date**: 2026-08-10  
**Status**: Specification (Complete & Finalized - Fluid Drag Resizing)  

---

## 1. Vision Statement

**Hephaestus** is a **gamified terminal runner and session manager** (inspired by Herd, Termux, and tmux) designed specifically and exclusively for running, observing, and managing **`pi` AI coding agents** across isolated local project workspaces.

Instead of managing multiple plain terminal windows, Hephaestus features a **Herdr Left Sidebar** displaying Workspaces with active agent count badges (`📁 Hephaestus [2 agents]`) and **AGENTS** belonging strictly to the currently selected workspace. Terminal sessions run inside **Herdr-style Terminal Tabs** with flexible per-tab split panes (up to 4x), where each active PTY pane is rendered as a 2D pixel art character working at a workstation desk in a **customizable 2D Map Environment**.

---

## 2. Core Value Proposition

1. **Fluid Drag Resizing (Zero View Mode Buttons)**:
   - Split View is the default, primary experience.
   - Sliding the Floating Terminal Overlay Drawer all the way **UP** expands the terminal view to 100% height.
   - Sliding the Terminal Drawer all the way **DOWN** collapses it to reveal 100% of the 2D World View map.
   - No cluttered or redundant view mode switcher buttons in the header.
2. **Custom Themes & Color Controls (Sprout Lands Palette)**:
   - System Settings modal includes a Theme tab to customize Map, Header, Terminal, and Sidebar colors (sidebar background, accent, card background, active border, text color).
   - Presets include Cyber Obsidian (Default Dark), Sprout Forest (Retro Green), Sunset Synthwave (Neon), and Vintage Parchment (Warm), with JSON import/export support.
   - Harmonized Sprout Lands bright sunny color palette and styled custom 2D pixel scrollbars across panels.
3. **Herdr Left Sidebar with Workspace Agents**:
   - Browse and switch local code repositories (`WORKSPACES`), displaying active agent count badges and full absolute project directory paths.
   - Interactive vertical divider lets users resize top Workspaces and bottom AGENTS sections.
   - The `AGENTS` section lists the running `pi` AI agents belonging strictly to the active workspace (`searching-for-auth-bug`, `orchestrating-spec-review`).
   - Footer launcher opens Settings modal for theme and workspace preferences.
4. **Workspace-Isolated Sessions**:
   - Each workspace maps to a target project directory with its own isolated set of `pi` agents, terminal tabs, split layouts, and context history.
   - Background processes in inactive workspaces continue running safely without losing terminal logs.
5. **Herdr Terminal Tabs with Per-Tab Split Panes**:
   - Clean tabbed terminal interface with `xterm.js` WebGL acceleration.
   - Inside any tab, freely split `pi` agent panes horizontally (`|`) or vertically (`-`) up to 4x (e.g. Tab 1: 2-split swarm, Tab 2: single agent, Tab 3: 4-pane grid).
6. **Visual Process Observability (2D Pixel Map)**:
   - Real-time command execution (`⚙️ Running cargo test`, `✏️ Editing src/auth.rs`) appears as floating speech bubbles above character sprites.
   - State machine animations: `IDLE`, `THINKING`, `CODING`, `SUCCESS`, and `ERROR`.
7. **Clean Developer Metrics**:
   - Direct, transparent metrics without confusing gaming jargon: **Context Capacity Remaining %**, **Token Budget Consumption %**, and **Tasks Completed**.

---

## 3. Non-Goals & Scope Boundaries

- **No Confusing Gaming Jargon**: Metrics are labeled directly as Context Capacity, Token Usage, and Tasks Completed.
- **No Redundant View Mode Switchers**: Layout height is controlled entirely via the drag-to-resize divider bar.
- **Exclusively `pi` Agent Core**: Built around the `pi` coding agent harness (`@earendil-works/pi-coding-agent`), supporting interactive PTY and `pi --rpc` event stream modes.
