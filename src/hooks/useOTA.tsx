import React, { createContext, useContext, useEffect, useState } from 'react';
import { otaManager } from '../core/OTA';
import type { OTAConfig, OTAContextValue } from '../types';

const OTAContext = createContext<OTAContextValue | null>(null);

export interface OTAProviderProps {
  children: React.ReactNode;
  config?: OTAConfig;
}

export const OTAProvider: React.FC<OTAProviderProps> = ({ children, config }) => {
  const [, setTick] = useState(0);

  useEffect(() => {
    if (config) {
      otaManager.configure(config);
    }
    const unsub = otaManager.subscribe(() => setTick((t) => t + 1));
    const stop = otaManager.start();
    return () => {
      unsub();
      stop();
    };
  }, [config]);

  const status = otaManager.getUpdateStatus();
  const value: OTAContextValue = {
    status,
    progress: otaManager.getProgress(),
    updateInfo: otaManager.getUpdateInfo(),
    lastError: otaManager.getLastUpdateError(),
    isAvailable: otaManager.isUpdateAvailable(),
    isPending: otaManager.isUpdatePending(),
    isChecking: status === 'checking',
    isDownloading: status === 'downloading',
    checkForUpdate: () => otaManager.checkForUpdate(),
    fetchUpdate: () => otaManager.fetchUpdate(),
    reloadApp: () => otaManager.reloadApp(),
    syncUpdate: () => otaManager.syncUpdate(),
    rollbackUpdate: () => otaManager.rollbackUpdate(),
    setUpdateStrategy: (strategy) => otaManager.setUpdateStrategy(strategy),
  };

  return <OTAContext.Provider value={value}>{children}</OTAContext.Provider>;
};

export function useOTA(): OTAContextValue {
  const ctx = useContext(OTAContext);
  if (!ctx) {
    throw new Error('useOTA() must be used inside <OTAProvider>');
  }
  return ctx;
}

