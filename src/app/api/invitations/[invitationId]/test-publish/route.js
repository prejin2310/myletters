import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/server/adminAuth";
import { publishInvitation, unpublishTestInvitation } from "@/lib/server/publicationService";

function responseFor(error) {
  const map = { "admin-required": ["FORBIDDEN", 403], forbidden: ["FORBIDDEN", 403], "invalid-invitation": ["INVALID_INVITATION", 400], "draft-limit": ["DRAFT_LIMIT", 409] };
  if (error?.message === "Missing Firebase bearer token.") return NextResponse.json({ code: "UNAUTHENTICATED" }, { status: 401 });
  if (error?.code === "auth/argument-error" || error?.code === "auth/id-token-expired" || error?.code === "auth/invalid-id-token") return NextResponse.json({ code: "UNAUTHENTICATED" }, { status: 401 });
  const [code, status] = map[error?.code] || ["PUBLISH_FAILED", 500];
  return NextResponse.json({ code }, { status });
}

export async function POST(request, { params }) {
  try {
    const user = await requireAdmin(request);
    const { invitationId } = await params;
    const result = await publishInvitation({ invitationId, authenticatedUser: user, paymentContext: { mode: "admin_test", status: "test_bypass" } });
    return NextResponse.json({ ...result, url: `${new globalThis.URL(request.url).origin}/i/${result.slug}` });
  } catch (error) { return responseFor(error); }
}

export async function DELETE(request, { params }) {
  try {
    const user = await requireAdmin(request);
    const { invitationId } = await params;
    return NextResponse.json(await unpublishTestInvitation({ invitationId, authenticatedUser: user }));
  } catch (error) { return responseFor(error); }
}
