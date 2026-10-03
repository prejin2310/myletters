# Phase 8C media notes

Customer images use Firebase Authentication for identity. The browser sends its Firebase ID token to `/api/invitations/media`; the route verifies the token with Firebase Admin, checks the Firestore invitation owner, processes the image, and uploads only a WebP object through the server-only Supabase client.

Storage paths are generated as `{verifiedFirebaseUid}/{invitationId}/{randomMediaId}.webp`. Firestore stores only `{ path, width, height, mimeType, size }`. Signed URLs are issued for 15 minutes by the same authenticated API and are never stored in Firestore.

The client rejects files over 5 MB before upload. The API enforces the same limit, accepts JPEG, PNG, WebP, HEIC, and HEIF, converts HEIC/HEIF when needed, corrects orientation, resizes to a maximum 1600px long edge without upscaling, and encodes WebP at bounded adaptive quality (85, then 82/78 if needed).

Uploads and removals are local editor changes until the existing **Save Draft** action succeeds. The old object is therefore not deleted during replacement or removal. An upload made and then abandoned is an orphan; this phase intentionally does not run client timers or destructive cleanup. A future trusted scheduled cleanup should read expired/unpublished drafts and delete only objects under the verified owner's `{uid}/{invitationId}/` prefix, including abandoned objects after an explicit orphan policy is defined. Delete Draft currently removes Firestore only and does not perform browser-side recursive Storage deletion.

Required server environment variables are `FIREBASE_ADMIN_PROJECT_ID`, `FIREBASE_ADMIN_CLIENT_EMAIL`, `FIREBASE_ADMIN_PRIVATE_KEY`, `SUPABASE_SECRET_KEY`, and `SUPABASE_INVITATION_MEDIA_BUCKET`. `SUPABASE_SECRET_KEY` must remain server-only. No Supabase Storage policies were changed; the private bucket remains private and has no anonymous customer mutation policy.

The HEIC dependency is imported only from the server image-processing path. The build emits the dependency's existing WASM-loader warning, but the privileged module is not imported by client components.
