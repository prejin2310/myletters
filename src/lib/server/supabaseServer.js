import "server-only";

import { createClient } from "@supabase/supabase-js";

let client;

function validateServerEnvironment() {
  const missing = ["NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SECRET_KEY"].find((name) => !process.env[name]);
  if (missing) throw new Error(`Missing required server environment variable: ${missing}`);
}

export function getSupabaseServerClient() {
  validateServerEnvironment();
  if (!client) {
    client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
      auth: { autoRefreshToken: false, persistSession: false }
    });
  }
  return client;
}

export function getInvitationMediaBucket() {
  return process.env.SUPABASE_INVITATION_MEDIA_BUCKET || "invitation-media";
}

export function getAudioLibraryBucket() {
  return process.env.SUPABASE_AUDIO_LIBRARY_BUCKET || getInvitationMediaBucket();
}
