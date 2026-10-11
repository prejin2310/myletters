import "server-only";

import { FieldValue } from "firebase-admin/firestore";
import { getFirebaseAdminFirestore } from "@/lib/server/firebaseAdmin";
import { getAdminTemplate } from "@/lib/server/admin/templates";
import { getInvitationTemplate } from "@/invitation-templates/registry";
import { getSampleDocumentStatus } from "@/lib/server/admin/templateSamples";

export const QA_RESULTS = new Set(["not_tested", "pass", "fail", "not_applicable"]);
export const QA_STATUSES = new Set(["not_tested", "in_testing", "issues_found", "ready"]);

const core = [
  ["mobile_360", "Mobile & Layout", "360px viewport"], ["mobile_390", "Mobile & Layout", "390px viewport"], ["mobile_430", "Mobile & Layout", "430px viewport"], ["no_overflow", "Mobile & Layout", "No horizontal overflow"], ["readable_text", "Mobile & Layout", "Text remains readable"],
  ["fixed_stage", "Cinematic Scene Navigation", "Fixed-screen invitation stage"], ["scene_swipe", "Cinematic Scene Navigation", "Swipe up/down changes scenes"], ["scene_wheel", "Cinematic Scene Navigation", "Mouse wheel changes scenes"], ["transition_lock", "Cinematic Scene Navigation", "Transition lock prevents accidental skipping"], ["reduced_motion", "Cinematic Scene Navigation", "Reduced-motion behavior works"],
  ["english", "Typography & Languages", "English text"], ["long_names", "Typography & Languages", "Long couple names"], ["long_venue", "Typography & Languages", "Long venue names"], ["font_load", "Typography & Languages", "Default fonts load correctly"],
  ["default_colors", "Template Appearance", "Default colors render correctly"], ["default_fonts", "Template Appearance", "Default fonts render correctly"], ["assets_load", "Template Appearance", "Decorative assets load"], ["no_broken_images", "Template Appearance", "No broken image references"],
  ["editor_opens", "Editor & Customer Experience", "Template opens in editor"], ["editor_preview", "Editor & Customer Experience", "Editing updates live preview"], ["save_draft", "Editor & Customer Experience", "Save Draft works"], ["defaults_initialize", "Editor & Customer Experience", "Template defaults initialize new invitations"],
  ["thumbnail", "Marketplace & Assets", "Thumbnail available"], ["sample_data", "Marketplace & Assets", "Required sample data is configured"], ["demo", "Marketplace & Assets", "Demo opens successfully"], ["required_assets", "Marketplace & Assets", "Required assets available"],
  ["published_renderer", "Publishing Readiness", "Published renderer works"], ["no_admin_leak", "Publishing Readiness", "No admin/editor controls leak into published mode"], ["private_data", "Publishing Readiness", "Private customer data is not exposed"]
];
const featureChecks = { music: ["music", "Music play/pause"], gallery: ["gallery", "Gallery works"], video: ["youtube", "YouTube video works"], map: ["map", "Maps link works"], calendar: ["calendar", "Add to Calendar works"], blessing: ["blessing", "Blessing/symbol display works"] };

function lowerFields(template) { const config = getInvitationTemplate(template?.templateId)?.editorConfig; return JSON.stringify(Array.isArray(config) ? config : config?.sections || []).toLowerCase(); }
export function buildQaChecklist(template) {
  if (!template?.implementationExists) return core.map(([id, section, label]) => ({ id, section, label, mandatory: true }));
  const fields = lowerFields(template); const checks = core.map(([id, section, label]) => ({ id, section, label, mandatory: true }));
  for (const language of template.languages || []) if (language.toLowerCase() !== "english") checks.push({ id: `language_${language.toLowerCase()}`, section: "Typography & Languages", label: `${language} text`, mandatory: true });
  Object.entries(featureChecks).forEach(([needle, [id, label]]) => { if (fields.includes(needle)) checks.push({ id: `feature_${id}`, section: "Interactive Features", label, mandatory: true }); });
  if (template.templateId === "golden-bloom" || template.templateId.includes("watercolor")) checks.push({ id: "watercolor_assets", section: "Template Appearance", label: "Watercolor artwork renders correctly", mandatory: true });
  if (template.templateId === "lotus-sacred") checks.push({ id: "sacred_scene", section: "Template Appearance", label: "Sacred scene effects render correctly", mandatory: true });
  return checks;
}

