import { useState } from 'react';

interface SidebarProps {
  sidebarWidth: number;
  setSidebarWidth: (width: number) => void;
  currentWorkspace: string;
  onSelectWorkspace: (name: string) => void;
  onSelectAgent: (tabId: number, paneId: number) => void;
}

export function Sidebar({
  sidebarWidth,
  setSidebarWidth,
  currentWorkspace,
  onSelectWorkspace,
  onSelectAgent,
}: SidebarProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    document.body.style.cursor = 'col-resize';

    const handleMouseMove = (moveEvent: MouseEvent) => {
      moveEvent.preventDefault();
      const newWidth = Math.max(140, Math.min(600, moveEvent.clientX));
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

  return (
    <>
      <div className="sidebar" style={{ width: `${sidebarWidth}px` }}>
        <div style={{ padding: '8px', borderBottom: '2px solid var(--pixel-black)' }}>
          <div style={{ fontSize: '9px', fontFamily: 'Press Start 2P', color: 'var(--accent-gold)', marginBottom: '8px' }}>
            WORKSPACES
          </div>
          <div
            className={`sidebar-item ${currentWorkspace === 'Hephaestus' ? 'active' : ''}`}
            onClick={() => onSelectWorkspace('Hephaestus')}
          >
            <span>📁 Hephaestus</span>
            <span style={{ fontSize: '8px', background: 'var(--pixel-black)', padding: '2px 4px', color: 'var(--accent-cyan)' }}>
              2 agents
            </span>
          </div>
          <div
            className={`sidebar-item ${currentWorkspace === 'WebApp Engine' ? 'active' : ''}`}
            onClick={() => onSelectWorkspace('WebApp Engine')}
            style={{ marginTop: '4px' }}
          >
            <span>📁 WebApp Engine</span>
            <span style={{ fontSize: '8px', background: 'var(--pixel-black)', padding: '2px 4px', color: 'var(--accent-cyan)' }}>
              1 agents
            </span>
          </div>
        </div>

        <div style={{ padding: '8px', flex: 1, overflowY: 'auto' }}>
          <div style={{ fontSize: '9px', fontFamily: 'Press Start 2P', color: 'var(--accent-gold)', marginBottom: '8px' }}>
            AGENTS
          </div>
          <div
            className="sidebar-item active"
            onClick={() => onSelectAgent(1, 1)}
            style={{ marginBottom: '6px' }}
          >
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '11px', fontWeight: 700 }}>searching-for-auth-bug</span>
              <span style={{ fontSize: '9px', color: 'var(--text-dim)' }}>pi</span>
            </div>
          </div>
          <div
            className="sidebar-item"
            onClick={() => onSelectAgent(1, 2)}
          >
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '11px', fontWeight: 700 }}>orchestrating-spec-review</span>
              <span style={{ fontSize: '9px', color: 'var(--text-dim)' }}>pi</span>
            </div>
          </div>
        </div>
      </div>

      <div
        className={`sidebar-resizer ${isDragging ? 'dragging' : ''}`}
        onMouseDown={handleMouseDown}
      />
    </>
  );
}
