import { useState, useRef } from 'react';

interface SidebarProps {
  sidebarWidth: number;
  setSidebarWidth: (width: number) => void;
  currentWorkspace: string;
  onSelectWorkspace: (name: string) => void;
  onSelectAgent: (tabId: number, paneId: number) => void;
  onOpenSettings?: () => void;
}

export function Sidebar({
  sidebarWidth,
  setSidebarWidth,
  currentWorkspace,
  onSelectWorkspace,
  onSelectAgent,
  onOpenSettings,
}: SidebarProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isDraggingVertical, setIsDraggingVertical] = useState(false);
  const [topPercent, setTopPercent] = useState<number>(45);
  const [selectedAgentId, setSelectedAgentId] = useState<number>(1);
  const contentRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    document.body.style.cursor = 'col-resize';

    const handleMouseMove = (moveEvent: MouseEvent) => {
      moveEvent.preventDefault();
      const newWidth = Math.max(160, Math.min(500, moveEvent.clientX));
      setSidebarWidth(newWidth);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      document.body.style.cursor = 'default';
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  const handleVerticalMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDraggingVertical(true);
    document.body.style.cursor = 'row-resize';

    const handleMouseMove = (moveEvent: MouseEvent) => {
      moveEvent.preventDefault();
      if (!contentRef.current) return;
      const rect = contentRef.current.getBoundingClientRect();
      const relativeY = moveEvent.clientY - rect.top;
      const percent = Math.max(15, Math.min(85, (relativeY / rect.height) * 100));
      setTopPercent(percent);
    };

    const handleMouseUp = () => {
      setIsDraggingVertical(false);
      document.body.style.cursor = 'default';
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  const handleAgentClick = (tabId: number, paneId: number) => {
    setSelectedAgentId(paneId);
    onSelectAgent(tabId, paneId);
  };

  return (
    <>
      <aside className="sprout-sidebar" style={{ width: `${sidebarWidth}px` }}>
        <div className="sprout-sidebar-content" ref={contentRef}>
          {/* WORKSPACES SECTION (Top Window) */}
          <div className="sprout-section" style={{ height: `calc(${topPercent}% - 5px)` }}>
            <div className="sprout-section-banner workspaces-banner">
              <span className="sprout-banner-icon">📁</span>
              <span className="sprout-banner-text">WORKSPACES</span>
            </div>

            <div className="sprout-item-list">
              <div
                className={`sprout-card ${currentWorkspace === 'Hephaestus' ? 'active' : ''}`}
                onClick={() => onSelectWorkspace('Hephaestus')}
              >
                <div className="sprout-card-icon">🏡</div>
                <div className="sprout-card-details">
                  <span className="sprout-card-name">Hephaestus</span>
                  <span className="sprout-card-sub">/home/axel/Experiments/Hephaestus</span>
                </div>
                <span className="sprout-badge green">2 AGENTS</span>
              </div>

              <div
                className={`sprout-card ${currentWorkspace === 'WebApp Engine' ? 'active' : ''}`}
                onClick={() => onSelectWorkspace('WebApp Engine')}
              >
                <div className="sprout-card-icon">🌐</div>
                <div className="sprout-card-details">
                  <span className="sprout-card-name">WebApp Engine</span>
                  <span className="sprout-card-sub">/home/axel/Experiments/WebApp-Engine</span>
                </div>
                <span className="sprout-badge cyan">1 AGENT</span>
              </div>
            </div>
          </div>

          {/* VERTICAL RESIZER BETWEEN WORKSPACES & AGENTS (LINE ONLY) */}
          <div
            className={`sprout-section-resizer ${isDraggingVertical ? 'dragging' : ''}`}
            onMouseDown={handleVerticalMouseDown}
          />

          {/* AGENTS SECTION (Bottom Window) */}
          <div className="sprout-section lower-section" style={{ height: `calc(${100 - topPercent}% - 5px)` }}>
            <div className="sprout-section-banner agents-banner">
              <span className="sprout-banner-icon">🤖</span>
              <span className="sprout-banner-text">AGENTS</span>
            </div>

            <div className="sprout-item-list">
              <div
                className={`sprout-card ${selectedAgentId === 1 ? 'active' : ''}`}
                onClick={() => handleAgentClick(1, 1)}
              >
                <div className="sprout-avatar-slot">
                  <span className="sprout-avatar-icon">🧑‍💻</span>
                  <span className="sprout-status-dot online"></span>
                </div>
                <div className="sprout-card-details">
                  <span className="sprout-card-name">searching-for-auth-bug</span>
                  <span className="sprout-card-sub">pi • Coder Agent</span>
                </div>
                <span className="sprout-pill-status active">BUSY</span>
              </div>

              <div
                className={`sprout-card ${selectedAgentId === 2 ? 'active' : ''}`}
                onClick={() => handleAgentClick(1, 2)}
              >
                <div className="sprout-avatar-slot">
                  <span className="sprout-avatar-icon">📐</span>
                  <span className="sprout-status-dot idle"></span>
                </div>
                <div className="sprout-card-details">
                  <span className="sprout-card-name">orchestrating-spec-review</span>
                  <span className="sprout-card-sub">pi • Architect</span>
                </div>
                <span className="sprout-pill-status idle">IDLE</span>
              </div>
            </div>
          </div>

          {/* SIDEBAR FOOTER - SETTINGS */}
          <div className="sprout-sidebar-footer" style={{ padding: '6px', borderTop: '3px solid #d9a86c' }}>
            <div
              className="sprout-card"
              onClick={onOpenSettings}
              style={{ cursor: 'pointer', background: '#ffe8cc', borderColor: '#ff922b', borderLeft: '6px solid #ff922b' }}
              title="Open System Settings & Preferences"
            >
              <div className="sprout-card-icon" style={{ fontSize: '15px' }}>⚙️</div>
              <div className="sprout-card-details">
                <span className="sprout-card-name" style={{ color: '#d9480f' }}>Settings</span>
                <span className="sprout-card-sub" style={{ color: '#862e01' }}>Preferences & Map</span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <div
        className={`sidebar-resizer ${isDragging ? 'dragging' : ''}`}
        onMouseDown={handleMouseDown}
      />
    </>
  );
}
