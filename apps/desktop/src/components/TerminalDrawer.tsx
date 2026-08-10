import { useState, useRef, ReactNode } from 'react';

interface TerminalDrawerProps {
  activeTab: number;
  setActiveTab: (tabId: number) => void;
  children?: ReactNode;
}

export function TerminalDrawer({
  activeTab,
  setActiveTab,
  children,
}: TerminalDrawerProps) {
  const [drawerHeight, setDrawerHeight] = useState<number>(350);
  const [isResizing, setIsResizing] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsResizing(true);
    document.body.style.cursor = 'row-resize';

    const handleMouseMove = (moveEvent: MouseEvent) => {
      moveEvent.preventDefault();
      const viewport = document.getElementById('viewport');
      if (viewport) {
        const viewportRect = viewport.getBoundingClientRect();
        let newHeight = viewportRect.bottom - moveEvent.clientY;
        const minHeight = 42; // Tab bar header height
        const maxHeight = viewportRect.height;
        newHeight = Math.max(minHeight, Math.min(maxHeight, newHeight));
        setDrawerHeight(newHeight);
      }
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      document.body.style.cursor = 'default';
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  return (
    <div
      ref={containerRef}
      className={`terminal-container ${isResizing ? 'resizing' : ''}`}
      style={{ height: `${drawerHeight}px` }}
    >
      <div className={`resizer-bar ${isResizing ? 'dragging' : ''}`} onMouseDown={handleMouseDown} />
      <div className="term-tabs">
        <div
          className={`term-tab ${activeTab === 1 ? 'active' : ''}`}
          onClick={() => setActiveTab(1)}
        >
          <span>Tab 1</span>
        </div>
        <div
          className={`term-tab ${activeTab === 2 ? 'active' : ''}`}
          onClick={() => setActiveTab(2)}
        >
          <span>Tab 2</span>
        </div>
        <div
          className={`term-tab ${activeTab === 3 ? 'active' : ''}`}
          onClick={() => setActiveTab(3)}
        >
          <span>Tab 3</span>
        </div>
      </div>
      <div style={{ flex: 1, height: 'calc(100% - 42px)', minHeight: 0, overflow: 'hidden', display: drawerHeight <= 46 ? 'none' : 'block' }}>
        {children}
      </div>
    </div>
  );
}
