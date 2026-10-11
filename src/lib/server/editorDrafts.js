import 'server-only';
import { FieldValue } from 'firebase-admin/firestore';
import { getFirebaseAdminFirestore } from './firebaseAdmin';
import { getInvitationTemplate } from '@/invitation-templates/registry';
import { assertSafeTree, editorPolicy, editableConfig, mergeDefaults, safeUrl, validateCustomization } from '@/lib/editorContract.mjs';
import { getActiveDraftLimit } from '@/lib/server/draftPolicy';

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function validateChanges(next, old, fields, path = '') {
  if (same(next, old)) return;
  const field = fields.find(item => item.path === path);
  if (field) {
    if (field.type === 'image') { validateImage(next, old); return; }
    if (field.type === 'checkbox') { if (typeof next !== 'boolean') throw new Error(`${field.label} must be on or off.`); return; }
    if (field.type === 'range') { if (typeof next !== 'number' || next < field.min || next > field.max) throw new Error(`${field.label} is out of range.`); return; }
    if (typeof next !== 'string' || next.length > (field.maxLength || 2000)) throw new Error(`Invalid ${field.label}.`);
    if (field.required && !next.trim()) throw new Error(`${field.label} is required.`);
    if (field.type === 'url' && !safeUrl(next, /video/i.test(path))) throw new Error(`Invalid ${field.label} URL.`);
    if (field.type === 'select' && !field.options.some(option => String(option.value) === next)) throw new Error(`Invalid ${field.label} choice.`);
    return;
  }
  if (!next || typeof next !== 'object') throw new Error(`This field is locked: ${path}`);
  for (const key of new Set([...Object.keys(next), ...Object.keys(old || {})])) validateChanges(next[key], old?.[key], fields, path ? `${path}.${key}` : key);
}
function validateImage(value, old) {
  if (value && old && value.src && value.src === old.src && !value.path && Object.keys(value).every(key => ["src", "alt", "position"].includes(key))) return;
  if (value === null || value === '') return;
  if (!value || typeof value !== 'object' || Array.isArray(value) || !value.path || value.mimeType !== 'image/webp' || Object.keys(value).some(key => !['path', 'mimeType', 'width', 'height', 'size', 'alt', 'position'].includes(key))) throw new Error('Choose a photo using the secure uploader.');
}
function validateMedia(value, old, uid, id) {
  if (same(value, old)) return;
  if (Array.isArray(value)) { value.forEach((item, index) => validateMedia(item, old?.[index], uid, id)); return; }
  if (!value || typeof value !== 'object') return;
  if (value.path && value.mimeType !== 'audio/mpeg') {
    if (typeof value.path !== 'string' || !value.path.startsWith(`${uid}/${id}/`) || value.path.includes('..') || !value.path.endsWith('.webp') || value.mimeType !== 'image/webp' || value.src || value.url) throw new Error('Invalid private media reference.');
    if (value.position && (Math.abs(Number(value.position.x || 0)) > 50 || Math.abs(Number(value.position.y || 0)) > 50 || Number(value.position.zoom) < 1 || Number(value.position.zoom) > 2)) throw new Error('Invalid photo crop.');
  }
  for (const [key, child] of Object.entries(value)) validateMedia(child, old?.[key], uid, id);
}
export async function saveEditorDraft(uid, id, content, theme) {
  if (!/^[\w-]+$/.test(id)) throw new Error('Invalid invitation ID.');
  assertSafeTree({ content, theme });
  if (!content || !theme || Array.isArray(content) || Array.isArray(theme) || JSON.stringify({ content, theme }).length > 200000) throw new Error('Invalid invitation data.');
  const db = getFirebaseAdminFirestore();
  return db.runTransaction(async tx => {
    const ref = db.doc(`invitations/${id}`); const snap = await tx.get(ref); const old = snap.data();
    if (!old || old.ownerId !== uid || old.status !== 'draft') throw new Error('This draft cannot be edited.');
    const template = getInvitationTemplate(old.templateId); if (!template) throw new Error('Template unavailable.');
    const metadata = await tx.get(db.doc(`templates/${old.templateId}`));
    const policy = editorPolicy(template, metadata.data()?.editorSettings);
    const fields = editableConfig(template.editorConfig, policy).flatMap(section => section.fields);
    const { editorV4: v = {}, music, ...rest } = content;
    const { editorV4: oldV = {}, music: oldMusic, ...oldRest } = old.content || {};
    validateChanges(rest, oldRest, fields.filter(field => field.target !== 'theme'));
    const validationPolicy = { ...policy };
    // Restrictions affect new choices without invalidating previously saved choices.
    for (const [key, limit] of [['events', 'maxEvents'], ['contacts', 'maxContacts']]) if (same(v[key], oldV[key])) validationPolicy[limit] = Math.max(policy[limit], v[key]?.length || 0);
    for (const [key, list] of [['symbol', 'symbols'], ['photoStyle', 'photoStyles']]) if (same(v[key], oldV[key]) && v[key]) validationPolicy[list] = [...policy[list], v[key]];
    validateCustomization(v, validationPolicy);
    for (const key of ['bridePhoto', 'groomPhoto']) if (!same(v[key], oldV[key])) validateImage(v[key]);
    const features = { events: 'events', contacts: 'contacts', photoMode: 'photos', photoStyle: 'photos', bridePhoto: 'photos', groomPhoto: 'photos', nameOrder: 'text', symbol: 'symbols', symbolColor: 'symbols', hidden: 'elements', optionalText: 'elements', mapMode: 'map' };
    for (const key of Object.keys(features)) if (!same(v[key], oldV[key]) && (!policy.features[features[key]] || policy.lockedFields.includes(`editorV4.${key}`) || policy.hiddenFields.includes(`editorV4.${key}`))) throw new Error(`${features[key]} customization is disabled.`);
    const optional = template.editorConfig.flatMap(section => section.fields).filter(field => !field.required && ['text', 'textarea', 'image'].includes(field.type)).map(field => field.previewTarget).filter(Boolean);
    if ((v.hidden || []).some(target => !optional.includes(target) || template.editorConfig.flatMap(s => s.fields).some(f => f.required && f.previewTarget === target))) throw new Error('A structural element cannot be hidden.');
    const themeFields = [...fields.filter(f => f.target === 'theme'), ...(policy.features.style ? [
      { path: 'fontId', label: 'Font', type: 'select', options: policy.fonts.map(value => ({ value })) },
      { path: 'text', label: 'Text color', type: 'text', maxLength: 7 },
      { path: 'accent', label: 'Accent color', type: 'text', maxLength: 7 },
      { path: 'fontSize', label: 'Font size', type: 'range', min: 80, max: 120 },
      { path: 'alignment', label: 'Alignment', type: 'select', options: ['left', 'center', 'right'].map(value => ({ value })) }
    ] : [])];
    const oldTheme = { ...(old.content?.theme || {}), ...(old.theme || {}) };
    validateChanges(theme, oldTheme, themeFields.filter(field => !policy.lockedFields.includes(field.path) && !policy.hiddenFields.includes(field.path)));
    for (const key of ['text', 'accent']) if (!same(theme[key], oldTheme[key]) && (!/^#[\da-f]{6}$/i.test(theme[key]) || (policy.colors.length && !policy.colors.includes(theme[key])))) throw new Error('Select an approved color.');
    validateMedia(content, old.content, uid, id);
    if (!same(music, oldMusic)) {
      if (!policy.features.music || !music || !['manual', 'autoplay'].includes(music.playback || 'manual')) throw new Error('Invalid music settings.');
      if (music.trackId) {
        if (!/^[\w-]+$/.test(music.trackId)) throw new Error('Invalid track.');
        const track = await tx.get(db.doc(`audioLibrary/${music.trackId}`)); const data = track.data();
        if (!data || ((!data.active || !data.commercialUseAllowed || data.status === 'deleted') && music.trackId !== oldMusic?.trackId) || music.path !== data.path) throw new Error('Select an available Audio Library track.');
      } else if (music.path || music.enabled) throw new Error('Select a music track.');
      if (music.url || Object.keys(music).some(key => !['enabled', 'source', 'trackId', 'path', 'name', 'mimeType', 'playback', 'url'].includes(key))) throw new Error('Invalid music reference.');
    }
    const gallery = content.gallery || [];
    if (gallery.length > policy.maxGallery && !same(gallery, old.content?.gallery)) throw new Error('Gallery limit exceeded.');
    if (same(content, old.content) && same(theme, old.theme || {})) return;
    tx.update(ref, { content, theme, editorVersion: 4, updatedAt: FieldValue.serverTimestamp(), lastActiveAt: FieldValue.serverTimestamp() });
  });
}

export async function createEditorDraft(uid, templateId) {
  const template = getInvitationTemplate(templateId); if (!template) throw new Error('Template unavailable.');
  const db = getFirebaseAdminFirestore(); const id = `${uid}_${templateId}`;
  await db.runTransaction(async tx => {
    const ref = db.doc(`invitations/${id}`); const existing = await tx.get(ref); if (existing.exists) return;
    const meta = await tx.get(db.doc(`templates/${templateId}`));
    // The code registry is the availability source for shipped editor
    // templates. Legacy catalog records can have an old `active: false` value
    // even while their card is available in the current catalog; that flag
    // must not make every editor route return a 400.
    const drafts = await tx.get(db.collection('invitations').where('ownerId', '==', uid).where('status', '==', 'draft'));
    const draftLimit = await getActiveDraftLimit();
    if (drafts.size >= draftLimit) { const error = new Error('You have reached the active draft limit.'); error.code = 'draft-limit'; error.limit = draftLimit; throw error; }
    const sample = await tx.get(db.doc(`templateSamples/${templateId}`));
    const content = mergeDefaults(template.defaultData, sample.data()?.content || {});
    if (meta.data().defaultMusic) content.music = { ...meta.data().defaultMusic, playback: 'manual' };
    assertSafeTree(content);
    tx.set(ref, { ownerId: uid, templateId, status: 'draft', content, theme: content.theme || {}, editorVersion: 4, templateDefaultSnapshot: { content, editorSettings: meta.data().editorSettings || {} }, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp(), lastActiveAt: FieldValue.serverTimestamp() });
  });
  return id;
}
