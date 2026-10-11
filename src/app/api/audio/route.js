import { NextResponse } from "next/server";
import { verifyFirebaseRequest } from "@/lib/server/firebaseAdmin";
import { getCustomerAudio } from "@/lib/server/admin/audioLibrary";

export async function GET(request) {
  try {
    const user = await verifyFirebaseRequest(request); const invitationId = request.nextUrl.searchParams.get("invitationId") || "";
    return NextResponse.json(await getCustomerAudio({ invitationId, uid: user.uid }));
  } catch (error) { return NextResponse.json({ error: error.message === "Forbidden." ? "Forbidden." : "Unable to load music." }, { status: error.message === "Forbidden." ? 403 : 401 }); }
}
