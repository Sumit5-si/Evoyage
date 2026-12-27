import { DashboardState, SystemEvent } from '../types';

type MessageHandler = {
  onStateUpdate?: (state: DashboardState) => void;
  onEvent?: (event: SystemEvent) => void;
  onStatusChange?: (connected: boolean) => void;
};

export class LiveSocketClient {
  private socket: WebSocket | null = null;
  private url: string;
  private handlers: MessageHandler;
  private reconnectTimer: any = null;
  private isDestroyed: boolean = false;

  constructor(url: string, handlers: MessageHandler) {
    this.url = url;
    this.handlers = handlers;
    this.connect();
  }

  private connect() {
    if (this.isDestroyed) return;
    try {
      this.socket = new WebSocket(this.url);

      this.socket.onopen = () => {
        this.handlers.onStatusChange?.(true);
      };

      this.socket.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (payload.type === 'INITIAL_STATE' || payload.type === 'STATE_UPDATE') {
            this.handlers.onStateUpdate?.(payload.data);
          } else if (payload.type === 'EVENT') {
            this.handlers.onEvent?.(payload.data);
          }
        } catch (e) {
          console.error('[WS Parse Error]', e);
        }
      };

      this.socket.onclose = () => {
        this.handlers.onStatusChange?.(false);
        if (!this.isDestroyed) {
          this.reconnectTimer = setTimeout(() => this.connect(), 2000);
        }
      };

      this.socket.onerror = () => {
        this.socket?.close();
      };
    } catch (e) {
      console.error('[WS Connect Error]', e);
      if (!this.isDestroyed) {
        this.reconnectTimer = setTimeout(() => this.connect(), 2000);
      }
    }
  }

  public destroy() {
    this.isDestroyed = true;
    clearTimeout(this.reconnectTimer);
    if (this.socket) {
      this.socket.close();
    }
  }
}
