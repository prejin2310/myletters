"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getInvitationDraft } from "@/lib/services/invitationService";
import { getInvitationDisplayTitle } from "@/invitation-templates/registry";
import { getTemplateById } from "@/invitation-templates/catalog";
import { useAuth } from "@/components/auth/AuthProvider";

export default function PublishDetailsShell() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [state, setState] = useState({ status: "loading", draft: null, error: "" });
  const loadDraft = useCallback(async () => {
    if (!user || !id) return;
    setState({ status: "loading", draft: null, error: "" });
    try {
      const draft = await getInvitationDraft({ user, invitationId: id });
      if (!draft) setState({ status: "error", draft: null, error: "That invitation is unavailable." });
      else setState({ status: "ready", draft, error: "" });
    } catch (error) {
      console.error("Publishing details load failed:", error);
      setState({ status: "error", draft: null, error: "We couldn't load the publishing details. Please try again." });
    }
  }, [id, user]);

  useEffect(() => { loadDraft(); }, [loadDraft]);
  if (state.status === "loading") return <main className="grid min-h-svh place-items-center bg-surface-subtle px-6 text-center text-sm text-muted-foreground" role="status">Preparing publishing details...</main>;
  if (state.status === "error") return <main className="grid min-h-svh place-items-center bg-surface-subtle px-6 text-center"><div><p className="text-sm text-muted-foreground" role="alert">{state.error}</p><button type="button" onClick={loadDraft} className="mt-5 min-h-11 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white">Retry</button></div></main>;

  const { draft } = state;
  const template = getTemplateById(draft.templateId);
  const title = getInvitationDisplayTitle(draft.templateId, draft.content);
  return <main className="min-h-svh bg-surface-subtle px-5 py-6 sm:px-8 sm:py-10"><div className="mx-auto max-w-2xl"><button type="button" onClick={() => router.push(`/customize/${draft.templateId}`)} className="min-h-11 rounded-lg px-1 text-sm font-bold text-primary">← Back to editing</button><div className="mt-8 rounded-2xl bg-white p-6 shadow-[0_18px_60px_rgba(70,17,38,.08)] sm:p-10"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-rose">Publishing details</p><h1 className="mt-2 font-display text-4xl font-semibold text-foreground">Publish your invitation</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">Review your invitation details before payment. A unique shareable link will be created after successful payment.</p><div className="mt-8 border-y border-border py-6"><h2 className="font-display text-2xl font-semibold text-foreground">Invitation</h2><dl className="mt-5 grid gap-4 text-sm sm:grid-cols-[11rem_1fr]"><dt className="font-semibold text-muted-foreground">Template</dt><dd className="text-foreground">{template?.name || "Unavailable"}</dd><dt className="font-semibold text-muted-foreground">Invitation name</dt><dd className="text-foreground">{title}</dd><dt className="font-semibold text-muted-foreground">Status</dt><dd className="capitalize text-foreground">{draft.status || "draft"}</dd></dl></div><div className="border-b border-border py-6"><h2 className="font-display text-2xl font-semibold text-foreground">Publishing</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">Your invitation will receive a unique shareable link after payment. Payment and publishing are completed in the next step.</p></div><div className="flex items-end justify-between gap-4 py-6"><div><p className="text-sm font-semibold text-muted-foreground">Price</p><p className="mt-1 text-2xl font-semibold text-foreground">{template?.price || "Shown at payment"}</p></div><span className="text-xs text-muted-foreground">Status remains Draft</span></div><div className="flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:justify-between"><button type="button" onClick={() => router.push(`/customize/${draft.templateId}`)} className="min-h-11 rounded-lg border border-border px-4 text-sm font-bold text-primary">Back to editing</button><button type="button" disabled className="min-h-11 rounded-lg bg-primary px-4 text-sm font-bold text-white opacity-50">Continue to payment</button></div></div></div></main>;
}
