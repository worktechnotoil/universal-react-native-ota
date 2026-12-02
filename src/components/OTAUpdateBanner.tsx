import React from 'react';
import { StyleProp, Text, TouchableOpacity, View, ViewStyle } from 'react-native';
import { useOTA } from '../hooks/useOTA';

export interface OTAUpdateBannerProps {
  title?: string;
  buttonText?: string;
  accentColor?: string;
  style?: StyleProp<ViewStyle>;
}

export const OTAUpdateBanner: React.FC<OTAUpdateBannerProps> = ({
  title = 'A new update is available',
  buttonText = 'Update',
  accentColor = '#4F46E5',
  style,
}) => {
  const { isAvailable, isPending, fetchUpdate, reloadApp } = useOTA();
  if (!isAvailable && !isPending) return null;

  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: '#111827',
          paddingHorizontal: 16,
          paddingVertical: 12,
          borderRadius: 12,
        },
        style,
      ]}
    >
      <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '600', flex: 1 }}>
        {isPending ? 'Update ready to install' : title}
      </Text>
      <TouchableOpacity
        onPress={isPending ? reloadApp : fetchUpdate}
        style={{ backgroundColor: accentColor, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 }}
      >
        <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 13 }}>
          {isPending ? 'Restart' : buttonText}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

