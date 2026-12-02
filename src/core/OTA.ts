import { OTAManager } from '../managers/OTAManager';

export const otaManager = new OTAManager();

export const OTA = {
  configure: otaManager.configure.bind(otaManager),
  checkForUpdate: otaManager.checkForUpdate.bind(otaManager),
  fetchUpdate: otaManager.fetchUpdate.bind(otaManager),
  reloadApp: otaManager.reloadApp.bind(otaManager),
  syncUpdate: otaManager.syncUpdate.bind(otaManager),
  getUpdateInfo: otaManager.getUpdateInfo.bind(otaManager),
  getCurrentVersion: otaManager.getCurrentVersion.bind(otaManager),
  getRuntimeVersion: otaManager.getRuntimeVersion.bind(otaManager),
  getUpdateChannel: otaManager.getUpdateChannel.bind(otaManager),
  getUpdateStatus: otaManager.getUpdateStatus.bind(otaManager),
  isUpdateAvailable: otaManager.isUpdateAvailable.bind(otaManager),
  isUpdatePending: otaManager.isUpdatePending.bind(otaManager),
  getLastUpdateError: otaManager.getLastUpdateError.bind(otaManager),
  rollbackUpdate: otaManager.rollbackUpdate.bind(otaManager),
  setUpdateStrategy: otaManager.setUpdateStrategy.bind(otaManager),
};

