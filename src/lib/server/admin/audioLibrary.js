/* global Buffer */
import "server-only";

import { randomUUID } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { getFirebaseAdminFirestore } from "@/lib/server/firebaseAdmin";
import { getAudioLibraryBucket, getSupabaseServerClient } from "@/lib/server/supabaseServer";

export const AUDIO_MAX_BYTES = 15 * 1024 * 1024;
export const AUDIO_CATEGORIES = ["Ceremony", "Romantic", "Traditional", "Celebration", "Ambient", "Other"];
export const AUDIO_MOODS = ["Elegant", "Joyful", "Romantic", "Sacred", "Calm", "Festive", "Other"];
export const AUDIO_LICENSES = ["owned", "royalty-free", "licensed"];

const clean = (value, max = 200) => typeof value === "string" ? value.trim().slice(0, max) : "";
const iso = (value) => value?.toDate?.()?.toISOString?.() || null;

function metadata(input) {
  const name = clean(input.name, 100);
  const category = clean(input.category, 40);
  const mood = clean(input.mood, 40);
  const licenseType = clean(input.licenseType, 30);
  const licenseInfo = clean(input.licenseInfo, 500);
  const duration = Number(input.duration);
  const rightsConfirmed = input.rightsConfirmed === true || input.rightsConfirmed === "true";
  if (!name || !AUDIO_CATEGORIES.includes(category) || !AUDIO_MOODS.includes(mood)) throw new Error("Invalid track metadata.");
  if (!AUDIO_LICENSES.includes(licenseType) || !licenseInfo || !rightsConfirmed) throw new Error("Commercial usage rights must be confirmed.");
  if (!Number.isFinite(duration) || duration < 1 || duration > 3600) throw new Error("Invalid audio duration.");
  return { name, category, mood, duration: Math.round(duration), licenseType, licenseInfo, rightsConfirmed: true, commercialUseAllowed: true };
}

function isMp3(buffer, file) {
  const type = clean(file.type, 80).toLowerCase();
  const extension = /\.mp3$/i.test(file.name || "");
  const id3 = buffer.length >= 3 && buffer.subarray(0, 3).toString("ascii") === "ID3";
  const frame = buffer.length >= 2 && buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0;
  return extension && ["audio/mpeg", "audio/mp3", "audio/x-mp3"].includes(type) && (id3 || frame);
}

async function readFile(file) {
  if (!file || typeof file.arrayBuffer !== "function" || file.size < 1) throw new Error("An MP3 file is required.");
  if (file.size > AUDIO_MAX_BYTES) throw new Error("Audio files must be 15 MB or smaller.");
  const buffer = Buffer.from(await file.arrayBuffer());
  if (!isMp3(buffer, file)) throw new Error("Only valid MP3 audio is accepted.");
  return buffer;
}

function serialize(document, signedUrl = "") {
  const data = document.data();
  return { id: document.id, ...data, uploadedAt: iso(data.uploadedAt), updatedAt: iso(data.updatedAt), deletedAt: iso(data.deletedAt), signedUrl };
}

async function signed(path) {
  if (!path) return "";
  const { data } = await getSupabaseServerClient().storage.from(getAudioLibraryBucket()).createSignedUrl(path, 900);
  return data?.signedUrl || "";
}

export async function listAdminAudio() {
  const snapshot = await getFirebaseAdminFirestore().collection("audioLibrary").orderBy("uploadedAt", "desc").limit(200).get();
  return Promise.all(snapshot.docs.map(async (document) => serialize(document, await signed(document.data().path))));
}

export async function listAudioChoices() {
  try {
    const snapshot = await getFirebaseAdminFirestore().collection("audioLibrary").where("active", "==", true).get();
    const documents = snapshot.docs.filter((item) => item.data().commercialUseAllowed === true && item.data().status !== "deleted");
    return Promise.all(documents.map(async (document) => serialize(document, await signed(document.data().path))));
  } catch (error) {
    console.error("Unable to load audio choices.", error);
    return [];
  }
}

async function upload(trackId, file) {
  const buffer = await readFile(file);
  const path = `audio-library/${trackId}/${randomUUID()}.mp3`;
  const bucket = getSupabaseServerClient().storage.from(getAudioLibraryBucket());
  const { error } = await bucket.upload(path, buffer, { contentType: "audio/mpeg", cacheControl: "31536000", upsert: false });
  if (error) throw new Error("Audio upload failed.");
  return { path, size: buffer.length, mimeType: "audio/mpeg" };
}

