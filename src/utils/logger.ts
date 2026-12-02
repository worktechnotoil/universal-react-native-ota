import type { OTALogLevel } from '../types';

const LEVEL_PRIORITY: Record<OTALogLevel, number> = {
  none: 0,
  error: 1,
  warn: 2,
  info: 3,
  debug: 4,
};

export class OTALogger {
  private level: OTALogLevel = 'info';

  public setLevel(level: OTALogLevel): void {
    this.level = level;
  }

  public getLevel(): OTALogLevel {
    return this.level;
  }

  private shouldLog(target: OTALogLevel): boolean {
    return LEVEL_PRIORITY[this.level] >= LEVEL_PRIORITY[target];
  }

  public debug(message: string, ...args: unknown[]): void {
    if (this.shouldLog('debug')) {
      console.debug(`[OTA] ${message}`, ...args);
    }
  }

  public info(message: string, ...args: unknown[]): void {
    if (this.shouldLog('info')) {
      console.info(`[OTA] ${message}`, ...args);
    }
  }

  public warn(message: string, ...args: unknown[]): void {
    if (this.shouldLog('warn')) {
      console.warn(`[OTA] ${message}`, ...args);
    }
  }

  public error(message: string, ...args: unknown[]): void {
    if (this.shouldLog('error')) {
      console.error(`[OTA] ${message}`, ...args);
    }
  }
}

export const otaLogger = new OTALogger();

