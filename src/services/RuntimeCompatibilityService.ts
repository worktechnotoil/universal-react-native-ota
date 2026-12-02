import { Platform } from 'react-native';
import { OTAError } from '../errors/OTAError';

export interface RuntimeCompatibilityInput {
  deviceRuntimeVersion: string | null;
  expectedRuntimeVersion?: string;
  manifest?: Record<string, unknown> | null;
}

export class RuntimeCompatibilityService {
  public static validate(input: RuntimeCompatibilityInput): void {
    const { deviceRuntimeVersion, expectedRuntimeVersion, manifest } = input;

    if (expectedRuntimeVersion && deviceRuntimeVersion && expectedRuntimeVersion !== deviceRuntimeVersion) {
      throw new OTAError(
        'INCOMPATIBLE_RUNTIME',
        `Runtime version mismatch: device has "${deviceRuntimeVersion}", expected "${expectedRuntimeVersion}". A new binary build is required.`,
        false
      );
    }

    const manifestRuntime = manifest?.runtimeVersion;
    if (
      typeof manifestRuntime === 'string' &&
      deviceRuntimeVersion &&
      manifestRuntime !== deviceRuntimeVersion
    ) {
      throw new OTAError(
        'INCOMPATIBLE_RUNTIME',
        `Update runtimeVersion "${manifestRuntime}" is incompatible with installed binary "${deviceRuntimeVersion}" on ${Platform.OS}.`,
        false
      );
    }
  }
}

