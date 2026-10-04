import "server-only";

import { getFirebaseAdminFirestore } from "@/lib/server/firebaseAdmin";
import { getInvitationTemplate } from "@/invitation-templates/registry";
import { templates as catalogTemplates, eventCategories } from "@/invitation-templates/catalog";

export const TEMPLATE_CATEGORIES = eventCategories.filter((item) => item.slug !== "all").map((item) => item.name);
export const TEMPLATE_STYLES = ["Cinematic", "Traditional", "Kerala", "South Indian", "Heritage", "Botanical", "Watercolor", "Christian", "Nikah", "Minimal", "Luxury", "Modern"];

function fallback(templateId) {
  const item = catalogTemplates.find((template) => template.id === templateId) || {};
  return {
    templateId,
    name: item.name || templateId,
    description: item.description || "",
    price: 1200,
    category: item.category || "Other",
    tags: [item.style].filter(Boolean),
    thumbnail: item.thumbnail ? { url: item.thumbnail } : null,
    featured: false,
    visibility: "draft",
    sortOrder: item.releaseOrder || 999,
    configured: false
  };
}

function serialize(snapshot) {
  const data = snapshot.data() || {};
  return { ...fallback(snapshot.id), ...data, templateId: snapshot.id, configured: true,
    createdAt: data.createdAt?.toDate?.()?.toISOString?.() || data.createdAt || null,
    updatedAt: data.updatedAt?.toDate?.()?.toISOString?.() || data.updatedAt || null };
}

export async function listTemplateMetadata({ publicOnly = false } = {}) {
  const firestore = getFirebaseAdminFirestore();
  const snapshot = await firestore.collection("templates").get();
  const configured = new Map(snapshot.docs.map((item) => [item.id, serialize(item)]));
  const all = Object.keys((await import("@/invitation-templates/registry")).invitationTemplateRegistry).map((templateId) => configured.get(templateId) || fallback(templateId));
  return all.filter((item) => !publicOnly || item.visibility === "published").sort((a, b) => (a.sortOrder - b.sortOrder) || a.name.localeCompare(b.name));
}

export async function getTemplateMetadata(templateId, { publicOnly = false } = {}) {
  if (!getInvitationTemplate(templateId)) return null;
  const snapshot = await getFirebaseAdminFirestore().doc(`templates/${templateId}`).get();
  const result = snapshot.exists ? serialize(snapshot) : fallback(templateId);
  if (publicOnly && result.visibility !== "published") return null;
  return result;
}

export function normalizeTemplateInput(templateId, input, previous = {}) {
  const price = Number(input.price);
  const category = String(input.category || "Other").trim();
  const tags = [...new Set((Array.isArray(input.tags) ? input.tags : []).map((tag) => String(tag).trim()).filter(Boolean).map((tag) => tag.replace(/\b\w/g, (letter) => letter.toUpperCase())))];
  if (!getInvitationTemplate(templateId)) throw new Error("Unknown template.");
  if (!Number.isInteger(price) || price < 0) throw new Error("Price must be a whole number greater than or equal to zero.");
  if (!TEMPLATE_CATEGORIES.includes(category)) throw new Error("Choose a valid category.");
  if (!["draft", "published", "hidden"].includes(input.visibility)) throw new Error("Choose a valid visibility.");
  return { templateId, name: String(input.name || "").trim().slice(0, 120), description: String(input.description || "").trim().slice(0, 500), price, category, tags, featured: Boolean(input.featured), visibility: input.visibility, sortOrder: Number.isFinite(Number(input.sortOrder)) ? Math.max(0, Math.trunc(Number(input.sortOrder))) : 999, ...(input.thumbnail === undefined ? { thumbnail: previous.thumbnail || null } : { thumbnail: input.thumbnail || null }) };
}
