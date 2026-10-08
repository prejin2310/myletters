import { NextResponse } from "next/server";
import { deleteAdminInvitation } from "@/lib/server/admin/dashboard";
import { getAuthorizedAdmin } from "@/lib/server/admin/auth";

function sameOrigin(request) { const origin = request.headers.get("origin"); return Boolean(origin && origin === request.nextUrl.origin); }

export async function DELETE(request, { params }) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Invalid request." }, { status: 403 });
  const admin = await getAuthorizedAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { invitationId } = await params;
  const body = await request.json().catch(() => ({}));
  try { return NextResponse.json(await deleteAdminInvitation({ invitationId, adminUid: admin.uid, reason: typeof body.reason === "string" ? body.reason : "" })); }
  catch (error) {
    const status = error?.code === "not-found" ? 404 : error?.code === "reason-required" || error?.code === "invalid-invitation" ? 400 : 500;
    return NextResponse.json({ error: error?.code || "delete-failed" }, { status });
  }
}
