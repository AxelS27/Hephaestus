import { useState } from 'react';

interface InspectorBoardProps {
  agentName?: string;
  statusTitle?: string;
}

export function InspectorBoard({
  agentName = 'searching-for-auth-bug',
  statusTitle = 'Active Process',
}: InspectorBoardProps) {
  const [activeSubtab, setActiveSubtab] = useState<'stats' | 'tasks'>('stats');
  const [isMinimized, setIsMinimized] = useState<boolean>(false);

  if (isMinimized) {
    return (
      <div
        className="agent-inspector-card minimized"
        onClick={() => setIsMinimized(false)}
        title="Click to expand Stats/Tasks board"
      >
        <span>Stats/Tasks</span>
        <button
          className="btn-toggle-minimize"
          onClick={(e) => {
            e.stopPropagation();
            setIsMinimized(false);
          }}
        >
          +
        </button>
      </div>
    );
  }

  return (
    <div className="agent-inspector-card">
      {/* Sub-Tabs: Stats vs Tasks + Minimize button */}
      <div className="inspector-subtabs">
        <div style={{ display: 'flex', gap: '4px' }}>
          <div
            className={`inspector-subtab ${activeSubtab === 'stats' ? 'active' : ''}`}
            onClick={() => setActiveSubtab('stats')}
          >
            Stats
          </div>
          <div
            className={`inspector-subtab ${activeSubtab === 'tasks' ? 'active' : ''}`}
            onClick={() => setActiveSubtab('tasks')}
          >
            Tasks
          </div>
        </div>
        <button
          className="btn-toggle-minimize"
          onClick={() => setIsMinimized(true)}
          title="Minimize board"
        >
          -
        </button>
      </div>

      {/* Card Header Info */}
      <div className="card-header">
        <div className="avatar-box">PI</div>
        <div>
          <div className="agent-name">{agentName}</div>
          <div className="agent-title">{statusTitle}</div>
        </div>
      </div>

      {/* Tab 1: Stats View */}
      {activeSubtab === 'stats' && (
        <div className="inspector-content-stats">
          <div className="stat-bar">
            <div className="stat-label">
              <span>Context Capacity</span>
              <span>82% (164k/200k)</span>
            </div>
            <div className="bar-bg">
              <div className="bar-fill-ctx" style={{ width: '82%' }} />
            </div>
          </div>

          <div className="stat-bar">
            <div className="stat-label">
              <span>Token Spend</span>
              <span>61% (61k/100k)</span>
            </div>
            <div className="bar-bg">
              <div className="bar-fill-tokens" style={{ width: '61%' }} />
            </div>
          </div>

          <div className="tasks-badge">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px' }}>
              <span>OVERALL QUEST PROGRESS</span>
              <span style={{ color: 'var(--accent-cyan)' }}>14/20 Tasks (70%)</span>
            </div>
            <div className="bar-bg" style={{ marginTop: '4px' }}>
              <div className="bar-fill-progress" style={{ width: '70%' }} />
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Task List View */}
      {activeSubtab === 'tasks' && (
        <div className="inspector-content-tasks">
          <div className="task-checklist">
            <div className="task-item completed">
              <span>[Pass] Unit tests for auth.rs</span>
            </div>
            <div className="task-item completed">
              <span>[Edit] Fix JWT expiration logic</span>
            </div>
            <div className="task-item in-progress">
              <span>[Active] Refactoring middleware</span>
            </div>
            <div className="task-item pending">
              <span>[Pending] Verify API route docs</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
