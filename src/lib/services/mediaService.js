export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

function friendlyUploadError(code) {
  if (code === "IMAGE_TOO_LARGE") return "Please choose an image smaller than 5 MB.";
  if (code === "UNSUPPORTED_IMAGE") return "Unsupported image format.";
  if (code === "IMAGE_PROCESSING_FAILED") return "We couldn't process this photo.";
  return "We couldn't upload this photo. Please try again.";
}

async function authorizedFetch(user, input, init = {}) {
  const token = await user.getIdToken();
  const headers = new globalThis.Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);
  return globalThis.fetch(input, { ...init, headers });
}

export async function uploadInvitationImage({ user, invitationId, file }) {
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("Please choose an image smaller than 5 MB.");
  const form = new globalThis.FormData();
  form.set("file", file);
  form.set("invitationId", invitationId);
  const response = await authorizedFetch(user, "/api/invitations/media", { method: "POST", body: form });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(friendlyUploadError(result.code));
  return result;
}

export async function getInvitationMediaUrl({ user, invitationId, path }) {
  const query = new globalThis.URLSearchParams({ invitationId, path });
  const response = await authorizedFetch(user, `/api/invitations/media?${query}`);
  if (!response.ok) throw new Error("Unable to load invitation media.");
  return (await response.json()).url;
}
