import "server-only";
import { assertSafeTree, FEATURES, PHOTO_STYLES, SYMBOLS } from "@/lib/editorContract.mjs";

import { FieldValue } from "firebase-admin/firestore";
import { getFirebaseAdminFirestore } from "@/lib/server/firebaseAdmin";
import { invitationTemplateRegistry } from "@/invitation-templates/registry";
import { eventCategories, templates as codeCatalog } from "@/invitation-templates/catalog";

const MAX_PRICE = 100000;
const ALLOWED_CATEGORIES = new Set(eventCategories.filter((item) => item.slug !== "all").map((item) => item.name));
const ALLOWED_FIELDS = ["name", "description", "category", "styleTags", "discoveryTags", "price", "compareAtPrice", "active", "featured", "isNew", "sortOrder", "adminNotes"];

function fallback(templateId) {
  const item = codeCatalog.find((template) => template.id === templateId) || {};
  return { templateId, name: item.name || templateId, description: item.description || "", category: item.category || "Other", styleTags: item.style ? [item.style] : [], discoveryTags: [], price: 1200, compareAtPrice: null, active: Boolean(item.isActive), featured: false, isNew: Boolean(item.isNew), sortOrder: item.releaseOrder || 999, adminNotes: "", thumbnail: item.thumbnail || null, configured: false, implementationExists: Boolean(invitationTemplateRegistry[templateId]) };
}

function serialize(templateId, data = {}) {
  const base = fallback(templateId);
  return { ...base, ...data, templateId, configured: Boolean(data.createdAt), implementationExists: Boolean(invitationTemplateRegistry[templateId]), updatedAt: data.updatedAt?.toDate?.()?.toISOString?.() || null, createdAt: data.createdAt?.toDate?.()?.toISOString?.() || null };
}

export function getTemplateCapabilities(templateId) {
  const implementation = invitationTemplateRegistry[templateId];
  if (!implementation) return { capabilities: [], languages: [] };
  const config = implementation.editorConfig; const fields = (Array.isArray(config) ? config : config?.sections || []).flatMap((section) => section.fields || []);
  const labels = [["music", "Music"], ["gallery", "Gallery"], ["video", "Video"], ["map", "Map"], ["calendar", "Calendar"], ["blessing", "Blessing"]];
  const source = JSON.stringify(fields).toLowerCase();
  return { capabilities: labels.filter(([key]) => source.includes(key)).map(([, label]) => label), languages: Object.keys(implementation.allowedFonts || {}).map((name) => name.charAt(0).toUpperCase() + name.slice(1)) };
}

export async function listAdminTemplates({ activeOnly = true } = {}) {
  try {
    let query = getFirebaseAdminFirestore().collection("templates");
    if (activeOnly) query = query.where("active", "==", true);
    const snapshot = await query.get();
    return snapshot.docs.map((document) => ({ ...serialize(document.id, document.data()), firebaseAvailable: true })).sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
  } catch (error) {
    console.error("Unable to load Firebase template metadata; using code catalog.", error);
    return codeCatalog.filter((template) => !activeOnly || template.isActive).map((template) => ({ ...fallback(template.id), ...getTemplateCapabilities(template.id), firebaseAvailable: false })).sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
  }
}

export async function getAdminTemplate(templateId) {
  if (!invitationTemplateRegistry[templateId]) return null;
  try {
    const snapshot = await getFirebaseAdminFirestore().doc(`templates/${templateId}`).get();
    if (!snapshot.exists) return null;
    const template = serialize(templateId, snapshot.data());
    return { ...template, ...getTemplateCapabilities(templateId), firebaseAvailable: true };
  } catch (error) {
    console.error(`Unable to load Firebase metadata for template ${templateId}; using code catalog.`, error);
    return { ...fallback(templateId), ...getTemplateCapabilities(templateId), firebaseAvailable: false };
  }
}

function string(value, max) { return typeof value === "string" ? value.trim().slice(0, max) : ""; }
function tags(value) { return Array.isArray(value) ? [...new Set(value.map((item) => string(item, 40).toLowerCase()).filter(Boolean))].slice(0, 12) : []; }

function validatePatch(input) {
  const name = string(input.name, 80); const description = string(input.description, 400); const category = string(input.category, 60); const price = Number(input.price); const compareAtPrice = input.compareAtPrice === "" || input.compareAtPrice === null ? null : Number(input.compareAtPrice); const sortOrder = Number(input.sortOrder);
  if (!name || !Number.isInteger(price) || price < 0 || price > MAX_PRICE || !Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 9999) throw new Error("Invalid catalog values.");
  if (category && !ALLOWED_CATEGORIES.has(category)) throw new Error("Invalid category.");
  if (compareAtPrice !== null && (!Number.isInteger(compareAtPrice) || compareAtPrice <= price || compareAtPrice > MAX_PRICE)) throw new Error("Compare-at price must be greater than the selling price.");
  return { name, description, category: category || "Other", styleTags: tags(input.styleTags), discoveryTags: tags(input.discoveryTags), price, compareAtPrice, active: Boolean(input.active), featured: Boolean(input.featured), isNew: Boolean(input.isNew), sortOrder, adminNotes: string(input.adminNotes, 1000) };
}

