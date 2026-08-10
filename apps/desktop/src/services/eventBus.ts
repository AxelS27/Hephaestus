// Simple event bus for cross-component communication

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type EventCallback = (data: any) => void;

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

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  public emit(eventType: string, data: any) {
    const list = this.listeners.get(eventType);
    if (list) {
      list.forEach((cb) => cb(data));
    }
  }
}

export const eventBus = new EventBusService();
