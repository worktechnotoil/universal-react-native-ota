export type OTAAnalyticsEventName =
  | 'update_available'
  | 'update_downloaded'
  | 'update_installed'
  | 'update_applied'
  | 'update_failed'
  | 'update_rolled_back';

export interface OTAAnalyticsEvent {
  name: OTAAnalyticsEventName;
  timestamp: number;
  updateId?: string | null;
  runtimeVersion?: string | null;
  channel?: string | null;
  errorCode?: string;
}

export type OTAAnalyticsHandler = (event: OTAAnalyticsEvent) => void;

export class OTAAnalyticsService {
  private handler: OTAAnalyticsHandler | null = null;
  private history: OTAAnalyticsEvent[] = [];

  public setHandler(handler: OTAAnalyticsHandler | null): void {
    this.handler = handler;
  }

  public track(event: Omit<OTAAnalyticsEvent, 'timestamp'>): void {
    const fullEvent: OTAAnalyticsEvent = { ...event, timestamp: Date.now() };
    this.history.push(fullEvent);
    this.handler?.(fullEvent);
  }

  public getHistory(): OTAAnalyticsEvent[] {
    return [...this.history];
  }
}

export const otaAnalytics = new OTAAnalyticsService();

