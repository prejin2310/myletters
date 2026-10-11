import "server-only";

import { getFirebaseAdminFirestore } from "@/lib/server/firebaseAdmin";
import { MAX_ACTIVE_DRAFTS } from "@/lib/invitationPolicy";

export const DRAFT_LIMIT_SETTINGS_PATH = "platformSettings/editor";

export function normalizeDraftLimit(value) {
  const limit = Number(value);
  return Number.isInteger(limit) && limit >= 1 && limit <= 12 ? limit : MAX_ACTIVE_DRAFTS;
}

export async function getActiveDraftLimit() {
  const settings = await getFirebaseAdminFirestore().doc(DRAFT_LIMIT_SETTINGS_PATH).get();
  return normalizeDraftLimit(settings.data()?.activeDraftLimit);
}
