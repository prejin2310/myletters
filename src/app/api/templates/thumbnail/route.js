import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { requireAdmin } from "@/lib/server/adminAuth";
import { getSupabaseServerClient } from "@/lib/server/supabaseServer";
import { optimizeImage, ACCEPTED_IMAGE_TYPES, MAX_SOURCE_BYTES } from "@/lib/media/imageProcessor";
import { getInvitationTemplate } from "@/invitation-templates/registry";

const bucket = () => process.env.SUPABASE_TEMPLATE_ASSETS_BUCKET || "template-assets";
export async function POST(request) {
  try {
    await requireAdmin(request);
    const form = await request.formData();
    const templateId = String(form.get("templateId") || "");
    const file = form.get("file");
    if (!getInvitationTemplate(templateId) || !file || typeof file.arrayBuffer !== "function") return NextResponse.json({ code: "INVALID_REQUEST" }, { status: 400 });
    if (file.size > MAX_SOURCE_BYTES || !ACCEPTED_IMAGE_TYPES.has(String(file.type).toLowerCase())) return NextResponse.json({ code: "INVALID_IMAGE" }, { status: 400 });
    const processed = await optimizeImage({ buffer: globalThis.Buffer.from(await file.arrayBuffer()), type: file.type, name: file.name });
    const path = `${templateId}/thumbnail-${randomUUID()}.webp`;
    const storage = getSupabaseServerClient().storage.from(bucket());
    const upload = await storage.upload(path, processed.buffer, { contentType: "image/webp", cacheControl: "31536000", upsert: false });
    if (upload.error) throw upload.error;
    const { data } = storage.getPublicUrl(path);
    return NextResponse.json({ thumbnail: { path, url: data.publicUrl, width: processed.width, height: processed.height, mimeType: processed.mimeType, size: processed.size } });
  } catch (error) { return NextResponse.json({ error: error.code === "admin-required" ? "Administrator authorization required." : "Unable to upload thumbnail." }, { status: error.code === "admin-required" ? 403 : 400 }); }
}
