import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/server/adminAuth";
import { listAdminCollection } from "@/lib/server/adminData";
export async function GET(request) { try { await requireAdmin(request); const collection = request.nextUrl.searchParams.get("collection"); if (!["users", "orders", "sampleInvitationData", "contactRequests"].includes(collection)) return NextResponse.json({ error: "Invalid collection." }, { status: 400 }); return NextResponse.json(await listAdminCollection(collection)); } catch (error) { return NextResponse.json({ error: "Unable to load admin data." }, { status: error.code === "admin-required" ? 403 : 500 }); } }
