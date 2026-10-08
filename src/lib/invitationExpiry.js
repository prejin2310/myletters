import { DRAFT_RETENTION_DAYS, DRAFT_WARNING_DAYS } from "@/lib/invitationPolicy";

export function asInvitationDate(value) {
  if (!value) return null;
  if (typeof value.toDate === "function") return value.toDate();
  if (value instanceof Date) return value;
  if (typeof value.seconds === "number") return new Date(value.seconds * 1000);
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function getLastSavedAt(invitation) {
  return asInvitationDate(invitation?.lastActiveAt || invitation?.updatedAt || invitation?.createdAt);
}

export function getDraftExpiry(invitation, now = new Date()) {
  const lastSavedAt = getLastSavedAt(invitation);
  if (!lastSavedAt) return { daysLeft: null, expiresAt: null, isNearExpiry: false, isExpired: false };
  const expiresAt = new Date(lastSavedAt.getTime() + DRAFT_RETENTION_DAYS * 86400000);
  const daysLeft = Math.max(0, Math.ceil((expiresAt.getTime() - now.getTime()) / 86400000));
  return { daysLeft, expiresAt, isNearExpiry: daysLeft <= DRAFT_WARNING_DAYS, isExpired: expiresAt.getTime() <= now.getTime() };
}

export function formatDraftExpiry(invitation, now = new Date()) {
  const { daysLeft } = getDraftExpiry(invitation, now);
  if (daysLeft === null) return "Expiry is being calculated";
  if (daysLeft === 0) return "Expires today";
  if (daysLeft === 1) return "Expires tomorrow";
  return `Expires in ${daysLeft} days`;
}

export function formatLastEdited(value, now = new Date()) {
  const date = asInvitationDate(value);
  if (!date) return "Last edited recently";
  const days = Math.floor((now.getTime() - date.getTime()) / 86400000);
  if (days <= 0) return "Last edited today";
  if (days === 1) return "Last edited yesterday";
  return `Last edited ${days} days ago`;
}
