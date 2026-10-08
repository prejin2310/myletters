import "server-only";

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
  const fields = implementation.editorConfig?.sections?.flatMap((section) => section.fields || []) || [];
  const labels = [["music", "Music"], ["gallery", "Gallery"], ["video", "Video"], ["map", "Map"], ["calendar", "Calendar"], ["blessing", "Blessing"]];
  const source = JSON.stringify(fields).toLowerCase();
  return { capabilities: labels.filter(([key]) => source.includes(key)).map(([, label]) => label), languages: Object.keys(implementation.allowedFonts || {}).map((name) => name.charAt(0).toUpperCase() + name.slice(1)) };
}

export async function listAdminTemplates({ activeOnly = true } = {}) {
  let query = getFirebaseAdminFirestore().collection("templates");
  if (activeOnly) query = query.where("active", "==", true);
  const snapshot = await query.get();
  return snapshot.docs.map((document) => serialize(document.id, document.data())).sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
}

export async function getAdminTemplate(templateId) {
  const snapshot = await getFirebaseAdminFirestore().doc(`templates/${templateId}`).get();
  if (!snapshot.exists) return null;
  const template = serialize(templateId, snapshot.data());
  return { ...template, ...getTemplateCapabilities(templateId) };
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
  const patch = validatePatch(input); const db = getFirebaseAdminFirestore(); const reference = db.doc(`templates/${templateId}`); const current = await reference.get();
  if (!current.exists) { const error = new Error("Template is not registered in Firebase."); error.code = "not-registered"; throw error; }
  await db.runTransaction(async (transaction) => { transaction.set(reference, { ...patch, visibility: patch.active ? "published" : "hidden", updatedAt: FieldValue.serverTimestamp(), updatedBy: adminUid, ...(current.exists ? {} : { createdAt: FieldValue.serverTimestamp() }) }, { merge: true }); transaction.set(db.collection("adminAudit").doc(), { adminUid, action: current.exists ? "template.catalog.updated" : "template.catalog.created", targetType: "template", targetId: templateId, timestamp: FieldValue.serverTimestamp() }); });
  return getAdminTemplate(templateId);
}
