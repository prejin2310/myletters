import { NextResponse } from "next/server";
import { getAuthorizedAdmin } from "@/lib/server/admin/auth";
import { createAudioTrack, listAdminAudio } from "@/lib/server/admin/audioLibrary";

const denied = () => NextResponse.json({ error: "Unauthorized." }, { status: 401 });
function sameOrigin(request) { return request.headers.get("origin") === request.nextUrl.origin; }

export async function GET() {
  if (!await getAuthorizedAdmin()) return denied();
  try { return NextResponse.json({ tracks: await listAdminAudio() }); }
  catch { return NextResponse.json({ error: "Unable to load audio library." }, { status: 500 }); }
}

export async function POST(request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Invalid request." }, { status: 403 });
  const admin = await getAuthorizedAdmin(); if (!admin) return denied();
  try {
    const form = await request.formData();
    const id = await createAudioTrack({ file: form.get("file"), input: Object.fromEntries(form.entries()), adminUid: admin.uid });
    return NextResponse.json({ id }, { status: 201 });
  } catch (error) { return NextResponse.json({ error: error.message || "Unable to upload track." }, { status: 400 }); }
}
