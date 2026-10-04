import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/server/adminAuth";

export async function GET(request) {
  return NextResponse.json(await getAdminSession(request));
}
