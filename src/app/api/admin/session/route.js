import { NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  adminSessionCookieOptions,
  createAdminSession
} from "@/lib/server/admin/auth";

function isSameOrigin(request) {
  const origin = request.headers.get("origin");
  return Boolean(origin && origin === request.nextUrl.origin);
}

export async function POST(request) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Invalid request." }, { status: 403 });

  const authorization = request.headers.get("authorization") || "";
  const idToken = authorization.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
  if (!idToken) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  try {
    const session = await createAdminSession(idToken);
    if (!session) return NextResponse.json({ error: "Access denied." }, { status: 403 });

    const response = new NextResponse(null, { status: 204 });
    response.cookies.set(ADMIN_SESSION_COOKIE, session.sessionCookie, adminSessionCookieOptions(session.maxAge));
    return response;
  } catch {
    return NextResponse.json({ error: "Authentication failed." }, { status: 401 });
  }
}

export async function DELETE(request) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Invalid request." }, { status: 403 });

  const response = new NextResponse(null, { status: 204 });
  response.cookies.set(ADMIN_SESSION_COOKIE, "", adminSessionCookieOptions(0));
  return response;
}
