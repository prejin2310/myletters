#!/usr/bin/env node

import { access } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { canonicalTemplateIds, codeTemplateManifest } from "../src/invitation-templates/manifest.mjs";

const mode = process.argv.includes("--apply") ? "apply" : process.argv.includes("--dry-run") ? "dry-run" : "";
if (!mode || (process.argv.includes("--apply") && process.argv.includes("--dry-run"))) {
  console.error("Usage: node --env-file=.env.local scripts/register-templates.mjs --dry-run|--apply");
  process.exit(2);
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const unquote = (value = "") => value.trim().replace(/^['\"]|['\"]$/g, "");
const requiredEnvironment = ["FIREBASE_ADMIN_PROJECT_ID", "FIREBASE_ADMIN_CLIENT_EMAIL", "FIREBASE_ADMIN_PRIVATE_KEY"];
const missingEnvironment = requiredEnvironment.filter((name) => !unquote(process.env[name]));
if (missingEnvironment.length) throw new Error(`Missing server environment: ${missingEnvironment.join(", ")}`);

function firebaseApp() {
  if (getApps().length) return getApps()[0];
  return initializeApp({ credential: cert({
    projectId: unquote(process.env.FIREBASE_ADMIN_PROJECT_ID),
    clientEmail: unquote(process.env.FIREBASE_ADMIN_CLIENT_EMAIL),
    privateKey: unquote(process.env.FIREBASE_ADMIN_PRIVATE_KEY).replace(/\\n/g, "\n")
  }) });
}

async function exists(path) { try { await access(path); return true; } catch { return false; } }
function pick(object, keys) { return Object.fromEntries(keys.filter((key) => object?.[key] !== undefined).map((key) => [key, object[key]])); }

async function prepareRegistration(template) {
  if (!/^[a-z0-9][a-z0-9-]{1,79}$/.test(template.id) || template.slug !== template.id) throw new Error(`Invalid canonical template ID: ${template.id}`);
  if (!template.name || !template.description || !template.categoryId || !Number.isInteger(template.registrationPrice)) throw new Error(`Incomplete catalog metadata: ${template.id}`);
  for (const file of template.implementationFiles || []) {
    const implementationPath = join(root, "src", "invitation-templates", template.id, file);
    if (!(await exists(implementationPath))) throw new Error(`Missing implementation file for ${template.id}: ${file}`);
  }

  const thumbnailPath = template.thumbnail?.startsWith("/") ? join(root, "public", template.thumbnail.slice(1)) : "";
  const thumbnailAvailable = Boolean(thumbnailPath && await exists(thumbnailPath));
  const colors = pick(template.defaultTheme, ["background", "surface", "text", "muted", "accent", "border"]);
  const fonts = template.defaultTheme?.headingFont && template.defaultTheme?.bodyFont ? { headingFont: template.defaultTheme.headingFont, bodyFont: template.defaultTheme.bodyFont } : null;
  const warnings = [];
  if (!thumbnailAvailable) warnings.push("thumbnail");
  if (!Object.keys(colors).length) warnings.push("defaultColors");
  if (!fonts) warnings.push("defaultFonts");
  warnings.push("defaultMusic");

  return {
    id: template.id,
    warnings,
    document: {
      templateId: template.id,
      implementationId: template.id,
      name: template.name,
      description: template.description,
      category: template.category,
      categoryId: template.categoryId,
      styleTags: template.style ? [template.style.toLowerCase()] : [],
      discoveryTags: [],
      price: template.registrationPrice,
      compareAtPrice: null,
      active: false,
      visibility: "hidden",
      featured: false,
      isNew: Boolean(template.isNew),
      sortOrder: template.releaseOrder,
      adminNotes: "",
      thumbnail: thumbnailAvailable ? template.thumbnail : null,
      defaultColors: Object.keys(colors).length ? colors : null,
      defaultFonts: fonts,
      defaultMusic: null,
      defaultTheme: template.defaultTheme || null,
      capabilities: [...new Set(template.capabilities || [])],
      supportedLanguages: [...new Set(template.supportedLanguages || [])],
      configurationMissing: warnings,
      implementationValidated: true,
      registrationVersion: 1
    }
  };
}

const uniqueIds = new Set(canonicalTemplateIds);
if (uniqueIds.size !== canonicalTemplateIds.length) throw new Error("Duplicate template IDs found in the code manifest.");
const prepared = await Promise.all(codeTemplateManifest.map(prepareRegistration));
const db = getFirestore(firebaseApp());
const snapshots = await Promise.all(prepared.map(({ id }) => db.doc(`templates/${id}`).get()));
const existingIds = new Set(snapshots.filter((snapshot) => snapshot.exists).map((snapshot) => snapshot.id));
const creates = prepared.filter(({ id }) => !existingIds.has(id));

console.log(`Firebase project: ${unquote(process.env.FIREBASE_ADMIN_PROJECT_ID)}`);
console.log(`Mode: ${mode}`);
console.log(`Canonical templates: ${prepared.length}`);
for (const item of prepared) console.log(`${existingIds.has(item.id) ? "SKIP" : "CREATE"} templates/${item.id}${item.warnings.length ? ` | needs admin setup: ${item.warnings.join(", ")}` : ""}`);
console.log(`Planned creates: ${creates.length}`);
console.log(`Existing documents skipped: ${existingIds.size}`);

if (mode === "apply") {
  let created = 0; let raced = 0;
  for (const item of creates) {
    try {
      await db.doc(`templates/${item.id}`).create({ ...item.document, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
      created += 1;
    } catch (error) {
      if (error?.code === 6 || error?.code === "already-exists") { raced += 1; continue; }
      throw error;
    }
  }
  const verification = await Promise.all(canonicalTemplateIds.map((id) => db.doc(`templates/${id}`).get()));
  const missing = verification.filter((snapshot) => !snapshot.exists).map((snapshot) => snapshot.id);
  if (missing.length) throw new Error(`Registration verification failed; missing: ${missing.join(", ")}`);
  console.log(`Created: ${created}`);
  console.log(`Concurrent existing documents skipped: ${raced}`);
  console.log("Verification: all canonical template documents resolve from the templates collection.");
} else {
  console.log("Dry run complete. No Firebase documents were written.");
}
