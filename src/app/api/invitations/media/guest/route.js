import { NextResponse } from "next/server";
import { getFirebaseAdminFirestore } from "@/lib/server/firebaseAdmin";
import { collectMediaPaths } from "@/lib/server/publicationService";
import { getInvitationMediaBucket, getSupabaseServerClient } from "@/lib/server/supabaseServer";

export async function GET(request) {
  const { searchParams } = new globalThis.URL(request.url);
  const slug = searchParams.get("slug") || "";
  const path = searchParams.get("path") || "";
  if (!slug || !path || path.includes("..")) return NextResponse.json({ code: "MEDIA_NOT_FOUND" }, { status: 404 });
  const snapshot = await getFirebaseAdminFirestore().doc(`publicInvitations/${slug}`).get();
  if (!snapshot.exists || !collectMediaPaths(snapshot.data().content).has(path)) return NextResponse.json({ code: "MEDIA_NOT_FOUND" }, { status: 404 });
  const { data, error } = await getSupabaseServerClient().storage.from(getInvitationMediaBucket()).createSignedUrl(path, 900);
  if (error) return NextResponse.json({ code: "MEDIA_NOT_FOUND" }, { status: 404 });
  return NextResponse.json({ url: data.signedUrl });
}
