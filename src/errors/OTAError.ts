import type { OTAErrorCode, OTAErrorInfo } from '../types';

export class OTAError extends Error {
  public readonly code: OTAErrorCode;
  public readonly timestamp: number;
  public readonly recoverable: boolean;
  public readonly cause?: unknown;

  constructor(code: OTAErrorCode, message: string, recoverable = true, cause?: unknown) {
    super(message);
    this.name = 'OTAError';
    this.code = code;
    this.timestamp = Date.now();
    this.recoverable = recoverable;
    this.cause = cause;
  }

  public toInfo(): OTAErrorInfo {
    return {
      code: this.code,
      message: this.message,
      timestamp: this.timestamp,
      recoverable: this.recoverable,
      cause: this.cause,
    };
  }
}

