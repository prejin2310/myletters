"use client";
/* global fetch, window */

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, ChevronLeft, CreditCard, LoaderCircle, ShieldCheck, Smartphone } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { listUserInvitations } from "@/lib/services/invitationService";
import { getTemplateById } from "@/invitation-templates/catalog";

const inr = (amount) => `₹${Number(amount || 0).toLocaleString("en-IN")}`;

export default function DemoPayUShell() {
  const router = useRouter(); const searchParams = useSearchParams(); const { user, authReady } = useAuth(); const invitationId = searchParams.get("invitationId");
  const [method, setMethod] = useState("upi"); const [status, setStatus] = useState("ready"); const [error, setError] = useState(""); const [invitation, setInvitation] = useState(null);
  const processing = status === "processing";
  useEffect(() => { if (!authReady || !user || !invitationId) return; listUserInvitations({ user }).then((items) => setInvitation(items.find((item) => item.id === invitationId) || null)).catch(() => {}); }, [authReady, invitationId, user]);
  const template = invitation ? getTemplateById(invitation.templateId) : null;
  const templateFee = useMemo(() => Number((template?.price || "0").replace(/[^0-9]/g, "")) || 0, [template]);
  const discount = 0; const total = templateFee - discount;

  async function pay() { if (!invitationId || !user) return; setStatus("processing"); setError(""); try { await new Promise((resolve) => window.setTimeout(resolve, 700)); const response = await fetch("/api/publish/testing", { method:"POST", headers:{ "content-type":"application/json", Authorization:`Bearer ${await user.getIdToken()}` }, body:JSON.stringify({ invitationId }) }); const data = await response.json().catch(() => ({})); if (!response.ok) throw new Error(data.error || "Payment could not be completed."); setStatus("complete"); window.setTimeout(() => router.replace(`/publish/${encodeURIComponent(invitationId)}?published=${encodeURIComponent(data.slug)}`), 700); } catch (reason) { setError(reason.message || "Payment could not be completed."); setStatus("ready"); } }

  if (!invitationId) return <main className="publish-payment-page"><p className="checkout-missing">No invitation was selected.</p></main>;
  if (status === "complete") return <main className="publish-payment-page"><section className="checkout-complete"><span><Check size={26} /></span><p>PUBLISHING COMPLETE</p><h1>Your invitation is on its way live.</h1><small>Creating your shareable link...</small></section></main>;

  return <main className="publish-payment-page"><div className="publish-payment-shell"><header className="publish-payment-head"><button type="button" onClick={() => router.back()} disabled={processing} aria-label="Back"><ChevronLeft size={18} /></button><div><p>03 / PUBLISH YOUR INVITATION</p><h1>Review &amp; publish</h1></div><span><ShieldCheck size={14} /> TEST MODE</span></header><div className="publish-payment-layout"><section className="publish-preview"><p>INVITATION PREVIEW</p><div className="publish-preview-art">{template?.thumbnail ? <img src={template.thumbnail} alt={`${template.name} preview`} /> : <span>M</span>}</div><h2>{template?.name || "Your invitation"}</h2><span>{invitation?.title || "Ready to publish"}</span></section><section className="publish-payment-summary"><div className="publish-summary-head"><p>PAYMENT SUMMARY</p><span>Secure checkout</span></div><dl><div><dt>Template Fee</dt><dd>{inr(templateFee)}</dd></div><div><dt>Discount</dt><dd>- {inr(discount)}</dd></div><div><dt>Payment Gateway</dt><dd>{method === "upi" ? "UPI" : "Card"} <small>Test gateway</small></dd></div><div className="publish-total"><dt>Total</dt><dd>{inr(total)}</dd></div></dl><div className="publish-methods"><p>PAYMENT METHOD</p><div><button type="button" onClick={() => setMethod("upi")} className={method === "upi" ? "is-selected" : ""}><Smartphone size={17} /> UPI</button><button type="button" onClick={() => setMethod("card")} className={method === "card" ? "is-selected" : ""}><CreditCard size={17} /> Card</button></div></div>{error ? <p className="checkout-error" role="alert">{error}</p> : null}<button type="button" onClick={pay} disabled={processing} className="publish-payment-submit">{processing ? <><LoaderCircle size={16} className="animate-spin" /> Publishing...</> : "Publish invitation"}</button><p className="publish-payment-note"><b>Note:</b> This is a test payment flow. No payment will be collected while publishing.</p></section></div></div></main>;
}
