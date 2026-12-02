import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { useOTA } from '../hooks/useOTA';

export const OTAErrorView: React.FC<{ onRetry?: () => void }> = ({ onRetry }) => {
  const { lastError, checkForUpdate } = useOTA();
  if (!lastError) return null;

  return (
    <View style={{ backgroundColor: '#FEF2F2', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#FECACA' }}>
      <Text style={{ color: '#991B1B', fontWeight: '700', fontSize: 14 }}>OTA Error ({lastError.code})</Text>
      <Text style={{ color: '#B91C1C', fontSize: 13, marginTop: 4 }}>{lastError.message}</Text>
      <TouchableOpacity onPress={onRetry ?? checkForUpdate} style={{ marginTop: 10 }}>
        <Text style={{ color: '#991B1B', fontWeight: '700', fontSize: 13 }}>Retry</Text>
      </TouchableOpacity>
    </View>
  );
};

