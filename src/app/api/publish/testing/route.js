import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/server/firebaseAdmin";
import { publishInvitation } from "@/lib/server/publicationService";

export async function POST(request) {
  try {
    const user = await requireAuthenticatedUser(request); const body = await request.json();
    if (!body?.invitationId) return NextResponse.json({ error: "Invitation is required." }, { status: 400 });
    const publication = await publishInvitation({ invitationId: body.invitationId, authenticatedUser: { uid: user.uid }, paymentContext: { mode: "testing", status: "skipped", amount: 0, currency: "INR" } });
    return NextResponse.json(publication);
  } catch (error) {
    const status = error.code === "forbidden" ? 403 : error.message === "Missing Firebase bearer token." ? 401 : 400;
    return NextResponse.json({ error: error.message || "Unable to publish this invitation." }, { status });
  }
}
