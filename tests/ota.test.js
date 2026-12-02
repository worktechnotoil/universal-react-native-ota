const test = require('node:test');
const assert = require('node:assert/strict');
const plugin = require('../plugin/index.js');

test('config plugin enables expo-updates and sets runtimeVersion', () => {
  const result = plugin({ name: 'TestApp', slug: 'test-app' }, { runtimeVersion: '2.0.0' });
  assert.equal(result.runtimeVersion, '2.0.0');
  assert.equal(result.updates.enabled, true);
  assert.equal(result.updates.checkAutomatically, 'ON_LOAD');
  assert.equal(result.updates.fallbackToCacheTimeout, 5000);
});

