import "server-only";

import { FieldValue } from "firebase-admin/firestore";
import { getFirebaseAdminFirestore } from "@/lib/server/firebaseAdmin";
import { DRAFT_LIMIT_SETTINGS_PATH, getActiveDraftLimit, normalizeDraftLimit } from "@/lib/server/draftPolicy";

export async function getAdminPlatformSettings() { return { activeDraftLimit: await getActiveDraftLimit() }; }
export async function saveAdminPlatformSettings({ activeDraftLimit, adminUid }) {
  const limit = normalizeDraftLimit(activeDraftLimit);
  if (Number(activeDraftLimit) !== limit) throw new Error("Draft limit must be a whole number between 1 and 12.");
  await getFirebaseAdminFirestore().doc(DRAFT_LIMIT_SETTINGS_PATH).set({ activeDraftLimit: limit, updatedAt: FieldValue.serverTimestamp(), updatedBy: adminUid }, { merge: true });
  return { activeDraftLimit: limit };
}
