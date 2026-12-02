import { AppState, AppStateStatus } from 'react-native';
import { ExpoUpdatesAdapter, UpdateEngineAdapter } from '../adapters/ExpoUpdatesAdapter';
import { OTAError } from '../errors/OTAError';
import { RuntimeCompatibilityService } from '../services/RuntimeCompatibilityService';
import type {
  OTAConfig,
  OTAErrorInfo,
  OTAStrategy,
  OTAUpdateInfo,
  OTAUpdateStatus,
} from '../types';
import { otaLogger } from '../utils/logger';

declare const __DEV__: boolean;

export type OTAListener = () => void;

export class OTAManager {
  private adapter: UpdateEngineAdapter;
  private config: Required<
    Pick<
      OTAConfig,
      | 'strategy'
      | 'checkOnLaunch'
      | 'checkOnForeground'
      | 'checkIntervalMs'
      | 'confirmBeforeReload'
      | 'logLevel'
    >
  > &
    OTAConfig;

  private status: OTAUpdateStatus = 'idle';
  private progress = 0;
  private isAvailableState = false;
  private isPendingState = false;
  private availableUpdateId: string | null = null;
  private availableManifest: Record<string, unknown> | null = null;
  private lastError: OTAErrorInfo | null = null;
  private activeOperation: Promise<unknown> | null = null;
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private appStateSub: { remove: () => void } | null = null;
  private listeners = new Set<OTAListener>();

  constructor(adapter: UpdateEngineAdapter = new ExpoUpdatesAdapter(), config: OTAConfig = {}) {
    this.adapter = adapter;
    this.config = {
      strategy: 'automatic',
      checkOnLaunch: true,
      checkOnForeground: true,
      checkIntervalMs: 120000,
      confirmBeforeReload: false,
      logLevel: 'info',
      ...config,
    };
    otaLogger.setLevel(this.config.logLevel);
  }

  public configure(config: OTAConfig): void {
    this.config = { ...this.config, ...config };
    if (config.logLevel) {
      otaLogger.setLevel(config.logLevel);
    }
    this.notify();
  }

  public setUpdateStrategy(strategy: OTAStrategy): void {
    this.config.strategy = strategy;
    otaLogger.info(`Update strategy set to: ${strategy}`);
    this.notify();
  }

  public subscribe(listener: OTAListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    this.listeners.forEach((l) => l());
  }

  private setStatus(status: OTAUpdateStatus): void {
    this.status = status;
    this.config.onStatusChange?.(status);
    this.notify();
  }

  private setProgress(value: number): void {
    this.progress = value;
    this.config.onProgress?.(value);
    this.notify();
  }

  private handleError(err: unknown, fallbackCode: OTAError['code'], fallbackMsg: string): OTAErrorInfo {
    const otaErr =
      err instanceof OTAError
        ? err
        : new OTAError(fallbackCode, err instanceof Error ? err.message : fallbackMsg, true, err);
    const info = otaErr.toInfo();
    this.lastError = info;
    this.setStatus('error');
    otaLogger.error(`${info.code}: ${info.message}`);
    this.config.onError?.(info);
    return info;
  }

