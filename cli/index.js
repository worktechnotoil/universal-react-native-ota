#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const cwd = process.cwd();
const command = process.argv[2] || 'help';

function detectProjectType() {
  const pkgPath = path.join(cwd, 'package.json');
  if (!fs.existsSync(pkgPath)) return 'unknown';
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  if (deps.expo) return 'expo';
  if (deps['react-native']) return 'react-native-cli';
  return 'unknown';
}

function runDoctor() {
  const type = detectProjectType();
  const hasAndroid = fs.existsSync(path.join(cwd, 'android'));
  const hasIos = fs.existsSync(path.join(cwd, 'ios'));
  const hasEas = fs.existsSync(path.join(cwd, 'eas.json'));
  console.log(`[universal-ota doctor] Project type: ${type}`);
  console.log(`[universal-ota doctor] Android dir: ${hasAndroid ? 'found' : 'missing'}`);
  console.log(`[universal-ota doctor] iOS dir: ${hasIos ? 'found' : 'missing'}`);
  console.log(`[universal-ota doctor] eas.json: ${hasEas ? 'found' : 'missing'}`);
}

function findExpoPlist() {
  const iosDir = path.join(cwd, 'ios');
  if (!fs.existsSync(iosDir)) return null;
  for (const entry of fs.readdirSync(iosDir)) {
    const candidate = path.join(iosDir, entry, 'Supporting', 'Expo.plist');
    if (fs.existsSync(candidate)) return candidate;
  }
  return null;
}

function ensureNativeChannelHeaders(channel = 'production') {
  const manifestPath = path.join(cwd, 'android', 'app', 'src', 'main', 'AndroidManifest.xml');
  if (fs.existsSync(manifestPath)) {
    let xml = fs.readFileSync(manifestPath, 'utf8');
    const metaTag = `<meta-data android:name="expo.modules.updates.UPDATES_CONFIGURATION_REQUEST_HEADERS_KEY" android:value="{&quot;expo-channel-name&quot;:&quot;${channel}&quot;}"/>`;
    const metaRegex = /<meta-data\s+android:name="expo\.modules\.updates\.UPDATES_CONFIGURATION_REQUEST_HEADERS_KEY"[^>]*\/>/;
    if (metaRegex.test(xml)) {
      xml = xml.replace(metaRegex, metaTag);
    } else if (xml.includes('</application>')) {
      xml = xml.replace('</application>', `    ${metaTag}\n  </application>`);
    }
    fs.writeFileSync(manifestPath, xml, 'utf8');
    console.log(`[universal-ota] Updated AndroidManifest.xml with expo-channel-name=${channel}`);
  }

  const plistPath = findExpoPlist();
  if (plistPath) {
    let plist = fs.readFileSync(plistPath, 'utf8');
    const headersBlock = `<key>EXUpdatesRequestHeaders</key>\n  <dict>\n    <key>expo-channel-name</key>\n    <string>${channel}</string>\n  </dict>`;
    const headersRegex = /<key>EXUpdatesRequestHeaders<\/key>\s*<dict>[\s\S]*?<\/dict>/;
    if (headersRegex.test(plist)) {
      plist = plist.replace(headersRegex, headersBlock);
    } else if (plist.includes('</dict>\n</plist>')) {
      plist = plist.replace('</dict>\n</plist>', `  ${headersBlock}\n</dict>\n</plist>`);
    }
    fs.writeFileSync(plistPath, plist, 'utf8');
    console.log(`[universal-ota] Updated Expo.plist with expo-channel-name=${channel}`);

    const iosDir = path.join(cwd, 'ios');
    const xcodeproj = fs.readdirSync(iosDir).find((f) => f.endsWith('.xcodeproj'));
    if (xcodeproj) {
      const pbxPath = path.join(iosDir, xcodeproj, 'project.pbxproj');
      if (fs.existsSync(pbxPath) && !fs.readFileSync(pbxPath, 'utf8').includes('Expo.plist')) {
        console.warn('[universal-ota] ⚠️  Expo.plist is NOT in Xcode Copy Bundle Resources (project.pbxproj)!');
        console.warn('[universal-ota]    Open Xcode → Target → Build Phases → Copy Bundle Resources → Add Expo.plist');
      }
    }
  }
}

switch (command) {
  case 'init':
  case 'configure': {
    const type = detectProjectType();
    console.log(`[universal-ota ${command}] Detected project: ${type}`);
    try {
      if (type === 'react-native-cli') {
        console.log('[universal-ota] Installing Expo Modules for React Native CLI (with legacy-peer-deps)...');
        execSync('npx install-expo-modules@latest', {
          stdio: 'inherit',
          env: { ...process.env, npm_config_legacy_peer_deps: 'true' },
        });
      }
      console.log('[universal-ota] Step 1/2: Checking Expo EAS login...');
      try {
        execSync('npx eas-cli whoami', { stdio: 'inherit' });
      } catch (_e) {
        execSync('npx eas-cli login', { stdio: 'inherit' });
      }
      console.log('[universal-ota] Step 2/2: Configuring EAS Update (projectId & EXUpdatesURL)...');
      execSync('npx eas-cli update:configure', { stdio: 'inherit' });
      ensureNativeChannelHeaders(process.argv[3] || 'production');
      if (type === 'react-native-cli' && fs.existsSync(path.join(cwd, 'ios'))) {
        console.log('[universal-ota] Running pod install for iOS...');
        execSync('cd ios && pod install', { stdio: 'inherit' });
      }
      console.log('[universal-ota] Setup complete! Wrap your root app in <OTAProvider>.');
    } catch (err) {
      console.error(`[universal-ota] Setup failed: ${err instanceof Error ? err.message : String(err)}`);
      console.error('[universal-ota] Tip: Run `npx universal-ota doctor` to inspect your project configuration.');
      process.exit(1);
    }
    break;
  }
  case 'doctor':
  case 'status':
    runDoctor();
    break;
  case 'check':
    console.log('[universal-ota check] Checking EAS / Expo Updates configuration...');
    runDoctor();
    break;
  case 'publish': {
    const channel = process.argv[3] || 'production';
    const message = process.argv[4] || 'OTA update';
    ensureNativeChannelHeaders(channel);
    console.log(`[universal-ota publish] Publishing to channel "${channel}"...`);
    execSync(`npx eas-cli update --channel ${channel} --message "${message}"`, { stdio: 'inherit' });
    break;
  }
  case 'rollback':
    console.log('[universal-ota rollback] Republishing previous update on EAS...');
    execSync('npx eas-cli update:republish', { stdio: 'inherit' });
    break;
  default:
    console.log('Usage: npx universal-ota <init|doctor|configure|status|check|publish|rollback>');
}

