import React from 'react';
import { registerRootComponent } from 'expo';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { OTAProvider } from '@technotoil/universal-react-native-ota';
import { OTADemoScreen } from './src/OTADemoScreen';

function App() {
  return (
    <SafeAreaProvider>
      <OTAProvider config={{ strategy: 'background_download', channel: 'production' }}>
        <OTADemoScreen title="EAS Update OTA Demo 7777" />
      </OTAProvider>
    </SafeAreaProvider>
  );
}

export default registerRootComponent(App);

