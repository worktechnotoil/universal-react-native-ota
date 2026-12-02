import * as Updates from 'expo-updates';

export interface UpdateEngineAdapter {
  isEnabled(): boolean;
  getCurrentUpdateId(): string | null;
  getRuntimeVersion(): string | null;
  getChannel(): string | null;
  isEmbeddedLaunch(): boolean;
  getCreatedAt(): Date | null;
  checkForUpdate(): Promise<{ isAvailable: boolean; manifest: Record<string, unknown> | null }>;
  fetchUpdate(): Promise<{ isNew: boolean; manifest: Record<string, unknown> | null }>;
  reloadAsync(): Promise<void>;
}

export class ExpoUpdatesAdapter implements UpdateEngineAdapter {
  public isEnabled(): boolean {
    return Boolean(Updates.isEnabled);
  }

  public getCurrentUpdateId(): string | null {
    return Updates.updateId ?? null;
  }

  public getRuntimeVersion(): string | null {
    return Updates.runtimeVersion ?? null;
  }

  public getChannel(): string | null {
    return Updates.channel ?? null;
  }

  public isEmbeddedLaunch(): boolean {
    return Boolean(Updates.isEmbeddedLaunch);
  }

  public getCreatedAt(): Date | null {
    return Updates.createdAt ?? null;
  }

  public async checkForUpdate(): Promise<{ isAvailable: boolean; manifest: Record<string, unknown> | null }> {
    const result = await Updates.checkForUpdateAsync();
    return {
      isAvailable: Boolean(result.isAvailable),
      manifest: (result.manifest as Record<string, unknown> | undefined) ?? null,
    };
  }

  public async fetchUpdate(): Promise<{ isNew: boolean; manifest: Record<string, unknown> | null }> {
    const result = await Updates.fetchUpdateAsync();
    return {
      isNew: Boolean(result.isNew),
      manifest: (result.manifest as Record<string, unknown> | undefined) ?? null,
    };
  }

  public async reloadAsync(): Promise<void> {
    await Updates.reloadAsync();
  }
}

