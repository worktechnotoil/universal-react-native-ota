# @technotoil/universal-react-native-ota

Production-ready Universal **Expo OTA Update (`expo-updates`)** library for **Expo Managed / CNG**, **React Native CLI**, and **EAS Update** (Android & iOS).

## Installation

```bash
npm install @technotoil/universal-react-native-ota
npx expo install expo-updates react-native-safe-area-context
```

## One-Command Interactive Setup

Run `init` to automatically detect your project, log into EAS (if needed), and configure `expo-updates` (`projectId` & `EXUpdatesURL`):

```bash
npx universal-ota init
```

Other CLI commands:
- `npx universal-ota doctor` — Inspect project setup (`android/`, `ios/`, `eas.json`)
- `npx universal-ota publish <channel> "<message>"` — Publish an OTA update via `eas-cli`
- `npx universal-ota rollback` — Rollback guidance

## Quick Start (`App.tsx`)

```tsx
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { OTAProvider, OTAUpdateModal } from '@technotoil/universal-react-native-ota';

export default function App() {
  return (
    <SafeAreaProvider>
      <OTAProvider config={{ strategy: 'automatic', logLevel: 'info' }}>
        {/* Your Navigation / App */}
        <OTAUpdateModal />
      </OTAProvider>
    </SafeAreaProvider>
  );
}
```

## Expo Config Plugin (`app.json`)

```json
{
  "expo": {
    "plugins": ["@technotoil/universal-react-native-ota/plugin"]
  }
}
```

## Bare React Native CLI (iOS `AppDelegate.swift` & `Expo.plist`)

For bare React Native CLI iOS apps:
1. Ensure `ios/<App>/Supporting/Expo.plist` is added to Xcode **Build Phases → Copy Bundle Resources** (`project.pbxproj`) so it is included in `.ipa` / TestFlight builds.
2. In `AppDelegate.swift` (`#else` Release), return `Bundle.main.url(forResource: "main", withExtension: "jsbundle")` (do **not** call `super.bundleURL()` on `RCTDefaultReactNativeFactoryDelegate` / Expo 57+, as `ExpoReactNativeFactory` handles `EXUpdates` automatically):

```swift
#if DEBUG
  return RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: ".expo/.virtual-metro-entry")
#else
  return Bundle.main.url(forResource: "main", withExtension: "jsbundle")
#endif
```

## Public API

- `OTAProvider` & `useOTA()`
- `OTA` (`checkForUpdate`, `fetchUpdate`, `reloadApp`, `syncUpdate`, `getUpdateInfo`, `getCurrentVersion`, `getRuntimeVersion`, `getUpdateChannel`, `getUpdateStatus`, `isUpdateAvailable`, `isUpdatePending`, `getLastUpdateError`, `rollbackUpdate`, `setUpdateStrategy`)
- UI Components: `OTAUpdateBanner`, `OTAProgress`, `OTAUpdateModal`, `OTAErrorView`, `OTAUpdateAvailableView`
  - `OTAUpdateModal` props: `position` (`'bottom' | 'center' | 'top'`), `accentColor`, `title`, `description`, `laterButtonText`, `updateButtonText`, `overlayStyle`, `sheetStyle`, `titleStyle`, `descriptionStyle`, `laterButtonStyle`, `laterButtonTextStyle`, `updateButtonStyle`, `updateButtonTextStyle`
- Analytics: `otaAnalytics` (`OTAAnalyticsService`)
  ```ts
  import { otaAnalytics } from '@technotoil/universal-react-native-ota';

  otaAnalytics.setHandler((event) => {
    console.log('[OTA Analytics]', event.name, event.updateId);
  });
  ```

## Examples

- `examples/expo-managed/` — Expo Managed / CNG (`com.technotoil.universalotaexpomanaged`)
- `examples/react-native-cli/` — React Native CLI (`com.technotoil.universalotarncli`)
- `examples/eas-update/` — EAS Update (`com.technotoil.universalotaeasupdate`)

## Step-by-Step OTA Workflow

1. **Install:** `npm install @technotoil/universal-react-native-ota`
2. **Initialize EAS Update:** `npx universal-ota init`
3. **Create Initial Native Build (once):** `npx eas-cli build --platform android --profile preview` (or `production`)
4. **Push Future OTA Updates (no new APK/IPA needed):**
   ```bash
   npx universal-ota publish preview "UI and bug fixes"
   # or for production:
   npx universal-ota publish production "Release update"
   ```
