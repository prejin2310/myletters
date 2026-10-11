import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { requireInvitationOwner, verifyFirebaseRequest } from "@/lib/server/firebaseAdmin";
import { getInvitationMediaBucket, getSupabaseServerClient } from "@/lib/server/supabaseServer";
import { ACCEPTED_IMAGE_TYPES, MAX_SOURCE_BYTES, optimizeImage } from "@/lib/media/imageProcessor";

function errorResponse(code, status = 400) {
  return NextResponse.json({ code }, { status });
}

function safeErrorMessage(error) {
  let message = typeof error?.message === "string" ? error.message : String(error || "Unknown error");
  for (const name of ["SUPABASE_SECRET_KEY", "FIREBASE_ADMIN_PRIVATE_KEY"]) {
    const value = process.env[name];
    if (value) message = message.replaceAll(value, "[REDACTED]");
  }
  message = message
    .replace(/Bearer\s+[^\s]+/gi, "Bearer [REDACTED]")
    .replace(/-----BEGIN PRIVATE KEY-----[\s\S]*?-----END PRIVATE KEY-----/g, "[REDACTED_PRIVATE_KEY]");
  return message.slice(0, 500);
}

function createDiagnostics() {
  let stage = "request received";
  const report = (nextStage, details = {}) => {
    stage = nextStage;
    if (process.env.NODE_ENV !== "production") console.debug("[invitation-media] stage", { stage, ...details });
  };
  const failure = (error) => {
    if (process.env.NODE_ENV !== "production") {
      console.error("[invitation-media] failed", {
        stage,
        errorName: error?.name || "Error",
        errorMessage: safeErrorMessage(error),
        stack: error?.stack
      });
    }
  };
  return { report, failure };
}

export async function POST(request) {
  const diagnostics = createDiagnostics();
  try {
    diagnostics.report("request received");
    const decoded = await verifyFirebaseRequest(request, diagnostics.report);
    const form = await request.formData();
    const invitationId = String(form.get("invitationId") || "");
    diagnostics.report("invitationId parsed", { present: Boolean(invitationId) });
    const file = form.get("file");
    if (!invitationId || !file || typeof file.arrayBuffer !== "function") {
      diagnostics.failure(new Error("Invalid multipart image request."));
      return errorResponse("INVALID_REQUEST");
    }
    await requireInvitationOwner(invitationId, decoded.uid, diagnostics.report);
    diagnostics.report("multipart image received", { present: true });
    if (file.size > MAX_SOURCE_BYTES) return errorResponse("IMAGE_TOO_LARGE", 413);

    const type = String(file.type || "").toLowerCase();
    const hasAcceptedType = ACCEPTED_IMAGE_TYPES.has(type) || /\.(jpe?g|png|webp|heic|heif)$/i.test(file.name || "");
    if (!hasAcceptedType) return errorResponse("UNSUPPORTED_IMAGE");

    const sourceBuffer = globalThis.Buffer.from(await file.arrayBuffer());
    diagnostics.report("source MIME + source byte size", { mimeType: type || "unknown", byteSize: sourceBuffer.byteLength });
    diagnostics.report("image processing started");
    const processed = await optimizeImage({ buffer: sourceBuffer, type, name: file.name });
    diagnostics.report("processed MIME + width + height + byte size", {
      mimeType: processed.mimeType,
      width: processed.width,
      height: processed.height,
      byteSize: processed.size
    });
    const path = `${decoded.uid}/${invitationId}/${randomUUID()}.webp`;
    diagnostics.report("Supabase upload started");
    const { error } = await getSupabaseServerClient().storage.from(getInvitationMediaBucket()).upload(path, processed.buffer, {
      contentType: "image/webp",
      cacheControl: "31536000",
      upsert: false
    });
    if (error) {
      diagnostics.failure(error);
      return errorResponse("UPLOAD_FAILED", 502);
    }
    diagnostics.report("Supabase upload completed");
    diagnostics.report("Supabase signed URL creation started");
    const { data: signed, error: signedError } = await getSupabaseServerClient().storage.from(getInvitationMediaBucket()).createSignedUrl(path, 900);
    if (signedError) {
      diagnostics.failure(signedError);
      return errorResponse("UPLOAD_FAILED", 502);
    }
    return NextResponse.json({
      reference: { path, width: processed.width, height: processed.height, mimeType: processed.mimeType, size: processed.size },
      url: signed.signedUrl
    });
  } catch (error) {
    diagnostics.failure(error);
    if (error?.message === "Missing Firebase bearer token.") return errorResponse("UNAUTHENTICATED", 401);
    if (error?.message === "Invitation is not owned by this user.") return errorResponse("FORBIDDEN", 403);
    if (error?.message === "UNSUPPORTED_IMAGE") return errorResponse("UNSUPPORTED_IMAGE");
    if (error?.message === "IMAGE_TOO_LARGE") return errorResponse("IMAGE_TOO_LARGE", 413);
    if (error?.message === "IMAGE_PROCESSING_FAILED") return errorResponse("IMAGE_PROCESSING_FAILED");
    return errorResponse("UPLOAD_FAILED", 500);
  }
}

export async function GET(request) {
  try {
    const decoded = await verifyFirebaseRequest(request);
    const { searchParams } = new globalThis.URL(request.url);
    const invitationId = searchParams.get("invitationId") || "";
    const path = searchParams.get("path") || "";
    const invitation = await requireInvitationOwner(invitationId, decoded.uid);
    const contains = value => value && typeof value === "object" && (value.path === path || Object.values(value).some(contains));
    const savedSample = path.startsWith(`template-samples/${invitation.templateId}/`) && contains(invitation.content);
    const expectedPrefix = `${decoded.uid}/${invitationId}/`;
    if ((!path.startsWith(expectedPrefix) && !savedSample) || !path.endsWith(".webp") || path.includes("..")) return errorResponse("FORBIDDEN", 403);
    const { data, error } = await getSupabaseServerClient().storage.from(getInvitationMediaBucket()).createSignedUrl(path, 900);
    if (error) return errorResponse("MEDIA_NOT_FOUND", 404);
    return NextResponse.json({ url: data.signedUrl });
  } catch (error) {
    if (error?.message === "Missing Firebase bearer token.") return errorResponse("UNAUTHENTICATED", 401);
    if (error?.message === "Invitation is not owned by this user.") return errorResponse("FORBIDDEN", 403);
    console.error("Invitation media access failed:", error);
    return errorResponse("MEDIA_NOT_FOUND", 404);
  }
}
