// Persist IDs, never JSX, CSS, signed URLs or executable markup.
export const EDITOR_VERSION = 4;
export const PHOTO_STYLES = ['template', 'circle', 'square', 'rounded', 'portrait'];
export const SYMBOLS = [
  { id: 'none', label: 'No symbol' },
  { id: 'ganapathy', label: 'Ganapathy', src: '/templates/heritage-doorway/ganapathy.svg' },
  { id: 'om', label: 'Om', text: 'ॐ' },
  { id: 'cross', label: 'Cross', src: '/templates/heritage-doorway/cross.svg' },
  { id: 'floral', label: 'Floral motif', src: '/templates/botanical-monogram/eucalyptus-left.svg' }
];
export const FEATURES = ['text', 'style', 'photos', 'events', 'contacts', 'symbols', 'music', 'video', 'map', 'elements'];
export const readPath = (object, path) => path.split('.').reduce((value, key) => value?.[key], object);
export function mergeDefaults(base, patch) {
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) return patch ?? base;
  const result = { ...base };
  for (const [key, value] of Object.entries(patch)) {
    if (['__proto__', 'prototype', 'constructor'].includes(key)) throw new Error('Invalid property.');
    result[key] = value && typeof value === 'object' && !Array.isArray(value) ? mergeDefaults(base?.[key], value) : value;
  }
  return result;
}
export function editorPolicy(template, settings = {}) {
  const fonts = Object.values(template.allowedFonts || {}).flat();
  return {
    features: Object.fromEntries(FEATURES.map(key => [key, settings.features?.[key] !== false])),
    fonts: settings.fonts?.length ? settings.fonts.filter(id => fonts.includes(id)) : fonts,
    colors: settings.colors || [],
    symbols: (settings.symbols?.length ? settings.symbols : SYMBOLS.map(item => item.id)).filter(id => SYMBOLS.some(item => item.id === id)),
    photoStyles: (settings.photoStyles?.length ? settings.photoStyles : PHOTO_STYLES).filter(id => PHOTO_STYLES.includes(id)),
    lockedFields: settings.lockedFields || [], hiddenFields: settings.hiddenFields || [],
    maxEvents: Math.min(12, Math.max(0, settings.maxEvents ?? 8)),
    maxContacts: Math.min(12, Math.max(0, settings.maxContacts ?? 4)),
    maxGallery: Math.min(20, Math.max(0, settings.maxGallery ?? 10))
  };
}
export function fieldFeature(field) {
  if (field.target === 'theme') return 'style';
  if (field.type === 'image') return 'photos';
  if (/video/i.test(field.path)) return 'video';
  if (/map/i.test(field.path)) return 'map';
  if (/music/i.test(field.path)) return 'music';
  if (field.type === 'checkbox') return 'elements';
  return 'text';
}
export function editableConfig(config, policy) {
  return config.map(section => ({ ...section, fields: section.fields.filter(field => policy.features[fieldFeature(field)] && !policy.lockedFields.includes(field.path) && !policy.hiddenFields.includes(field.path)) })).filter(section => section.fields.length);
}
export function assertSafeTree(value, depth = 0) {
  if (depth > 14) throw new Error('Invitation data is too deeply nested.');
  if (typeof value === 'string' && value.length > 6000) throw new Error('Text is too long.');
  if (typeof value === 'number' && !Number.isFinite(value)) throw new Error('Invalid number.');
  if (value && typeof value === 'object') for (const [key, child] of Object.entries(value)) {
    if (['__proto__', 'prototype', 'constructor'].includes(key)) throw new Error('Invalid property.');
    if (typeof child === 'string' && /(?:token=|\/object\/sign\/)/i.test(child)) throw new Error('Temporary media URLs cannot be saved.');
    assertSafeTree(child, depth + 1);
  }
}
export function safeUrl(value, youtube = false) {
  if (!value) return true;
  try { const url = new globalThis.URL(value); return url.protocol === 'https:' && (!youtube || ['youtube.com', 'www.youtube.com', 'youtu.be', 'm.youtube.com'].includes(url.hostname)); } catch { return false; }
}
export function validateCustomization(v = {}, policy) {
  const allowed = ['events', 'contacts', 'photoMode', 'photoStyle', 'bridePhoto', 'groomPhoto', 'nameOrder', 'symbol', 'symbolColor', 'hidden', 'optionalText', 'mapMode'];
  if (Object.keys(v).some(key => !allowed.includes(key))) throw new Error('Unsupported customization.');
  for (const [key, max] of [['events', policy.maxEvents], ['contacts', policy.maxContacts]]) {
    if (v[key] !== undefined && (!Array.isArray(v[key]) || v[key].length > max)) throw new Error(`Too many ${key}.`);
    const ids = new Set();
    for (const item of v[key] || []) {
      if (!item || !/^[a-zA-Z0-9_-]{1,80}$/.test(item.id) || ids.has(item.id)) throw new Error('Invalid or duplicate element ID.');
      ids.add(item.id);
      const keys = key === 'events' ? ['id', 'name', 'date', 'time', 'venue', 'map', 'notes'] : ['id', 'name', 'relationship', 'phone', 'whatsapp'];
      if (Object.keys(item).some(k => !keys.includes(k)) || Object.values(item).some(value => typeof value !== 'string' || value.length > 400)) throw new Error(`Invalid ${key} details.`);
      if (key === 'events' && (!safeUrl(item.map) || (item.date && !/^\d{4}-\d{2}-\d{2}$/.test(item.date)) || (item.time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(item.time)))) throw new Error('Invalid event date, time or map.');
      if (key === 'contacts' && [item.phone, item.whatsapp].some(phone => phone && !/^\+?[\d ()-]{5,25}$/.test(phone))) throw new Error('Invalid contact number.');
    }
  }
  for (const [key, options] of [['photoMode', ['couple', 'separate']], ['photoStyle', policy.photoStyles], ['nameOrder', ['groom-first', 'bride-first']], ['symbol', policy.symbols], ['mapMode', ['button', 'card']]]) if (v[key] !== undefined && !options.includes(v[key])) throw new Error(`Unsupported ${key}.`);
  if (v.symbolColor && !/^#[\da-f]{6}$/i.test(v.symbolColor)) throw new Error('Invalid symbol color.');
  if (v.optionalText !== undefined && (typeof v.optionalText !== 'string' || v.optionalText.length > 600)) throw new Error('Optional text is too long.');
  if (v.hidden !== undefined && (!Array.isArray(v.hidden) || v.hidden.length > 80 || v.hidden.some(id => typeof id !== 'string'))) throw new Error('Invalid element visibility.');
}
