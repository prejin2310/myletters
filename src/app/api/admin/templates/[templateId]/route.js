import { NextResponse } from "next/server";
import { getAuthorizedAdmin } from "@/lib/server/admin/auth";
import { saveAdminTemplate } from "@/lib/server/admin/templates";

export async function PATCH(request, { params }) { const origin = request.headers.get("origin"); if (!origin || origin !== request.nextUrl.origin) return NextResponse.json({ error: "Invalid request." }, { status: 403 }); const admin = await getAuthorizedAdmin(); if (!admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 }); const { templateId } = await params; try { return NextResponse.json(await saveAdminTemplate({ templateId, input: await request.json(), adminUid: admin.uid })); } catch (error) { return NextResponse.json({ error: "Unable to save template." }, { status: error?.code === "implementation-missing" ? 404 : 400 }); } }