  public start(): () => void {
    otaLogger.info('Initializing OTA manager');
    otaLogger.info(`Current runtime version: ${this.getRuntimeVersion() ?? 'unknown'}`);
    otaLogger.info(`Current update ID: ${this.getCurrentVersion() ?? 'embedded'}`);

    if (this.config.checkOnLaunch) {
      void this.syncOnTrigger();
    }

    const startPolling = () => {
      if (!this.intervalId && this.config.checkIntervalMs > 0) {
        this.intervalId = setInterval(() => {
          void this.syncOnTrigger();
        }, this.config.checkIntervalMs);
      }
    };

    const stopPolling = () => {
      if (this.intervalId) {
        clearInterval(this.intervalId);
        this.intervalId = null;
      }
    };

    startPolling();

    this.appStateSub = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        if (this.config.checkOnForeground) {
          void this.syncOnTrigger();
        }
        startPolling();
      } else {
        stopPolling();
      }
    });

    return () => {
      stopPolling();
      this.appStateSub?.remove();
      this.appStateSub = null;
    };
  }

  private async syncOnTrigger(): Promise<void> {
    if (this.config.strategy === 'manual') return;
    await this.syncUpdate();
  }

  public getUpdateInfo(): OTAUpdateInfo {
    return {
      isAvailable: this.isAvailableState,
      isPending: this.isPendingState,
      isEmbeddedLaunch: this.adapter.isEmbeddedLaunch(),
      currentUpdateId: this.adapter.getCurrentUpdateId(),
      availableUpdateId: this.availableUpdateId,
      runtimeVersion: this.adapter.getRuntimeVersion(),
      channel: this.adapter.getChannel() ?? this.config.channel ?? null,
      createdAt: this.adapter.getCreatedAt(),
      manifest: this.availableManifest,
    };
  }

  public getCurrentVersion(): string | null {
    return this.adapter.getCurrentUpdateId();
  }

  public getRuntimeVersion(): string | null {
    return this.adapter.getRuntimeVersion();
  }

  public getUpdateChannel(): string | null {
    return this.adapter.getChannel() ?? this.config.channel ?? null;
  }

  public getUpdateStatus(): OTAUpdateStatus {
    return this.status;
  }

  public getProgress(): number {
    return this.progress;
  }

  public isUpdateAvailable(): boolean {
    return this.isAvailableState;
  }

  public isUpdatePending(): boolean {
    return this.isPendingState;
  }

  public getLastUpdateError(): OTAErrorInfo | null {
    return this.lastError;
  }

  public async checkForUpdate(): Promise<OTAUpdateInfo> {
    if (typeof __DEV__ !== 'undefined' && __DEV__) {
      otaLogger.debug('Skipping OTA check in __DEV__ mode');
      this.setStatus('disabled');
      return this.getUpdateInfo();
    }

    if (!this.adapter.isEnabled()) {
      otaLogger.warn('expo-updates is disabled in this build');
      this.setStatus('disabled');
      return this.getUpdateInfo();
    }

    if (this.activeOperation) {
      otaLogger.debug('Update operation already in progress');
      return this.getUpdateInfo();
    }

    this.activeOperation = (async () => {
      try {
        this.setStatus('checking');
        otaLogger.info('Checking for updates');
        const res = await this.adapter.checkForUpdate();
        if (res.isAvailable) {
          RuntimeCompatibilityService.validate({
            deviceRuntimeVersion: this.adapter.getRuntimeVersion(),
            expectedRuntimeVersion: this.config.expectedRuntimeVersion,
            manifest: res.manifest,
          });
          this.isAvailableState = true;
          this.availableManifest = res.manifest;
          this.availableUpdateId = (res.manifest?.id as string | undefined) ?? null;
          this.setStatus('available');
          otaLogger.info('Update available');
        } else {
          this.isAvailableState = false;
          this.setStatus('up_to_date');
          otaLogger.info('App is up to date');
        }
      } catch (err) {
        this.handleError(err, 'NETWORK_ERROR', 'Failed to check for updates');
      } finally {
        this.activeOperation = null;
      }
    })();

    await this.activeOperation;
    return this.getUpdateInfo();
  }

  public async fetchUpdate(): Promise<boolean> {
    if (this.activeOperation) {
      return false;
    }

    let downloaded = false;
    this.activeOperation = (async () => {
      try {
        this.setStatus('downloading');
        this.setProgress(0);
        otaLogger.info('Download started');
        const res = await this.adapter.fetchUpdate();
        this.setProgress(100);
        if (res.isNew) {
          this.isPendingState = true;
          this.isAvailableState = false;
          this.setStatus('downloaded');
          otaLogger.info('Download completed');
          otaLogger.info('Update ready');
          downloaded = true;
        } else {
          this.setStatus('up_to_date');
        }
      } catch (err) {
        this.handleError(err, 'DOWNLOAD_FAILED', 'Failed to download update');
      } finally {
        this.activeOperation = null;
      }
    })();

    await this.activeOperation;
    return downloaded;
  }

  public async reloadApp(): Promise<void> {
    if (this.config.isCriticalOperationActive?.()) {
      otaLogger.warn('Deferring reload: critical operation in progress');
      return;
    }

    try {
      otaLogger.info('Reloading application');
      await this.adapter.reloadAsync();
      otaLogger.info('Update successfully applied');
    } catch (err) {
      this.handleError(err, 'RELOAD_FAILED', 'Failed to reload application');
    }
  }

  public async syncUpdate(): Promise<boolean> {
    const info = await this.checkForUpdate();
    if (!info.isAvailable) return false;

    if (this.config.strategy === 'manual') {
      return false;
    }

    const fetched = await this.fetchUpdate();
    if (!fetched) return false;

    const shouldReloadImmediately =
      (this.config.strategy === 'automatic' ||
        this.config.strategy === 'immediate' ||
        this.config.strategy === 'critical') &&
      !this.config.confirmBeforeReload;

    if (shouldReloadImmediately) {
      await this.reloadApp();
    }
    return true;
  }

  public async rollbackUpdate(): Promise<boolean> {
    otaLogger.warn(
      'expo-updates automatically falls back to the embedded or previous working update on launch failure; programmatic rollback to an arbitrary older update is not supported.'
    );
    return false;
  }
}