export async function saveAdminTemplate({ templateId, input, adminUid }) {
  if (!invitationTemplateRegistry[templateId]) { const error = new Error("Template implementation is missing."); error.code = "implementation-missing"; throw error; }
  const patch = validatePatch(input);
  if (input.editorSettings) {
    const settings = input.editorSettings; assertSafeTree(settings);
    const allowed = [...FEATURES];
    if (Object.entries(settings.features || {}).some(([key, value]) => !allowed.includes(key) || typeof value !== "boolean")) throw new Error("Invalid feature permissions.");
    const fonts = Object.values(invitationTemplateRegistry[templateId].allowedFonts || {}).flat();
    for (const [key, choices] of [["fonts", fonts], ["photoStyles", PHOTO_STYLES], ["symbols", SYMBOLS.map(item => item.id)]]) if (settings[key] && (!Array.isArray(settings[key]) || settings[key].some(id => !choices.includes(id)))) throw new Error(`Invalid ${key}.`);
    if (settings.colors && (!Array.isArray(settings.colors) || settings.colors.some(color => !/^#[a-f0-9]{6}$/i.test(color)))) throw new Error("Invalid colors.");
    for (const key of ["lockedFields", "hiddenFields"]) if (settings[key] && (!Array.isArray(settings[key]) || settings[key].some(path => typeof path !== "string" || !/^[a-zA-Z0-9_.-]+$/.test(path)))) throw new Error("Invalid field restrictions.");
    for (const key of ["maxEvents", "maxContacts", "maxGallery"]) if (settings[key] !== undefined && (!Number.isInteger(settings[key]) || settings[key] < 0 || settings[key] > (key === "maxGallery" ? 20 : 12))) throw new Error("Invalid collection limit.");
    patch.editorSettings = settings;
  } const db = getFirebaseAdminFirestore(); const reference = db.doc(`templates/${templateId}`); const current = await reference.get();
  if (!current.exists) { const error = new Error("Template is not registered in Firebase."); error.code = "not-registered"; throw error; }
  const musicId = string(input.defaultMusicTrackId, 100); let defaultMusic = null;
  if (musicId) { const audio = await db.doc(`audioLibrary/${musicId}`).get(); const data = audio.data(); if (!audio.exists || !data.active || !data.commercialUseAllowed || data.status === "deleted") throw new Error("Select an active, commercially licensed track."); defaultMusic = { enabled: true, source: "library", trackId: audio.id, path: data.path, name: data.name, mimeType: "audio/mpeg" }; }
  await db.runTransaction(async (transaction) => { transaction.set(reference, { ...patch, defaultMusic, visibility: patch.active ? "published" : "hidden", updatedAt: FieldValue.serverTimestamp(), updatedBy: adminUid, ...(current.exists ? {} : { createdAt: FieldValue.serverTimestamp() }) }, { merge: true }); transaction.set(db.collection("adminAudit").doc(), { adminUid, action: current.exists ? "template.catalog.updated" : "template.catalog.created", targetType: "template", targetId: templateId, timestamp: FieldValue.serverTimestamp() }); });
  return getAdminTemplate(templateId);
}

export async function saveTemplateDefaultMusic({ templateId, trackId, adminUid }) {
  const db = getFirebaseAdminFirestore(); const template = db.doc(`templates/${templateId}`); const current = await template.get();
  if (!current.exists || !getTemplateCapabilities(templateId).capabilities.includes("Music")) throw new Error("Template does not support music.");
  let defaultMusic = null;
  if (trackId) { const audio = await db.doc(`audioLibrary/${string(trackId, 100)}`).get(); const data = audio.data(); if (!audio.exists || !data.active || !data.commercialUseAllowed || data.status === "deleted") throw new Error("Select an active, commercially licensed track."); defaultMusic = { enabled: true, source: "library", trackId: audio.id, path: data.path, name: data.name, mimeType: "audio/mpeg" }; }
  const batch = db.batch(); batch.update(template, { defaultMusic, updatedAt: FieldValue.serverTimestamp(), updatedBy: adminUid }); batch.set(db.collection("adminAudit").doc(), { adminUid, action: "template.default_music.updated", targetType: "template", targetId: templateId, trackId: defaultMusic?.trackId || null, timestamp: FieldValue.serverTimestamp() }); await batch.commit();
}
