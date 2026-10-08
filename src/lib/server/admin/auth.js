import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getFirebaseAdminAuth } from "@/lib/server/firebaseAdmin";
import { ADMIN_LOGIN_PATH } from "@/lib/admin/routes";

export const ADMIN_SESSION_COOKIE = "admin_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 5;

export function isAuthorizedAdminUid(uid) {
  const configuredUid = process.env.ADMIN_FIREBASE_UID?.trim();
  return Boolean(configuredUid && uid && uid === configuredUid);
}

export async function createAdminSession(idToken) {
  const decodedToken = await getFirebaseAdminAuth().verifyIdToken(idToken);
  if (!isAuthorizedAdminUid(decodedToken.uid)) return null;

  const sessionCookie = await getFirebaseAdminAuth().createSessionCookie(idToken, {
    expiresIn: SESSION_MAX_AGE_SECONDS * 1000
  });

  return { sessionCookie, maxAge: SESSION_MAX_AGE_SECONDS };
}

export async function getAuthorizedAdmin() {
  const sessionCookie = (await cookies()).get(ADMIN_SESSION_COOKIE)?.value;
  if (!sessionCookie) return null;

  try {
    const decodedToken = await getFirebaseAdminAuth().verifySessionCookie(sessionCookie, true);
    return isAuthorizedAdminUid(decodedToken.uid) ? decodedToken : null;
  } catch {
    return null;
  }
}

export async function requireAdmin() {
  const admin = await getAuthorizedAdmin();
  if (!admin) redirect(ADMIN_LOGIN_PATH);
  return admin;
}

export function adminSessionCookieOptions(maxAge = 0) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge
  };
}
