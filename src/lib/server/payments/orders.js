import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { getFirebaseAdminFirestore } from "@/lib/server/firebaseAdmin";
import { getTemplateMetadata } from "@/lib/server/templateMetadata";
import { createCashfreeOrder, getCashfreePayments, newInternalOrderId, getCashfreeConfig } from "@/lib/server/payments/cashfree";
import { publishInvitation } from "@/lib/server/publicationService";

const money = (value) => Number(value).toFixed(2);
const safeCustomerId = (uid) => `user_${String(uid).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40)}`;

export async function getOwnedOrder(orderId, uid) {
  const snap = await getFirebaseAdminFirestore().doc(`orders/${orderId}`).get();
  if (!snap.exists || snap.data()?.userId !== uid) { const error = new Error("Order is unavailable."); error.code = "forbidden"; throw error; }
  return { id: snap.id, ...snap.data() };
}

export async function createOrderForInvitation({ invitationId, uid, origin }) {
  const db = getFirebaseAdminFirestore();
  const invitationSnap = await db.doc(`invitations/${invitationId}`).get();
  if (!invitationSnap.exists || invitationSnap.data()?.ownerId !== uid) { const e = new Error("Invitation is not owned by this user."); e.code = "forbidden"; throw e; }
  const invitation = { id: invitationSnap.id, ...invitationSnap.data() };
  if (invitation.status !== "draft") {
    if (invitation.payment?.orderId) return { alreadyPublished: true, publicationId: invitation.slug, orderId: invitation.payment.orderId };
    const e = new Error("Invitation is not ready to publish."); e.code = "invalid-invitation"; throw e;
  }
  const template = await getTemplateMetadata(invitation.templateId);
  if (!template) { const e = new Error("Template is unavailable."); e.code = "invalid-invitation"; throw e; }
  const amount = Number(template.price);
  if (!Number.isInteger(amount) || amount < 0) throw new Error("Template price is invalid.");

  const config = getCashfreeConfig();
  const existing = await db.collection("orders").where("invitationId", "==", invitationId).where("paymentStatus", "in", ["pending", "paid"]).limit(10).get();
  const reusable = existing.docs.find((doc) => doc.data()?.userId === uid && doc.data()?.amount === amount && doc.data()?.environment === config.environment);
  if (reusable) {
    const order = { id: reusable.id, ...reusable.data() };
    if (order.paymentStatus === "paid") return { alreadyPublished: true, publicationId: invitation.slug, orderId: order.id };
    if (order.cashfree?.paymentSessionId) return { orderId: order.id, paymentSessionId: order.cashfree.paymentSessionId, amount: order.amount, currency: order.currency, cashfreeEnvironment: config.environment };
  }
  const orderId = newInternalOrderId();
  const profile = (await db.doc(`users/${uid}`).get()).data() || {};
  const phone = String(profile.phone || profile.phoneNumber || "").replace(/[^0-9+]/g, "");
  if (!phone || phone.length < 8) { const e = new Error("A phone number is required before payment."); e.code = "customer-details-required"; throw e; }
  const snapshot = { templateId: invitation.templateId, templateName: template.name, price: amount, currency: "INR", invitationId };
  if (amount === 0) {
    const result = await publishInvitation({ invitationId, authenticatedUser: { uid }, paymentContext: { mode: "free", status: "free", amount: 0, currency: "INR" } });
    return { free: true, ...result };
  }
  const cashfree = await createCashfreeOrder({ order_id: orderId, order_amount: amount, order_currency: "INR", customer_details: { customer_id: safeCustomerId(uid), customer_name: String(profile.name || "Customer").slice(0, 100), customer_email: String(profile.email || "").slice(0, 100), customer_phone: phone }, order_meta: { return_url: `${origin}/payment/return?order_id=${encodeURIComponent(orderId)}`, notify_url: `${origin}/api/webhooks/cashfree` } });
  await db.doc(`orders/${orderId}`).set({ userId: uid, invitationId, templateId: invitation.templateId, templateSnapshot: snapshot, amount, currency: "INR", environment: config.environment, provider: "cashfree", paymentStatus: "pending", orderStatus: "created", publicationStatus: "pending", cashfree: { orderId, cfOrderId: cashfree.cf_order_id || null, paymentSessionId: cashfree.payment_session_id }, publicationId: null, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp(), paidAt: null });
  return { orderId, paymentSessionId: cashfree.payment_session_id, amount, currency: "INR", cashfreeEnvironment: config.environment };
}

