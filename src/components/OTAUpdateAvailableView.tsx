import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { useOTA } from '../hooks/useOTA';

export const OTAUpdateAvailableView: React.FC<{ accentColor?: string }> = ({ accentColor = '#4F46E5' }) => {
  const { isAvailable, updateInfo, fetchUpdate } = useOTA();
  if (!isAvailable) return null;

  return (
    <View style={{ backgroundColor: '#EEF2FF', borderRadius: 12, padding: 14 }}>
      <Text style={{ color: '#312E81', fontWeight: '700', fontSize: 14 }}>
        Update Available {updateInfo.availableUpdateId ? `(${updateInfo.availableUpdateId.slice(0, 8)})` : ''}
      </Text>
      <TouchableOpacity
        onPress={fetchUpdate}
        style={{ marginTop: 10, backgroundColor: accentColor, paddingVertical: 10, borderRadius: 8, alignItems: 'center' }}
      >
        <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 13 }}>Download Update</Text>
      </TouchableOpacity>
    </View>
  );
};

