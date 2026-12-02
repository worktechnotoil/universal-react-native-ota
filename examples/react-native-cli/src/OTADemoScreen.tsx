import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import {
  OTAErrorView,
  OTAProgress,
  OTAUpdateAvailableView,
  OTAUpdateBanner,
  OTAUpdateModal,
  useOTA,
} from '@technotoil/universal-react-native-ota';

export const OTADemoScreen: React.FC<{ title: string }> = ({ title }) => {
  const {
    status,
    updateInfo,
    lastError,
    checkForUpdate,
    fetchUpdate,
    reloadApp,
  } = useOTA();

  return (
    <ScrollView contentContainerStyle={{ padding: 24, paddingTop: 60, gap: 14 }}>
      <Text style={{ fontSize: 22, fontWeight: '700', color: '#111827' }}>{title}</Text>
      <OTAUpdateBanner />
      <OTAProgress />
      <OTAUpdateAvailableView />
      <OTAErrorView />

      <View style={{ backgroundColor: '#F3F4F6', padding: 16, borderRadius: 12, gap: 6 }}>
        <Text>Status: {status}</Text>
        <Text>Runtime Version: {updateInfo.runtimeVersion ?? 'N/A'}</Text>
        <Text>Current Update ID: {updateInfo.currentUpdateId ?? 'embedded'}</Text>
        <Text>Channel: {updateInfo.channel ?? 'default'}</Text>
        <Text>Last Error: {lastError ? `${lastError.code}: ${lastError.message}` : 'None'}</Text>
      </View>

      <TouchableOpacity
        onPress={checkForUpdate}
        style={{ backgroundColor: '#4F46E5', padding: 14, borderRadius: 10, alignItems: 'center' }}
      >
        <Text style={{ color: '#FFF', fontWeight: '700' }}>Check for Updates</Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={fetchUpdate}
        style={{ backgroundColor: '#059669', padding: 14, borderRadius: 10, alignItems: 'center' }}
      >
        <Text style={{ color: '#FFF', fontWeight: '700' }}>Download Update</Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={reloadApp}
        style={{ backgroundColor: '#111827', padding: 14, borderRadius: 10, alignItems: 'center' }}
      >
        <Text style={{ color: '#FFF', fontWeight: '700' }}>Apply Update (Reload)</Text>
      </TouchableOpacity>

      <OTAUpdateModal />
    </ScrollView>
  );
};

