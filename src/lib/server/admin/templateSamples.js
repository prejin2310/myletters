import "server-only";

import { FieldValue } from "firebase-admin/firestore";
import { getFirebaseAdminFirestore } from "@/lib/server/firebaseAdmin";
import { getSupabaseServerClient, getInvitationMediaBucket, getAudioLibraryBucket } from "@/lib/server/supabaseServer";
import { invitationTemplateRegistry, getInvitationTemplate } from "@/invitation-templates/registry";

const SAMPLE_COLLECTION = "templateSamples";
const TEXT_TYPES = new Set(["text", "textarea", "tel"]);
const CONTENT_TYPES = new Set(["text", "textarea", "date", "time", "tel", "url", "select", "checkbox", "image"]);

function clone(value) { return value === undefined ? undefined : JSON.parse(JSON.stringify(value)); }
function time(value) { return value?.toDate?.()?.toISOString?.() || (typeof value === "string" ? value : null); }
function get(object, path) { return path.split(".").reduce((value, key) => value?.[key], object); }
function set(object, path, value) {
  const keys = path.split("."); let target = object;
  keys.forEach((key, index) => { if (index === keys.length - 1) target[key] = value; else { const next = keys[index + 1]; target[key] ??= /^\d+$/.test(next) ? [] : {}; target = target[key]; } });
  return object;
}
function sections(templateId) { const config = getInvitationTemplate(templateId)?.editorConfig; return Array.isArray(config) ? config : config?.sections || []; }
export function sampleFields(templateId) { return sections(templateId).flatMap((section) => (section.fields || []).filter((field) => field.target !== "theme" && CONTENT_TYPES.has(field.type))); }
export function editableSampleSections(templateId) { return sections(templateId).map((section) => ({ ...section, fields: (section.fields || []).filter((field) => field.target !== "theme" && CONTENT_TYPES.has(field.type)) })).filter((section) => section.fields.length); }

