import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { OTAProvider } from '@technotoil/universal-react-native-ota';
import { OTADemoScreen } from './src/OTADemoScreen';

export default function App() {
  return (
    <SafeAreaProvider>
      <OTAProvider config={{ strategy: 'manual', logLevel: 'debug' }}>
        <OTADemoScreen title="React Native CLI OTA Demo 5555" />
      </OTAProvider>
    </SafeAreaProvider>
  );
}

