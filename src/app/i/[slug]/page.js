import { notFound } from "next/navigation";
import { getFirebaseAdminFirestore } from "@/lib/server/firebaseAdmin";
import { collectMediaPaths } from "@/lib/server/publicationService";
import { getSupabaseServerClient, getInvitationMediaBucket, getAudioLibraryBucket } from "@/lib/server/supabaseServer";
import TemplateRenderer from "@/invitation-templates/TemplateRenderer";

export const metadata = { robots: { index: false, follow: false } };

async function withGuestMedia(value, slug) {
  if (Array.isArray(value)) return Promise.all(value.map((item) => withGuestMedia(item, slug)));
  if (!value || typeof value !== "object") return value;
  if (value instanceof Date) return value.toISOString();
  if (typeof value.toDate === "function") return value.toDate().toISOString();
  const next = Object.fromEntries(await Promise.all(Object.entries(value).map(async ([key, item]) => [key, await withGuestMedia(item, slug)])));
  if (next.path && next.mimeType === "image/webp") {
    const { data } = await getSupabaseServerClient().storage.from(getInvitationMediaBucket()).createSignedUrl(next.path, 900);
    if (data?.signedUrl) next.src = data.signedUrl;
  }
  if (next.path && next.mimeType === "audio/mpeg") {
    const { data } = await getSupabaseServerClient().storage.from(getAudioLibraryBucket()).createSignedUrl(next.path, 900);
    if (data?.signedUrl) next.url = data.signedUrl;
  }
  return next;
}

export default async function GuestInvitationPage({ params }) {
  const { slug } = await params;
  const snapshot = await getFirebaseAdminFirestore().doc(`publicInvitations/${slug}`).get();
  if (!snapshot.exists) notFound();
  const publicInvitation = await withGuestMedia(snapshot.data(), slug);
  const invitation = { ...publicInvitation, theme: publicInvitation.theme || {} };
  return <TemplateRenderer templateId={invitation.templateId} invitation={{ ...invitation, ...invitation.content, theme: invitation.theme }} mode="guest" />;
}
