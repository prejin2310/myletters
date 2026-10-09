import "server-only";
/* global fetch, Buffer */
import crypto from "node:crypto";

const API_VERSION = "2025-01-01";
const SANDBOX_API = "https://sandbox.cashfree.com/pg";
const PRODUCTION_API = "https://api.cashfree.com/pg";

export function getCashfreeConfig() {
  // Netlify sets CONTEXT to "production" only for the live site. Preview and
  // local environments deliberately use Cashfree's sandbox.
  const environment = process.env.CONTEXT === "production" ? "production" : "sandbox";
  const clientId = process.env.CASHFREE_CLIENT_ID;
  const clientSecret = process.env.CASHFREE_CLIENT_SECRET;
  if (!clientId || !clientSecret) throw new Error("Cashfree is not configured.");
  return { environment, clientId, clientSecret, apiVersion: API_VERSION, baseUrl: environment === "production" ? PRODUCTION_API : SANDBOX_API };
}

async function cashfreeFetch(path, options = {}) {
  const config = getCashfreeConfig();
  const response = await fetch(`${config.baseUrl}${path}`, {
    ...options,
    headers: { "content-type": "application/json", "x-api-version": config.apiVersion, "x-client-id": config.clientId, "x-client-secret": config.clientSecret, ...(options.headers || {}) }
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) { const error = new Error("Cashfree request failed."); error.status = response.status; error.providerBody = body; throw error; }
  return body;
}

export function createCashfreeOrder(payload) {
  return cashfreeFetch("/orders", { method: "POST", headers: { "x-idempotency-key": payload.order_id }, body: JSON.stringify(payload) });
}

export function getCashfreeOrder(orderId) { return cashfreeFetch(`/orders/${encodeURIComponent(orderId)}`); }
export function getCashfreePayments(orderId) { return cashfreeFetch(`/orders/${encodeURIComponent(orderId)}/payments`); }

export function verifyCashfreeWebhook({ rawBody, signature, timestamp }) {
  const config = getCashfreeConfig();
  if (!signature || !timestamp || !rawBody) return false;
  const expected = crypto.createHmac("sha256", config.clientSecret).update(`${timestamp}${rawBody}`).digest("base64");
  return expected.length === signature.length && crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

export function newInternalOrderId() { return `ml_${crypto.randomUUID().replaceAll("-", "")}`; }