export async function createAudioTrack({ file, input, adminUid }) {
  const values = metadata(input); const db = getFirebaseAdminFirestore(); const ref = db.collection("audioLibrary").doc();
  const asset = await upload(ref.id, file);
  try {
    const batch = db.batch();
    batch.set(ref, { ...values, ...asset, active: input.active === true || input.active === "true", status: input.active === true || input.active === "true" ? "active" : "inactive", uploadedAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp(), uploadedBy: adminUid });
    batch.set(db.collection("adminAudit").doc(), { adminUid, action: "audio.created", targetType: "audio", targetId: ref.id, timestamp: FieldValue.serverTimestamp() });
    await batch.commit();
  } catch (error) { await getSupabaseServerClient().storage.from(getAudioLibraryBucket()).remove([asset.path]); throw error; }
  return ref.id;
}

export async function updateAudioTrack({ trackId, input, adminUid }) {
  const values = metadata(input); const db = getFirebaseAdminFirestore(); const ref = db.doc(`audioLibrary/${trackId}`); const current = await ref.get();
  if (!current.exists || current.data().status === "deleted") throw new Error("Track not found.");
  const active = Boolean(input.active);
  const batch = db.batch();
  batch.update(ref, { ...values, active, status: active ? "active" : "inactive", updatedAt: FieldValue.serverTimestamp(), updatedBy: adminUid });
  batch.set(db.collection("adminAudit").doc(), { adminUid, action: active === current.data().active ? "audio.updated" : active ? "audio.activated" : "audio.deactivated", targetType: "audio", targetId: trackId, timestamp: FieldValue.serverTimestamp() });
  await batch.commit();
}

export async function replaceAudioTrack({ trackId, file, duration, adminUid }) {
  const db = getFirebaseAdminFirestore(); const ref = db.doc(`audioLibrary/${trackId}`); const current = await ref.get();
  if (!current.exists || current.data().status === "deleted") throw new Error("Track not found.");
  const seconds = Number(duration); if (!Number.isFinite(seconds) || seconds < 1 || seconds > 3600) throw new Error("Invalid audio duration.");
  const asset = await upload(trackId, file);
  try {
    const old = { path: current.data().path, size: current.data().size || null, mimeType: "audio/mpeg", replacedAt: new Date().toISOString() };
    const batch = db.batch();
    batch.update(ref, { ...asset, duration: Math.round(seconds), previousAssets: FieldValue.arrayUnion(old), updatedAt: FieldValue.serverTimestamp(), updatedBy: adminUid });
    batch.set(db.collection("adminAudit").doc(), { adminUid, action: "audio.replaced", targetType: "audio", targetId: trackId, timestamp: FieldValue.serverTimestamp() });
    await batch.commit();
  } catch (error) { await getSupabaseServerClient().storage.from(getAudioLibraryBucket()).remove([asset.path]); throw error; }
}

export async function deleteAudioTrack({ trackId, adminUid }) {
  const db = getFirebaseAdminFirestore(); const ref = db.doc(`audioLibrary/${trackId}`); const current = await ref.get();
  if (!current.exists) throw new Error("Track not found.");
  const batch = db.batch();
  batch.update(ref, { active: false, status: "deleted", deletedAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp(), updatedBy: adminUid });
  batch.set(db.collection("adminAudit").doc(), { adminUid, action: "audio.deleted", targetType: "audio", targetId: trackId, storageRetained: true, timestamp: FieldValue.serverTimestamp() });
  await batch.commit();
}

export async function getCustomerAudio({ invitationId, uid }) {
  const db = getFirebaseAdminFirestore(); const invitation = await db.doc(`invitations/${invitationId}`).get();
  if (!invitation.exists || invitation.data().ownerId !== uid) throw new Error("Forbidden.");
  const active = await db.collection("audioLibrary").where("active", "==", true).get();
  const selectedId = invitation.data().content?.music?.trackId || "";
  const map = new Map(active.docs.filter((item) => item.data().commercialUseAllowed === true && item.data().status !== "deleted").map((item) => [item.id, item]));
  if (selectedId && !map.has(selectedId)) { const selected = await db.doc(`audioLibrary/${selectedId}`).get(); if (selected.exists) map.set(selected.id, selected); }
  const template = await db.doc(`templates/${invitation.data().templateId}`).get();
  const tracks = await Promise.all([...map.values()].map(async (document) => serialize(document, await signed(document.data().path))));
  return { tracks, defaultTrackId: template.data()?.defaultMusic?.trackId || "" };
}
