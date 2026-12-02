import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { useOTA } from '../hooks/useOTA';

export interface OTAProgressProps {
  accentColor?: string;
  label?: string;
}

export const OTAProgress: React.FC<OTAProgressProps> = ({
  accentColor = '#4F46E5',
  label = 'Downloading update...',
}) => {
  const { isDownloading, progress } = useOTA();
  if (!isDownloading) return null;

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 }}>
      <ActivityIndicator size="small" color={accentColor} />
      <Text style={{ fontSize: 14, color: '#374151', fontWeight: '500' }}>
        {label} ({progress}%)
      </Text>
    </View>
  );
};

