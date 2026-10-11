import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getAuthorizedAdmin } from "@/lib/server/admin/auth";
import { getFirebaseAdminFirestore } from "@/lib/server/firebaseAdmin";
import { getInvitationMediaBucket, getSupabaseServerClient } from "@/lib/server/supabaseServer";
import { ACCEPTED_IMAGE_TYPES, MAX_SOURCE_BYTES, optimizeImage } from "@/lib/media/imageProcessor";

function response(code, status) { return NextResponse.json({ error: code }, { status }); }
function trusted(request) { const origin = request.headers.get("origin"); return Boolean(origin && origin === request.nextUrl.origin); }
function validTemplateId(value) { return /^[a-z0-9][a-z0-9-]{1,79}$/.test(value); }
function collectPaths(value, output = new Set()) { if (Array.isArray(value)) value.forEach((item) => collectPaths(item, output)); else if (value && typeof value === "object") { if (typeof value.path === "string") output.add(value.path); Object.values(value).forEach((item) => collectPaths(item, output)); } return output; }

export async function POST(request) {
  if (!trusted(request)) return response("Invalid request.", 403);
  const admin = await getAuthorizedAdmin(); if (!admin) return response("Unauthorized.", 401);
  try {
    const form = await request.formData(); const templateId = String(form.get("templateId") || ""); const file = form.get("file");
    if (!validTemplateId(templateId) || !file || typeof file.arrayBuffer !== "function") return response("Invalid upload.", 400);
    const registered = await getFirebaseAdminFirestore().doc(`templates/${templateId}`).get(); if (!registered.exists) return response("Template not found.", 404);
    if (file.size > MAX_SOURCE_BYTES) return response("IMAGE_TOO_LARGE", 413);
    const type = String(file.type || "").toLowerCase(); if (!ACCEPTED_IMAGE_TYPES.has(type) && !/\.(jpe?g|png|webp|heic|heif)$/i.test(file.name || "")) return response("UNSUPPORTED_IMAGE", 400);
    const processed = await optimizeImage({ buffer: globalThis.Buffer.from(await file.arrayBuffer()), type, name: file.name });
    const path = `template-samples/${templateId}/${randomUUID()}.webp`; const bucket = getSupabaseServerClient().storage.from(getInvitationMediaBucket());
    const { error } = await bucket.upload(path, processed.buffer, { contentType: "image/webp", cacheControl: "31536000", upsert: false }); if (error) return response("UPLOAD_FAILED", 502);
    const { data, error: signedError } = await bucket.createSignedUrl(path, 900); if (signedError) { await bucket.remove([path]); return response("UPLOAD_FAILED", 502); }
    return NextResponse.json({ reference: { path, width: processed.width, height: processed.height, mimeType: "image/webp", size: processed.size, alt: "" }, url: data.signedUrl });
  } catch (error) { const known = new Set(["IMAGE_TOO_LARGE", "UNSUPPORTED_IMAGE", "IMAGE_PROCESSING_FAILED"]); return response(known.has(error?.message) ? error.message : "UPLOAD_FAILED", error?.message === "IMAGE_TOO_LARGE" ? 413 : 400); }
}

export async function DELETE(request) {
  if (!trusted(request)) return response("Invalid request.", 403);
  const admin = await getAuthorizedAdmin(); if (!admin) return response("Unauthorized.", 401);
  try {
    const { templateId, paths } = await request.json(); if (!validTemplateId(templateId) || !Array.isArray(paths)) return response("Invalid request.", 400);
    const current = await getFirebaseAdminFirestore().doc(`templateSamples/${templateId}`).get(); const inUse = collectPaths(current.data()?.content);
    const removable = [...new Set(paths)].filter((path) => typeof path === "string" && path.startsWith(`template-samples/${templateId}/`) && path.endsWith(".webp") && !path.includes("..") && !inUse.has(path));
    if (removable.length) await getSupabaseServerClient().storage.from(getInvitationMediaBucket()).remove(removable);
    return NextResponse.json({ removed: removable.length });
  } catch { return response("Unable to clean up media.", 400); }
}