function time(value) { return value?.toDate?.()?.toISOString?.() || (typeof value === "string" ? value : null); }
function summarize(template, data = {}, sampleStatus = "missing") {
  const checks = buildQaChecklist(template); const values = { ...(data.checks || {}), sample_data: { result: sampleStatus === "configured" ? "pass" : "fail", note: sampleStatus === "missing" ? "Sample data has not been saved." : sampleStatus === "incomplete" ? "Required sample fields are incomplete." : "" } };
  const applicable = checks.filter((check) => values[check.id]?.result !== "not_applicable");
  const passed = applicable.filter((check) => values[check.id]?.result === "pass").length;
  const failures = applicable.filter((check) => values[check.id]?.result === "fail").map((check) => ({ ...check, note: values[check.id]?.note || "" }));
  return { templateId: template.templateId, status: QA_STATUSES.has(data.status) ? data.status : "not_tested", sampleStatus, checks: values, checklist: checks, passed, applicable: applicable.length, failures, testedBy: data.testedBy || null, testedAt: time(data.testedAt), approvedBy: data.approvedBy || null, approvedAt: time(data.approvedAt), qaFingerprint: data.qaFingerprint || null };
}
export function qaFingerprint(template, sampleStatus = "missing", sampleUpdatedAt = null) { return JSON.stringify({ implementation: Boolean(template.implementationExists), thumbnail: typeof template.thumbnail === "string" ? template.thumbnail : template.thumbnail?.url || null, languages: template.languages || [], capabilities: buildQaChecklist(template).map((item) => item.id), sampleStatus, sampleUpdatedAt: time(sampleUpdatedAt), defaults: ["colors", "defaultColors", "fonts", "defaultFonts", "music", "defaultMusic", "theme", "configurationVersion"].reduce((all, key) => ({ ...all, [key]: template[key] ?? null }), {}) }); }
export async function getTemplateQa(templateId) { const template = await getAdminTemplate(templateId); if (!template) return null; const db = getFirebaseAdminFirestore(); const [snap, sampleSnap] = await Promise.all([db.doc(`templateQa/${templateId}`).get(), db.doc(`templateSamples/${templateId}`).get()]); const sampleStatus = getSampleDocumentStatus(templateId, sampleSnap); const qa = summarize(template, snap.exists ? snap.data() : {}, sampleStatus); if (qa.status === "ready" && qa.qaFingerprint !== qaFingerprint(template, sampleStatus, sampleSnap.data()?.updatedAt)) qa.status = "in_testing"; return { template, sampleUpdatedAt: time(sampleSnap.data()?.updatedAt), ...qa }; }
export async function listTemplateQa() { const db = getFirebaseAdminFirestore(); const [templates, records] = await Promise.all([db.collection("templates").get(), db.collection("templateQa").get()]); const recordMap = new Map(records.docs.map((doc) => [doc.id, doc.data()])); const output = []; for (const doc of templates.docs) { const detail = await getTemplateQa(doc.id); if (detail) output.push(detail); } return output.sort((a, b) => a.template.name.localeCompare(b.template.name)); }
function cleanChecks(input, checklist) { const allowed = new Map(checklist.map((check) => [check.id, check])); const output = {}; for (const [id, value] of Object.entries(input || {})) { if (!allowed.has(id) || !value || !QA_RESULTS.has(value.result)) continue; const note = typeof value.note === "string" ? value.note.trim().slice(0, 500) : ""; if (value.result === "fail" && !note) throw new Error("A failed check needs an issue description."); output[id] = { result: value.result, note }; } return output; }
export async function saveTemplateQa({ templateId, input, adminUid, markReady = false }) {
  const detail = await getTemplateQa(templateId); if (!detail) { const error = new Error("Template is not registered in Firebase."); error.code = "not-found"; throw error; }
  const checks = cleanChecks(input.checks, detail.checklist); delete checks.sample_data; const merged = { ...detail.checks, ...checks }; const current = summarize(detail.template, { checks: merged }, detail.sampleStatus);
  const hasFailure = current.failures.length > 0; const allMandatoryPass = current.checklist.filter((check) => check.mandatory).every((check) => merged[check.id]?.result === "pass");
  const eligible = detail.template.implementationExists && Boolean(detail.template.thumbnail) && allMandatoryPass && !hasFailure;
  if (markReady && !eligible) { const error = new Error("All required QA checks, a thumbnail and implementation are required."); error.code = "not-ready"; throw error; }
  const previousStatus = detail.status; const status = markReady ? "ready" : hasFailure ? "issues_found" : Object.values(merged).some((item) => item.result === "pass") ? "in_testing" : "not_tested";
  const db = getFirebaseAdminFirestore(); const ref = db.doc(`templateQa/${templateId}`); const action = markReady ? "template.qa.approved" : previousStatus === "ready" ? "template.qa.reopened" : hasFailure ? "template.qa.issue_found" : "template.qa.updated";
  await db.runTransaction(async (tx) => { tx.set(ref, { templateId, status, checklistVersion: 2, checks: merged, qaFingerprint: qaFingerprint(detail.template, detail.sampleStatus, detail.sampleUpdatedAt), testedBy: adminUid, testedAt: FieldValue.serverTimestamp(), ...(markReady ? { approvedBy: adminUid, approvedAt: FieldValue.serverTimestamp() } : { approvedBy: null, approvedAt: null }) }, { merge: true }); tx.set(db.collection("adminAudit").doc(), { adminUid, action, targetType: "template", targetId: templateId, previousStatus, newStatus: status, timestamp: FieldValue.serverTimestamp() }); });
  return getTemplateQa(templateId);
}
