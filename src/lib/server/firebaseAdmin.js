import "server-only";

import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

const REQUIRED_FIREBASE_ENV = [
  "FIREBASE_ADMIN_PROJECT_ID",
  "FIREBASE_ADMIN_CLIENT_EMAIL",
  "FIREBASE_ADMIN_PRIVATE_KEY"
];

function validateServerEnvironment(names) {
  const missing = names.find((name) => !process.env[name]);
  if (missing) throw new Error(`Missing required server environment variable: ${missing}`);
}

function getAdminApp() {
  validateServerEnvironment(REQUIRED_FIREBASE_ENV);
  if (getApps().length) return getApps()[0];

  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");

  return initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
      clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
      privateKey
    })
  });
}

export function getFirebaseAdminAuth() {
  return getAuth(getAdminApp());
}

export function getFirebaseAdminFirestore() {
  return getFirestore(getAdminApp());
}

export async function verifyFirebaseRequest(request, onStage) {
  const header = request.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  onStage?.("Firebase Authorization header present", { present: Boolean(header), bearerTokenPresent: Boolean(token) });
  if (!token) throw new Error("Missing Firebase bearer token.");
  const decoded = await getFirebaseAdminAuth().verifyIdToken(token);
  onStage?.("Firebase ID token successfully verified");
  onStage?.("verified UID obtained", { present: Boolean(decoded?.uid) });
  return decoded;
}

export async function requireAuthenticatedUser(request, onStage) {
  return verifyFirebaseRequest(request, onStage);
}

export async function requireInvitationOwner(invitationId, uid, onStage) {
  const snapshot = await getFirebaseAdminFirestore().doc(`invitations/${invitationId}`).get();
  onStage?.("Firestore invitation loaded", { exists: snapshot.exists });
  if (!snapshot.exists || snapshot.data()?.ownerId !== uid) throw new Error("Invitation is not owned by this user.");
  onStage?.("invitation ownership verified");
  return snapshot.data();
}
