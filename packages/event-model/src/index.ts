export type AgentState = 'IDLE' | 'THINKING' | 'CODING' | 'RUNNING' | 'SUCCESS' | 'ERROR';

export interface AgentActivityEvent {
  agentId: string;
  workspaceId: string;
  tabId: number;
  paneId: number;
  state: AgentState;
  toolName?: string;
  filePath?: string;
  command?: string;
  speechBubbleText?: string;
  timestamp: number;
}

export interface WorkspaceState {
  id: string;
  name: string;
  mapTheme: 'forge' | 'lab';
  activeAgentsCount: number;
}

export interface DeveloperMetrics {
  contextCapacityUsed: number;
  contextCapacityTotal: number;
  tokensConsumedUsed: number;
  tokensConsumedTotal: number;
  tasksCompleted: number;
  tasksTotal: number;
}