function providerState(payments) {
  const statuses = payments.map((item) => String(item.payment_status || "").toUpperCase());
  if (statuses.includes("SUCCESS")) return "paid";
  if (statuses.includes("USER_DROPPED")) return "user_dropped";
  if (statuses.includes("FAILED")) return "failed";
  return "pending";
}

export async function verifyAndProcessOrder(orderId, uid) {
  const order = await getOwnedOrder(orderId, uid);
  if (order.paymentStatus === "paid" && order.publicationId) return { status: "paid", slug: order.publicationId };
  const payments = await getCashfreePayments(order.cashfree.orderId);
  const state = providerState(Array.isArray(payments) ? payments : []);
  const db = getFirebaseAdminFirestore();
  if (state !== "paid") { await db.doc(`orders/${orderId}`).update({ paymentStatus: state, updatedAt: FieldValue.serverTimestamp() }); return { status: state }; }
  await db.doc(`orders/${orderId}`).update({ paymentStatus: "paid", paidAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
  try {
    const publication = await publishInvitation({ invitationId: order.invitationId, authenticatedUser: { uid: order.userId }, paymentContext: { mode: "cashfree", status: "paid", orderId, amount: order.amount, currency: order.currency } });
    await db.doc(`orders/${orderId}`).update({ publicationStatus: "published", publicationId: publication.slug, updatedAt: FieldValue.serverTimestamp() });
    return { status: "paid", ...publication };
  } catch (error) {
    await db.doc(`orders/${orderId}`).update({ publicationStatus: "error", updatedAt: FieldValue.serverTimestamp() });
    return { status: "paid", publicationPending: true };
  }
}

export async function processWebhookOrder({ orderId, paymentStatus, amount, currency, eventId }) {
  const db = getFirebaseAdminFirestore();
  const snap = await db.doc(`orders/${orderId}`).get();
  if (!snap.exists) return { ignored: true };
  const order = snap.data();
  if (order.provider !== "cashfree" || order.environment !== getCashfreeConfig().environment || Number(order.amount) !== Number(amount) || order.currency !== currency) return { ignored: true };
  if (eventId && (await db.doc(`orders/${orderId}/events/${eventId}`).get()).exists) return { duplicate: true };
  if (eventId) await db.doc(`orders/${orderId}/events/${eventId}`).set({ createdAt: FieldValue.serverTimestamp() });
  const mapped = String(paymentStatus).toUpperCase() === "SUCCESS" ? "paid" : String(paymentStatus).toUpperCase() === "USER_DROPPED" ? "user_dropped" : String(paymentStatus).toUpperCase() === "FAILED" ? "failed" : "pending";
  await db.doc(`orders/${orderId}`).update({ paymentStatus: mapped, ...(mapped === "paid" ? { paidAt: FieldValue.serverTimestamp() } : {}), updatedAt: FieldValue.serverTimestamp() });
  if (mapped === "paid") {
    try { const publication = await publishInvitation({ invitationId: order.invitationId, authenticatedUser: { uid: order.userId }, paymentContext: { mode: "cashfree", status: "paid", orderId, amount: order.amount, currency: order.currency } }); await db.doc(`orders/${orderId}`).update({ publicationStatus: "published", publicationId: publication.slug, updatedAt: FieldValue.serverTimestamp() }); } catch { await db.doc(`orders/${orderId}`).update({ publicationStatus: "error" }); }
  }
  return { processed: true };
}
