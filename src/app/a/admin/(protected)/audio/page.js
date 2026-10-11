import AdminAudioLibrary from "@/components/admin/AdminAudioLibrary";
import { listAdminAudio } from "@/lib/server/admin/audioLibrary";

export const dynamic = "force-dynamic";

export default async function AudioLibraryPage() {
  let tracks = []; let loadError = "";
  try { tracks = await listAdminAudio(); } catch { loadError = "The audio library could not be loaded."; }
  return <AdminAudioLibrary initialTracks={tracks} loadError={loadError} />;
}
