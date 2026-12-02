import React from 'react';
import { registerRootComponent } from 'expo';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { OTAProvider } from '@technotoil/universal-react-native-ota';
import { OTADemoScreen } from './src/OTADemoScreen';

function App() {
  return (
    <SafeAreaProvider>
      <OTAProvider config={{ strategy: 'automatic', logLevel: 'info' }}>
        <OTADemoScreen title="Expo Managed OTA Demo " />
      </OTAProvider>
    </SafeAreaProvider>
  );
}

export default registerRootComponent(App);

