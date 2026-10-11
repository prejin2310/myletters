import { NextResponse } from "next/server";
import { getAuthorizedAdmin } from "@/lib/server/admin/auth";
import { saveAdminPlatformSettings } from "@/lib/server/admin/settings";

export async function PATCH(request) {
  const admin = await getAuthorizedAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  if (request.headers.get("origin") !== request.nextUrl.origin) return NextResponse.json({ error: "Invalid request." }, { status: 403 });
  try { return NextResponse.json(await saveAdminPlatformSettings({ ...(await request.json()), adminUid: admin.uid })); }
  catch (error) { return NextResponse.json({ error: error.message || "Unable to save settings." }, { status: 400 }); }
}
