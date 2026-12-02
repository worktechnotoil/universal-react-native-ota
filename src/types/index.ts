export type OTAUpdateStatus =
  | 'idle'
  | 'checking'
  | 'available'
  | 'downloading'
  | 'downloaded'
  | 'up_to_date'
  | 'error'
  | 'disabled';

export type OTAStrategy =
  | 'automatic'
  | 'manual'
  | 'background_download'
  | 'immediate'
  | 'on_next_launch'
  | 'critical';

export type OTALogLevel = 'none' | 'error' | 'warn' | 'info' | 'debug';

export type OTAErrorCode =
  | 'OTA_DISABLED'
  | 'DEV_MODE_SKIPPED'
  | 'NETWORK_ERROR'
  | 'INCOMPATIBLE_RUNTIME'
  | 'DOWNLOAD_FAILED'
  | 'VERIFICATION_FAILED'
  | 'RELOAD_FAILED'
  | 'ROLLBACK_UNSUPPORTED'
  | 'OPERATION_IN_PROGRESS'
  | 'UNKNOWN_ERROR';

export interface OTAUpdateInfo {
  isAvailable: boolean;
  isPending: boolean;
  isEmbeddedLaunch: boolean;
  currentUpdateId: string | null;
  availableUpdateId: string | null;
  runtimeVersion: string | null;
  channel: string | null;
  createdAt: Date | null;
  manifest: Record<string, unknown> | null;
}

export interface OTAConfig {
  strategy?: OTAStrategy;
  checkOnLaunch?: boolean;
  checkOnForeground?: boolean;
  checkIntervalMs?: number;
  confirmBeforeReload?: boolean;
  isCriticalOperationActive?: () => boolean;
  logLevel?: OTALogLevel;
  expectedRuntimeVersion?: string;
  channel?: string;
  onStatusChange?: (status: OTAUpdateStatus) => void;
  onProgress?: (progress: number) => void;
  onError?: (error: OTAErrorInfo) => void;
}

export interface OTAErrorInfo {
  code: OTAErrorCode;
  message: string;
  timestamp: number;
  recoverable: boolean;
  cause?: unknown;
}

export interface OTAContextValue {
  status: OTAUpdateStatus;
  progress: number;
  updateInfo: OTAUpdateInfo;
  lastError: OTAErrorInfo | null;
  isAvailable: boolean;
  isPending: boolean;
  isChecking: boolean;
  isDownloading: boolean;
  checkForUpdate: () => Promise<OTAUpdateInfo>;
  fetchUpdate: () => Promise<boolean>;
  reloadApp: () => Promise<void>;
  syncUpdate: () => Promise<boolean>;
  rollbackUpdate: () => Promise<boolean>;
  setUpdateStrategy: (strategy: OTAStrategy) => void;
}

