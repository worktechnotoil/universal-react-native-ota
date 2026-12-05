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

