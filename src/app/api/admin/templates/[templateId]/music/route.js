import { NextResponse } from "next/server";
import { getAuthorizedAdmin } from "@/lib/server/admin/auth";
import { saveTemplateDefaultMusic } from "@/lib/server/admin/templates";

export async function PATCH(request, { params }) {
  if (request.headers.get("origin") !== request.nextUrl.origin) return NextResponse.json({ error: "Invalid request." }, { status: 403 });
  const admin = await getAuthorizedAdmin(); if (!admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  try { const { templateId } = await params; const input = await request.json(); await saveTemplateDefaultMusic({ templateId, trackId: input.trackId || "", adminUid: admin.uid }); return NextResponse.json({ ok: true }); }
  catch (error) { return NextResponse.json({ error: error.message || "Unable to save default music." }, { status: 400 }); }
}
