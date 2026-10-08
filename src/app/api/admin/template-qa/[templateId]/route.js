import { NextResponse } from "next/server";
import { getAuthorizedAdmin } from "@/lib/server/admin/auth";
import { getTemplateQa, saveTemplateQa } from "@/lib/server/admin/templateQa";

function trusted(request) { const origin = request.headers.get("origin"); return !origin || origin === request.nextUrl.origin; }
export async function GET(_request, { params }) { const admin = await getAuthorizedAdmin(); if (!admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 }); const detail = await getTemplateQa((await params).templateId); return detail ? NextResponse.json(detail) : NextResponse.json({ error: "Not found." }, { status: 404 }); }
export async function PATCH(request, { params }) { if (!trusted(request)) return NextResponse.json({ error: "Invalid request." }, { status: 403 }); const admin = await getAuthorizedAdmin(); if (!admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 }); try { const body = await request.json(); return NextResponse.json(await saveTemplateQa({ templateId: (await params).templateId, input: body, adminUid: admin.uid, markReady: Boolean(body.markReady) })); } catch (error) { return NextResponse.json({ error: error.message || "Unable to save QA." }, { status: error.code === "not-found" ? 404 : 400 }); } }
