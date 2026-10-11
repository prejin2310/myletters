import { NextResponse } from "next/server";
import { getAuthorizedAdmin } from "@/lib/server/admin/auth";
import { replaceAudioTrack } from "@/lib/server/admin/audioLibrary";

export async function PUT(request, { params }) {
  if (request.headers.get("origin") !== request.nextUrl.origin) return NextResponse.json({ error: "Invalid request." }, { status: 403 });
  const admin = await getAuthorizedAdmin(); if (!admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  try { const { trackId } = await params; const form = await request.formData(); await replaceAudioTrack({ trackId, file: form.get("file"), duration: form.get("duration"), adminUid: admin.uid }); return NextResponse.json({ ok: true }); }
  catch (error) { return NextResponse.json({ error: error.message || "Unable to replace audio." }, { status: 400 }); }
}
