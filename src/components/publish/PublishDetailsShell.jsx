"use client";
/* global fetch, window */

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getInvitationDraft } from "@/lib/services/invitationService";
import { getInvitationDisplayTitle } from "@/invitation-templates/registry";
import { getTemplateById } from "@/invitation-templates/catalog";
import { useAuth } from "@/components/auth/AuthProvider";
import { useToast } from "@/components/ui/ToastProvider";

export default function PublishDetailsShell() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const [state, setState] = useState({ status: "loading" });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  const load = useCallback(async () => {
    if (!user) return;
    try {
      const draft = await getInvitationDraft({ user, invitationId: id });
      setState(draft ? { status: "ready", draft } : { status: "error", error: "That invitation is unavailable." });
    } catch {
      setState({ status: "error", error: "We couldn't load the publishing details. Please try again." });
    }
  }, [id, user]);

  useEffect(() => { load(); }, [load]);

  async function pay() {
    setBusy(true);
    try {
      const response = await fetch("/api/payments/cashfree/create-order", {
        method: "POST",
        headers: { "content-type": "application/json", Authorization: `Bearer ${await user.getIdToken()}` },
        body: JSON.stringify({ invitationId: id })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      if (data.free || data.alreadyPublished) {
        setResult({ slug: data.slug || data.publicationId });
        return;
      }
      if (!window.Cashfree) throw new Error("Checkout is still loading. Please try again.");
      const cashfree = window.Cashfree({ mode: process.env.NEXT_PUBLIC_CASHFREE_ENV === "production" ? "production" : "sandbox" });
      await cashfree.checkout({ paymentSessionId: data.paymentSessionId, redirectTarget: "_self" });
    } catch (error) {
      toast.error(error.message === "A phone number is required before payment." ? "Add a phone number in Account before paying." : "We couldn't start the payment. Please try again.", "Payment unavailable");
    } finally {
      setBusy(false);
    }
  }

  if (state.status === "loading") return <main className="grid min-h-svh place-items-center" role="status">Preparing publishing details...</main>;
  if (state.status === "error") return <main className="grid min-h-svh place-items-center" role="alert">{state.error}</main>;

  const { draft } = state;
  const template = getTemplateById(draft.templateId);
  const title = getInvitationDisplayTitle(draft.templateId, draft.content);
  if (result?.slug) return <main className="grid min-h-svh place-items-center bg-surface-subtle px-5"><section className="w-full max-w-lg rounded-2xl bg-white p-8 text-center shadow-xl"><h1 className="font-display text-4xl font-semibold">Your invitation is live 🎉</h1><p className="mt-4 break-all text-sm text-primary">{window.location.origin}/i/{result.slug}</p><a href={`/i/${result.slug}`} className="mt-6 inline-flex rounded-lg bg-primary px-4 py-3 text-sm font-bold text-white">View invitation</a></section></main>;

  return <main className="min-h-svh bg-surface-subtle px-5 py-24"><div className="mx-auto max-w-2xl rounded-2xl bg-white p-6 shadow-xl sm:p-10"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-rose">Publish review</p><h1 className="mt-2 font-display text-4xl font-semibold">Publish your invitation</h1><p className="mt-3 text-sm text-muted-foreground">Payment is verified server-side before a guest link is created.</p><dl className="mt-8 grid gap-4 border-y border-border py-6 text-sm sm:grid-cols-[10rem_1fr]"><dt className="font-semibold text-muted-foreground">Template</dt><dd>{template?.name || draft.templateId}</dd><dt className="font-semibold text-muted-foreground">Invitation</dt><dd>{title}</dd><dt className="font-semibold text-muted-foreground">Price</dt><dd>{template?.price || "Secure checkout"}</dd></dl><button onClick={() => setDialogOpen(true)} className="mt-6 min-h-12 w-full rounded-xl bg-primary px-4 py-3 text-sm font-bold text-white">Pay &amp; Publish</button></div>{dialogOpen ? <div className="fixed inset-0 z-50 grid place-items-center bg-primary-deep/35 px-5"><section role="dialog" aria-modal="true" className="w-full max-w-md rounded-2xl bg-white p-6"><h2 className="font-display text-3xl font-semibold">Pay &amp; publish?</h2><p className="mt-3 text-sm text-muted-foreground">Cashfree secure sandbox checkout will open next.</p><div className="mt-6 flex justify-end gap-2"><button onClick={() => setDialogOpen(false)} className="px-4 py-3 text-sm font-bold">Cancel</button><button onClick={pay} disabled={busy} className="rounded-lg bg-primary px-4 py-3 text-sm font-bold text-white">{busy ? "Starting..." : "Continue to payment"}</button></div></section></div> : null}</main>;
}
