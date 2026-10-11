import "server-only";

import { getFirebaseAdminFirestore } from "@/lib/server/firebaseAdmin";
import { getInvitationTemplate } from "@/invitation-templates/registry";
import { templates as catalogTemplates } from "@/invitation-templates/catalog";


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
  let query = firestore.collection("templates");
  if (publicOnly) query = query.where("active", "==", true);
  const snapshot = await query.get();
  const configured = snapshot.docs.map(serialize).filter(item => getInvitationTemplate(item.templateId));
  // The code manifest is the source of truth for shipped templates. Metadata
  // may be added later by admin, so do not hide a released template simply
  // because its optional catalog document has not yet been seeded.
  const ids = new Set(configured.map(item => item.templateId));
  const codeFallbacks = catalogTemplates
    .filter(item => !ids.has(item.id) && (!publicOnly || item.isActive))
    .map(item => ({ ...fallback(item.id), active: Boolean(item.isActive), visibility: item.isActive ? "published" : "hidden" }));
  return [...configured, ...codeFallbacks].sort((a, b) => (a.sortOrder - b.sortOrder) || a.name.localeCompare(b.name));
}

export async function getTemplateMetadata(templateId, { publicOnly = false } = {}) {
  if (!getInvitationTemplate(templateId)) return null;
  const snapshot = await getFirebaseAdminFirestore().doc(`templates/${templateId}`).get();
  if (!snapshot.exists) {
    const fallbackResult = { ...fallback(templateId), active: Boolean(catalogTemplates.find(item => item.id === templateId)?.isActive), visibility: "published" };
    return publicOnly && !fallbackResult.active ? null : fallbackResult;
  }
  const result = serialize(snapshot);
  if (publicOnly && !result.active) return null;
  return result;
}
