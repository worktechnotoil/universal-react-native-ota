import React, { useState } from 'react';
import { ActivityIndicator, Modal, StyleProp, Text, TextStyle, TouchableOpacity, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useOTA } from '../hooks/useOTA';

export interface OTAUpdateModalProps {
  position?: 'bottom' | 'center' | 'top';
  accentColor?: string;
  title?: string;
  description?: string;
  laterButtonText?: string;
  updateButtonText?: string;
  overlayStyle?: StyleProp<ViewStyle>;
  sheetStyle?: StyleProp<ViewStyle>;
  titleStyle?: StyleProp<TextStyle>;
  descriptionStyle?: StyleProp<TextStyle>;
  laterButtonStyle?: StyleProp<ViewStyle>;
  laterButtonTextStyle?: StyleProp<TextStyle>;
  updateButtonStyle?: StyleProp<ViewStyle>;
  updateButtonTextStyle?: StyleProp<TextStyle>;
}

export const OTAUpdateModal: React.FC<OTAUpdateModalProps> = ({
  position = 'bottom',
  accentColor = '#4F46E5',
  title = 'Update Available',
  description = 'A new update is available with the latest improvements. Would you like to update now?',
  laterButtonText = 'Later',
  updateButtonText = 'Update Now',
  overlayStyle,
  sheetStyle,
  titleStyle,
  descriptionStyle,
  laterButtonStyle,
  laterButtonTextStyle,
  updateButtonStyle,
  updateButtonTextStyle,
}) => {
  const insets = useSafeAreaInsets();
  const { isAvailable, isPending, isDownloading, fetchUpdate, reloadApp } = useOTA();
  const [dismissed, setDismissed] = useState(false);

  const visible = (isAvailable || isPending || isDownloading) && !dismissed;
  const justifyContent = position === 'center' ? 'center' : position === 'top' ? 'flex-start' : 'flex-end';

  return (
    <Modal visible={visible} transparent animationType={position === 'center' ? 'fade' : 'slide'}>
      <View style={[{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent, paddingHorizontal: position === 'center' ? 20 : 0 }, overlayStyle]}>
        <View
          style={[
            {
              backgroundColor: '#FFFFFF',
              borderRadius: position === 'center' ? 20 : 0,
              borderTopLeftRadius: position === 'bottom' ? 24 : position === 'center' ? 20 : 0,
              borderTopRightRadius: position === 'bottom' ? 24 : position === 'center' ? 20 : 0,
              borderBottomLeftRadius: position === 'top' ? 24 : position === 'center' ? 20 : 0,
              borderBottomRightRadius: position === 'top' ? 24 : position === 'center' ? 20 : 0,
              padding: 24,
              paddingBottom: position === 'bottom' ? Math.max(insets.bottom, 20) + 12 : 24,
            },
            sheetStyle,
          ]}
        >
          <Text style={[{ fontSize: 18, fontWeight: '700', color: '#111827' }, titleStyle]}>
            {isDownloading ? 'Updating App...' : isPending ? 'Update Ready' : title}
          </Text>
          <Text style={[{ marginTop: 6, fontSize: 14, color: '#6B7280', lineHeight: 20 }, descriptionStyle]}>
            {isDownloading
              ? 'Downloading the latest update. The app will reload automatically.'
              : isPending
                ? 'Restart the app to apply the downloaded update.'
                : description}
          </Text>
          {isDownloading ? (
            <View style={{ marginTop: 20, alignItems: 'center' }}>
              <ActivityIndicator size="large" color={accentColor} />
            </View>
          ) : (
            <View style={{ flexDirection: 'row', gap: 12, marginTop: 20 }}>
              <TouchableOpacity
                onPress={() => setDismissed(true)}
                style={[{ flex: 1, paddingVertical: 12, borderRadius: 12, borderWidth: 1, borderColor: '#D1D5DB', alignItems: 'center' }, laterButtonStyle]}
              >
                <Text style={[{ fontWeight: '600', color: '#374151' }, laterButtonTextStyle]}>{laterButtonText}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={isPending ? reloadApp : async () => { const ok = await fetchUpdate(); if (ok) await reloadApp(); }}
                style={[{ flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: accentColor, alignItems: 'center' }, updateButtonStyle]}
              >
                <Text style={[{ fontWeight: '700', color: '#FFFFFF' }, updateButtonTextStyle]}>
                  {isPending ? 'Restart' : updateButtonText}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

