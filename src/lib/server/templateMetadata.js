import "server-only";

import { getFirebaseAdminFirestore } from "@/lib/server/firebaseAdmin";
import { getInvitationTemplate } from "@/invitation-templates/registry";
import { templates as catalogTemplates } from "@/invitation-templates/catalog";
import { getTemplateQa } from "@/lib/server/admin/templateQa";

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
  const [snapshot, ready] = await Promise.all([query.get(), publicOnly ? firestore.collection("templateQa").where("status", "==", "ready").get() : Promise.resolve(null)]);
  const readyIds = ready ? new Set(ready.docs.map((item) => item.id)) : null;
  const items = snapshot.docs.map((item) => serialize(item)).filter((item) => getInvitationTemplate(item.templateId) && (!readyIds || readyIds.has(item.templateId)));
  const eligible = publicOnly ? await Promise.all(items.map(async (item) => ((await getTemplateQa(item.templateId))?.status === "ready" ? item : null))) : items;
  return eligible.filter(Boolean).sort((a, b) => (a.sortOrder - b.sortOrder) || a.name.localeCompare(b.name));
}

export async function getTemplateMetadata(templateId, { publicOnly = false } = {}) {
  if (!getInvitationTemplate(templateId)) return null;
  const snapshot = await getFirebaseAdminFirestore().doc(`templates/${templateId}`).get();
  if (!snapshot.exists) return null;
  const result = serialize(snapshot);
  if (publicOnly && !result.active) return null;
  if (publicOnly && (await getTemplateQa(templateId))?.status !== "ready") return null;
  return result;
}
