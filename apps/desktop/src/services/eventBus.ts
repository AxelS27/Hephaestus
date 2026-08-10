import { AgentActivityEvent } from '@hephaestus/event-model';

type EventCallback = (event: AgentActivityEvent) => void;

class EventBusService {
  private listeners: Map<string, EventCallback[]> = new Map();

  public on(eventType: string, callback: EventCallback) {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, []);
    }
    this.listeners.get(eventType)?.push(callback);
  }

  public off(eventType: string, callback: EventCallback) {
    const list = this.listeners.get(eventType);
    if (!list) return;
    this.listeners.set(
      eventType,
      list.filter((cb) => cb !== callback)
    );
  }

  public emit(eventType: string, event: AgentActivityEvent) {
    const list = this.listeners.get(eventType);
    if (list) {
      list.forEach((cb) => cb(event));
    }
  }
}

export const eventBus = new EventBusService();
