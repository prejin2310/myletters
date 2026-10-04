import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { requireAdmin } from "@/lib/server/adminAuth";
import { getFirebaseAdminFirestore } from "@/lib/server/firebaseAdmin";
import { getTemplateMetadata, listTemplateMetadata, normalizeTemplateInput } from "@/lib/server/templateMetadata";

export async function GET(request) {
  try {
    const isAdmin = request.nextUrl.searchParams.get("admin") === "1";
    if (isAdmin) await requireAdmin(request);
    const templateId = request.nextUrl.searchParams.get("templateId");
    const data = templateId ? await getTemplateMetadata(templateId, { publicOnly: !isAdmin }) : await listTemplateMetadata({ publicOnly: !isAdmin });
    return NextResponse.json(data);
  } catch (error) { return NextResponse.json({ error: error.message || "Unable to load templates." }, { status: error.code === "admin-required" ? 403 : 500 }); }
}

export async function POST(request) {
  try {
    await requireAdmin(request);
    const body = await request.json();
    const existing = await getTemplateMetadata(body.templateId);
    const data = normalizeTemplateInput(body.templateId, body, existing || {});
    const ref = getFirebaseAdminFirestore().doc(`templates/${body.templateId}`);
    await ref.set({ ...data, createdAt: existing?.createdAt || FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() }, { merge: true });
    return NextResponse.json(await getTemplateMetadata(body.templateId));
  } catch (error) { return NextResponse.json({ error: error.message || "Unable to save template." }, { status: error.code === "admin-required" ? 403 : 400 }); }
}
