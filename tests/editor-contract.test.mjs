import test from 'node:test';
import assert from 'node:assert/strict';
import { editorPolicy, editableConfig, validateCustomization, assertSafeTree, mergeDefaults, safeUrl } from '../src/lib/editorContract.mjs';
const template = { allowedFonts: { english: ['lora'] } };
const policy = editorPolicy(template);
test('defaults are copied without overwriting saved customizations', () => {
  const defaults = { couple: { groomName: 'Default', brideName: 'Default' }, gallery: [] };
  const saved = mergeDefaults(defaults, { couple: { groomName: 'Saved' } });
  assert.equal(saved.couple.groomName, 'Saved'); assert.equal(defaults.couple.groomName, 'Default');
});
test('disabled, hidden and locked fields cannot appear in editable configuration', () => {
  const p = editorPolicy(template, { features: { photos: false }, lockedFields: ['name'], hiddenFields: ['message'] });
  assert.deepEqual(editableConfig([{ fields: [{ path: 'photo', type: 'image' }, { path: 'name', type: 'text' }, { path: 'message', type: 'textarea' }] }], p), []);
});
test('event IDs are stable and duplicates, invalid URLs and oversized collections are rejected', () => {
  assert.doesNotThrow(() => validateCustomization({ events: [{ id: 'haldi-1', name: 'Haldi', date: '2026-12-24', time: '09:30', map: 'https://maps.google.com/' }] }, policy));
  assert.throws(() => validateCustomization({ events: [{ id: 'a' }, { id: 'a' }] }, policy));
  assert.throws(() => validateCustomization({ events: [{ id: 'a', map: 'javascript:alert(1)' }] }, policy));
  assert.throws(() => validateCustomization({ contacts: Array.from({ length: 5 }, (_, i) => ({ id: String(i) })) }, policy));
});
test('symbols and styles must come from approved IDs', () => {
  assert.throws(() => validateCustomization({ symbol: '<svg onload=alert(1) />' }, policy));
  assert.throws(() => validateCustomization({ photoStyle: 'freeform-css' }, policy));
  assert.throws(() => validateCustomization({ arbitraryJSX: 'bad' }, policy));
});
test('temporary URLs, prototype pollution and arbitrary YouTube hosts are rejected', () => {
  assert.throws(() => assertSafeTree({ src: 'https://storage.test/object/sign/photo?token=secret' }));
  assert.throws(() => mergeDefaults({}, JSON.parse('{"__proto__":{"polluted":true}}')));
  assert.equal(safeUrl('https://youtube.com.attacker.test/watch?v=a', true), false);
  assert.equal(safeUrl('https://youtu.be/a', true), true);
});
