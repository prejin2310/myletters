import { NextResponse } from "next/server";
import { getActiveDraftLimit } from "@/lib/server/draftPolicy";
export async function GET() { try { return NextResponse.json({ activeDraftLimit: await getActiveDraftLimit() }); } catch { return NextResponse.json({ activeDraftLimit: 2 }); } }
