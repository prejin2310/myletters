import "server-only";

import { requireAuthenticatedUser } from "@/lib/server/firebaseAdmin";

export function isAdminUser(decodedToken) {
  const configuredUid = process.env.ADMIN_FIREBASE_UID?.trim();
  return Boolean(configuredUid && decodedToken?.uid && decodedToken.uid === configuredUid);
}

export async function requireAdmin(request, onStage) {
  const decodedToken = await requireAuthenticatedUser(request, onStage);
  if (!isAdminUser(decodedToken)) {
    const error = new Error("Administrator authorization required.");
    error.code = "admin-required";
    throw error;
  }
  return decodedToken;
}

export async function getAdminSession(request) {
  try {
    const decodedToken = await requireAuthenticatedUser(request);
    return { authenticated: true, isAdmin: isAdminUser(decodedToken) };
  } catch {
    return { authenticated: false, isAdmin: false };
  }
}
