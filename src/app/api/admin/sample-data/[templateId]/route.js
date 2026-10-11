import { NextResponse } from "next/server";
import { getAuthorizedAdmin } from "@/lib/server/admin/auth";
import { getAdminTemplateSample, saveTemplateSample } from "@/lib/server/admin/templateSamples";

function trusted(request) { const origin = request.headers.get("origin"); return Boolean(origin && origin === request.nextUrl.origin); }
export async function GET(_request, { params }) { const admin = await getAuthorizedAdmin(); if (!admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 }); const detail = await getAdminTemplateSample((await params).templateId); return detail ? NextResponse.json(detail) : NextResponse.json({ error: "Not found." }, { status: 404 }); }
export async function PUT(request, { params }) {
  if (!trusted(request)) return NextResponse.json({ error: "Invalid request." }, { status: 403 }); const admin = await getAuthorizedAdmin(); if (!admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  try { const body = await request.json(); return NextResponse.json(await saveTemplateSample({ templateId: (await params).templateId, input: body.content, adminUid: admin.uid, reset: body.operation === "reset" })); }
  catch (error) { return NextResponse.json({ error: error?.message || "Unable to save sample data." }, { status: error?.code === "not-found" || error?.code === "implementation-missing" ? 404 : 400 }); }
}
