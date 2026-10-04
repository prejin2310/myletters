import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/server/adminAuth";
import { getAdminDashboard } from "@/lib/server/adminData";
export async function GET(request) { try { await requireAdmin(request); return NextResponse.json(await getAdminDashboard()); } catch (error) { return NextResponse.json({ error: "Unable to load admin data." }, { status: error.code === "admin-required" ? 403 : 500 }); } }
