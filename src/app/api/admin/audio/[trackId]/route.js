import { NextResponse } from "next/server";
import { getAuthorizedAdmin } from "@/lib/server/admin/auth";
import { deleteAudioTrack, updateAudioTrack } from "@/lib/server/admin/audioLibrary";

async function authorized(request) { return request.headers.get("origin") === request.nextUrl.origin && await getAuthorizedAdmin(); }
export async function PATCH(request, { params }) {
  const admin = await authorized(request); if (!admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  try { const { trackId } = await params; await updateAudioTrack({ trackId, input: await request.json(), adminUid: admin.uid }); return NextResponse.json({ ok: true }); }
  catch (error) { return NextResponse.json({ error: error.message || "Unable to update track." }, { status: 400 }); }
}
export async function DELETE(request, { params }) {
  const admin = await authorized(request); if (!admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  try { const { trackId } = await params; await deleteAudioTrack({ trackId, adminUid: admin.uid }); return NextResponse.json({ ok: true }); }
  catch (error) { return NextResponse.json({ error: error.message || "Unable to delete track." }, { status: 400 }); }
}
