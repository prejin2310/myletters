export function getUserFacingError(error, action = "general") {
  const code = error?.code || "";

  if (code === "auth/popup-closed-by-user") return "Sign-in was cancelled. You can try again.";
  if (code === "auth/popup-blocked") return "Your browser blocked the sign-in window. Please allow popups and try again.";
  if (code === "auth/network-request-failed" || code === "unavailable") return "You're offline or your connection is unstable. Please try again.";
  if (code === "permission-denied" || code === "firestore/permission-denied") return "We couldn't save your details. Please sign in again and retry.";
  if (code === "failed-precondition") return "We're having trouble connecting right now. Please try again.";
  if (action === "sign-in") return "We couldn't sign you in. Please try again.";
  if (action === "profile") return "We couldn't save your details. Please try again.";
  return "Something went wrong. Please try again.";
}

export function normalizeIndianWhatsApp(value) {
  const digits = String(value || "").replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(digits) ? `+91${digits}` : "";
}

export function validateProfile({ name, place, whatsapp }) {
  if (!String(name || "").trim()) return { field: "name", message: "Please enter your name." };
  if (!String(place || "").trim()) return { field: "place", message: "Please enter your place." };
  if (!normalizeIndianWhatsApp(whatsapp)) return { field: "whatsapp", message: "Enter a valid 10-digit WhatsApp number." };
  return null;
}
