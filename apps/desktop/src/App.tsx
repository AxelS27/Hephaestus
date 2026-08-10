import { useState } from 'react';

import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { TerminalDrawer } from './components/TerminalDrawer';
import { XtermView } from './components/XtermView';
import { InspectorBoard } from './components/InspectorBoard';
import { PhaserCanvas } from './game/PhaserCanvas';
import { ProfileSandboxModal } from './components/ProfileSandboxModal';
import { SettingsModal } from './components/SettingsModal';
import { eventBus } from './services/eventBus';
import './index.css';

export default function App() {
  const [sidebarWidth, setSidebarWidth] = useState<number>(240);
  const [currentWorkspace, setCurrentWorkspace] = useState<string>('Hephaestus');
  const [activeTab, setActiveTab] = useState<number>(1);
  const [focusedPane, setFocusedPane] = useState<number>(1);
  const [isSandboxOpen, setIsSandboxOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  const handleSelectAgent = (tabId: number, paneId: number) => {
    setActiveTab(tabId);
    setFocusedPane(paneId);
  };

  return (
    <div className="app-main-root">
      <Header />
      <div className="app-body">
        <Sidebar
          sidebarWidth={sidebarWidth}
          setSidebarWidth={setSidebarWidth}
          currentWorkspace={currentWorkspace}
          onSelectWorkspace={setCurrentWorkspace}
          onSelectAgent={handleSelectAgent}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
        <div className="app-viewport" id="viewport">
          {/* Layer 1: Phaser 3 WebGL 2D World Canvas */}
          <PhaserCanvas />

          {/* Floating HUD Controls */}
          <button
            className="recenter-camera-btn"
            onClick={() => eventBus.emit('recenter-camera', null)}
            title="Recenter camera to world center"
          >
            🎯 CENTER VIEW
          </button>

          {/* Layer 1.5: Floating Stats/Tasks Inspector Board */}
          <InspectorBoard
            agentName={focusedPane === 1 ? 'searching-for-auth-bug' : 'orchestrating-spec-review'}
            statusTitle={focusedPane === 1 ? 'Active Coder Agent' : 'Active Architect Agent'}
          />

          {/* Layer 2: Floating Terminal Overlay Drawer */}
          <TerminalDrawer activeTab={activeTab} setActiveTab={setActiveTab}>
            <div className="pane-grid-container">
              <XtermView
                paneId={1}
                paneName="searching-for-auth-bug"
                commandPrompt="axel@hephaestus:~/Experiments/Hephaestus"
                initialLogs={[
                  '\x1b[36m[tool_use: edit]\x1b[0m path: "src/auth.rs" (lines 42-58)',
                  '\x1b[33m[tool_use: bash]\x1b[0m command: "cargo test --package auth"',
                  'Running 4 tests...',
                  'test auth::tests::test_jwt_validation ... \x1b[32mok\x1b[0m',
                  '\x1b[33mTest result: ok. 4 passed; 0 failed.\x1b[0m',
                ]}
                isFocused={focusedPane === 1}
                onFocus={() => setFocusedPane(1)}
              />
              <XtermView
                paneId={2}
                paneName="orchestrating-spec-review"
                commandPrompt="axel@hephaestus:~/Experiments/Hephaestus"
                initialLogs={[
                  '\x1b[36m[tool_use: read]\x1b[0m path: "specs/02-system-architecture.md"',
                  '\x1b[33mArchitect>\x1b[0m System architecture specification verified.',
                ]}
                isFocused={focusedPane === 2}
                onFocus={() => setFocusedPane(2)}
              />
            </div>
          </TerminalDrawer>
        </div>
      </div>

      {/* Layer 3: Profile Map Sandbox Editor Modal */}
      <ProfileSandboxModal
        isOpen={isSandboxOpen}
        onClose={() => setIsSandboxOpen(false)}
      />

      {/* Layer 4: System Settings & Preferences Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onOpenSandbox={() => setIsSandboxOpen(true)}
      />
    </div>
  );
}