function cleanImage(value, templateId) {
  if (value === null || value === "") return null;
  if (typeof value === "string") value = { src: value };
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Invalid image reference.");
  const path = typeof value.path === "string" ? value.path : "";
  const src = typeof value.src === "string" ? value.src : "";
  if (path && (!path.startsWith(`template-samples/${templateId}/`) || !path.endsWith(".webp") || path.includes(".."))) throw new Error("Invalid sample image path.");
  if (src && !src.startsWith("/") && !/^https:\/\//i.test(src)) throw new Error("Invalid sample image URL.");
  if (!path && !src) throw new Error("Invalid image reference.");
  return {
    ...(path ? { path } : {}), ...(src && !path ? { src: src.slice(0, 1000) } : {}),
    alt: typeof value.alt === "string" ? value.alt.trim().slice(0, 160) : "",
    ...(Number.isInteger(value.width) ? { width: value.width } : {}), ...(Number.isInteger(value.height) ? { height: value.height } : {}),
    ...(path ? { mimeType: "image/webp", size: Number(value.size) || 0 } : {})
  };
}

function cleanValue(field, value, templateId) {
  if (field.type === "image") { const image = cleanImage(value, templateId); if (field.required && !image) throw new Error(`${field.label} is required.`); return image; }
  if (field.type === "checkbox") { if (typeof value !== "boolean") throw new Error(`${field.label} must be true or false.`); return value; }
  if (typeof value !== "string") throw new Error(`${field.label} must be text.`);
  const result = value.trim(); const max = field.maxLength || (field.type === "textarea" ? 2000 : 500);
  if (result.length > max) throw new Error(`${field.label} is too long.`);
  if (field.required && !result) throw new Error(`${field.label} is required.`);
  if (field.type === "date" && result && !/^\d{4}-\d{2}-\d{2}$/.test(result) && !/^(?:[A-Za-z]+,\s*)?\d{1,2}\s+[A-Za-z]+\s+\d{4}$/.test(result)) throw new Error(`${field.label} must use the template's date format.`);
  if (field.type === "time" && result && !/^([01]\d|2[0-3]):[0-5]\d$/.test(result) && !/^\d{1,2}:\d{2}\s*(?:AM|PM)(?:\s+onwards)?$/i.test(result)) throw new Error(`${field.label} must use the template's time format.`);
  if (field.type === "url" && result) { try { const url = new globalThis.URL(result); if (!new Set(["http:", "https:"]).has(url.protocol)) throw new Error(); } catch { throw new Error(`${field.label} must be a valid web URL.`); } }
  if (field.type === "select" && result && !(field.options || []).some((option) => String(option.value) === result)) throw new Error(`${field.label} has an unsupported value.`);
  return result;
}

function assertOnlyAllowedShape(input, fields) {
  const terminals = new Map(fields.map((field) => [field.path, field.type]));
  function visit(value, path = "") {
    const terminal = terminals.get(path);
    if (terminal) {
      if (terminal === "image" && value && typeof value === "object") {
        const allowed = new Set(["path", "src", "alt", "width", "height", "mimeType", "size"]);
        if (Object.keys(value).some((key) => !allowed.has(key))) throw new Error(`Unsupported image property in ${path}.`);
      }
      return;
    }
    if (!value || typeof value !== "object") throw new Error(`Unsupported sample field: ${path || "content"}.`);
    for (const [key, child] of Object.entries(value)) {
      const next = path ? `${path}.${key}` : key;
      if (![...terminals.keys()].some((allowed) => allowed === next || allowed.startsWith(`${next}.`))) throw new Error(`Unsupported sample field: ${next}.`);
      visit(child, next);
    }
  }
  visit(input || {});
}

export function validateSampleContent(templateId, input, { requireRequired = true } = {}) {
  const fields = sampleFields(templateId);
  if (!fields.length) throw new Error("This template has no sample-data field configuration.");
  assertOnlyAllowedShape(input, fields);
  const output = {};
  for (const field of fields) {
    const value = get(input, field.path);
    if (value === undefined) { if (requireRequired && field.required) throw new Error(`${field.label} is required.`); continue; }
    set(output, field.path, cleanValue(field, value, templateId));
  }
  return output;
}

export function codeSampleDefaults(templateId) {
  const implementation = getInvitationTemplate(templateId); if (!implementation) return {};
  const output = {};
  for (const field of sampleFields(templateId)) { const value = get(implementation.defaultData, field.path); if (value !== undefined) set(output, field.path, clone(value)); }
  return output;
}

function sanitizeStoredContent(templateId, input) {
  const output = {};
  for (const field of sampleFields(templateId)) { const value = get(input, field.path); if (value === undefined) continue; try { set(output, field.path, cleanValue(field, value, templateId)); } catch { /* Invalid legacy values fall back to code defaults in demos. */ } }
  return output;
}

export function deriveSampleStatus(templateId, data, exists = true) {
  if (!exists) return "missing";
  try { validateSampleContent(templateId, data || {}, { requireRequired: true }); return "configured"; } catch { return "incomplete"; }
}

function mediaPaths(content) { const paths = new Set(); const walk = (value) => { if (Array.isArray(value)) value.forEach(walk); else if (value && typeof value === "object") { if (typeof value.path === "string") paths.add(value.path); Object.values(value).forEach(walk); } }; walk(content); return paths; }

async function signedContent(content) {
  const next = clone(content); const references = new Map(); const collect = (value) => { if (Array.isArray(value)) value.forEach(collect); else if (value && typeof value === "object") { if (value.path) references.set(value.path, value.mimeType); Object.values(value).forEach(collect); } }; collect(next); if (!references.size) return next;
  const signed = new Map(await Promise.all([...references].map(async ([path, mimeType]) => { const bucket = mimeType === "audio/mpeg" ? getAudioLibraryBucket() : getInvitationMediaBucket(); const { data } = await getSupabaseServerClient().storage.from(bucket).createSignedUrl(path, 900); return [path, data?.signedUrl || ""]; })));
  const walk = (value) => { if (Array.isArray(value)) value.forEach(walk); else if (value && typeof value === "object") { if (value.path && signed.get(value.path)) { if (value.mimeType === "audio/mpeg") value.url = signed.get(value.path); else value.src = signed.get(value.path); } Object.values(value).forEach(walk); } }; walk(next); return next;
}

export async function listAdminTemplateSamples() {
  const db = getFirebaseAdminFirestore(); const [templates, samples] = await Promise.all([db.collection("templates").get(), db.collection(SAMPLE_COLLECTION).get()]);
  const sampleMap = new Map(samples.docs.map((doc) => [doc.id, doc]));
  return templates.docs.map((doc) => { const data = doc.data(); const sample = sampleMap.get(doc.id); const sampleData = sample?.data() || {}; return { templateId: doc.id, name: data.name || doc.id, thumbnail: typeof data.thumbnail === "string" ? data.thumbnail : data.thumbnail?.url || null, active: Boolean(data.active), implementationExists: Boolean(invitationTemplateRegistry[doc.id]), status: sample && invitationTemplateRegistry[doc.id] ? deriveSampleStatus(doc.id, sampleData.content, true) : "missing", updatedAt: time(sampleData.updatedAt) }; }).sort((a, b) => a.name.localeCompare(b.name));
}

export async function getAdminTemplateSample(templateId) {
  const db = getFirebaseAdminFirestore(); const [templateSnap, sampleSnap] = await Promise.all([db.doc(`templates/${templateId}`).get(), db.doc(`${SAMPLE_COLLECTION}/${templateId}`).get()]);
  if (!templateSnap.exists) return null;
  const template = templateSnap.data(); const implementation = getInvitationTemplate(templateId); const stored = sampleSnap.data() || {}; const fallback = implementation ? codeSampleDefaults(templateId) : {};
  const content = sampleSnap.exists ? sanitizeStoredContent(templateId, stored.content || {}) : fallback;
  return { template: { templateId, name: template.name || templateId, thumbnail: typeof template.thumbnail === "string" ? template.thumbnail : template.thumbnail?.url || null, implementationExists: Boolean(implementation) }, content: await signedContent(content), defaults: await signedContent(fallback), sections: implementation ? editableSampleSections(templateId) : [], status: implementation ? deriveSampleStatus(templateId, stored.content, sampleSnap.exists) : "missing", updatedAt: time(stored.updatedAt) };
}

function changedKeys(templateId, before, after) { return sampleFields(templateId).filter((field) => JSON.stringify(get(before, field.path)) !== JSON.stringify(get(after, field.path))).map((field) => field.path); }
export async function saveTemplateSample({ templateId, input, adminUid, reset = false }) {
  if (!/^[a-z0-9][a-z0-9-]{1,79}$/.test(templateId)) throw new Error("Invalid template ID.");
  const db = getFirebaseAdminFirestore(); const templateSnap = await db.doc(`templates/${templateId}`).get();
  if (!templateSnap.exists) { const error = new Error("Template is not registered in Firebase."); error.code = "not-found"; throw error; }
  if (!getInvitationTemplate(templateId)) { const error = new Error("Template implementation is missing."); error.code = "implementation-missing"; throw error; }
  const content = validateSampleContent(templateId, input, { requireRequired: true }); const reference = db.doc(`${SAMPLE_COLLECTION}/${templateId}`); const currentSnap = await reference.get(); const current = currentSnap.data()?.content || {}; const changedFieldKeys = changedKeys(templateId, current, content); const oldPaths = mediaPaths(current); const newPaths = mediaPaths(content); const mediaChanged = [...oldPaths].some((path) => !newPaths.has(path)) || [...newPaths].some((path) => !oldPaths.has(path));
  const qaReference = db.doc(`templateQa/${templateId}`);
  await db.runTransaction(async (tx) => {
    const qaSnapshot = await tx.get(qaReference); const qaWasReady = qaSnapshot.data()?.status === "ready";
    tx.set(reference, { templateId, content, updatedAt: FieldValue.serverTimestamp(), updatedBy: adminUid, revision: FieldValue.increment(1), ...(currentSnap.exists ? {} : { createdAt: FieldValue.serverTimestamp() }) }, { merge: true });
    tx.set(db.collection("adminAudit").doc(), { adminUid, action: reset ? "template.sample.reset" : "template.sample.updated", targetType: "template", targetId: templateId, changedFieldKeys, timestamp: FieldValue.serverTimestamp() });
    if (mediaChanged) tx.set(db.collection("adminAudit").doc(), { adminUid, action: "template.sample.media_changed", targetType: "template", targetId: templateId, changedFieldKeys: changedFieldKeys.filter((path) => sampleFields(templateId).find((field) => field.path === path)?.type === "image"), timestamp: FieldValue.serverTimestamp() });
    tx.set(qaReference, { sampleStatus: "configured", sampleUpdatedAt: FieldValue.serverTimestamp(), ...(qaWasReady && (reset || changedFieldKeys.length) ? { status: "in_testing", approvedBy: null, approvedAt: null } : {}) }, { merge: true });
  });
  const obsolete = [...oldPaths].filter((path) => !newPaths.has(path) && path.startsWith(`template-samples/${templateId}/`) && path.endsWith(".webp"));
  // Sample assets may be referenced by saved invitation snapshots. Retain them;
  // storage cleanup must check all invitation references before deleting.
  return getAdminTemplateSample(templateId);
}

function deepMerge(base, patch) { if (Array.isArray(patch)) return clone(patch); if (!patch || typeof patch !== "object") return patch; const result = { ...(base && typeof base === "object" ? clone(base) : {}) }; for (const [key, value] of Object.entries(patch)) result[key] = value && typeof value === "object" && !Array.isArray(value) ? deepMerge(result[key], value) : clone(value); return result; }
export async function getDemoInvitation(templateId) {
  const implementation = getInvitationTemplate(templateId); if (!implementation) return null;
  // A public demo has complete code defaults. Firestore supplies optional
  // admin-managed samples, but must not make the deployed demo a 500 when a
  // server credential or a database connection is unavailable.
  let template = {}; let safeSample = {};
  try {
    const db = getFirebaseAdminFirestore();
    const [templateSnap, sampleSnap] = await Promise.all([db.doc(`templates/${templateId}`).get(), db.doc(`${SAMPLE_COLLECTION}/${templateId}`).get()]);
    if (templateSnap.exists) {
      template = templateSnap.data();
      safeSample = sampleSnap.exists ? sanitizeStoredContent(templateId, sampleSnap.data()?.content || {}) : {};
    }
  } catch (error) {
    console.error(`Unable to load demo overrides for template ${templateId}; using code defaults.`, error);
  }
  let invitation = deepMerge(implementation.defaultData, safeSample);
  const configuredTheme = template.defaultTheme || template.defaults?.theme || template.theme; if (configuredTheme && typeof configuredTheme === "object") invitation.theme = deepMerge(invitation.theme || {}, configuredTheme);
  const configuredMusic = template.defaultMusic || template.defaults?.music; if (configuredMusic && typeof configuredMusic === "object") invitation.music = deepMerge(invitation.music || {}, configuredMusic);
  try {
    return await signedContent(invitation);
  } catch (error) {
    console.error(`Unable to sign demo media for template ${templateId}; using unsigned defaults.`, error);
    return invitation;
  }
}

export function getSampleDocumentStatus(templateId, snapshot) { return snapshot?.exists ? deriveSampleStatus(templateId, snapshot.data()?.content, true) : "missing"; }
