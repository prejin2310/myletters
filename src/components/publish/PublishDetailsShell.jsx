"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getInvitationDraft } from "@/lib/services/invitationService";
import { getInvitationDisplayTitle } from "@/invitation-templates/registry";
import { getTemplateById } from "@/invitation-templates/catalog";
import { useAuth } from "@/components/auth/AuthProvider";
import { useToast } from "@/components/ui/ToastProvider";

export default function PublishDetailsShell() {
  const { id } = useParams();
  const router = useRouter();
  const { user, isAdmin } = useAuth();
  const toast = useToast();
  const [state, setState] = useState({ status: "loading", draft: null, error: "" });
  const [dialog, setDialog] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [result, setResult] = useState(null);

  const loadDraft = useCallback(async () => {
    if (!user || !id) return;
    setState({ status: "loading", draft: null, error: "" });
    try {
      const draft = await getInvitationDraft({ user, invitationId: id });
      setState(draft ? { status: "ready", draft, error: "" } : { status: "error", draft: null, error: "That invitation is unavailable." });
    } catch (error) {
      console.error(error);
      setState({ status: "error", draft: null, error: "We couldn't load the publishing details. Please try again." });
    }
  }, [id, user]);

  useEffect(() => { loadDraft(); }, [loadDraft]);

  async function testPublish() {
    if (!user || publishing) return;
    setPublishing(true);
    try {
      const response = await globalThis.fetch(`/api/invitations/${id}/test-publish`, { method: "POST", headers: { Authorization: `Bearer ${await user.getIdToken()}` } });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.code || "PUBLISH_FAILED");
      setResult(data);
      setDialog(false);
    } catch (error) {
      const messages = { FORBIDDEN: "You don't have permission to use Test Publish.", INVALID_INVITATION: "This invitation isn't ready to publish yet." };
      toast.error(messages[error.message] || "We couldn't publish this invitation. Please try again.", "Publish failed");
    } finally { setPublishing(false); }
  }

  async function copyLink() {
    await globalThis.navigator.clipboard.writeText(`${globalThis.window.location.origin}/i/${result.slug}`);
    toast.success("Link copied", "Link copied");
  }

  if (state.status === "loading") return <main className="grid min-h-svh place-items-center px-5 pt-24 text-sm text-muted-foreground" role="status">Preparing publishing details...</main>;
  if (state.status === "error") return <main className="grid min-h-svh place-items-center px-6 pt-24 text-center"><div><p role="alert">{state.error}</p><button type="button" onClick={loadDraft} className="mt-5 min-h-11 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white">Retry</button></div></main>;

  const { draft } = state;
  const template = getTemplateById(draft.templateId);
  const title = getInvitationDisplayTitle(draft.templateId, draft.content);

  if (result) return <main className="grid min-h-svh place-items-center bg-surface-subtle px-5 pt-24 sm:pt-28"><section className="w-full max-w-lg rounded-2xl bg-white p-7 text-center shadow-xl sm:p-10"><h1 className="font-display text-4xl font-semibold">Invitation published for testing</h1><p className="mt-3 text-sm text-muted-foreground">Your guest invitation is ready.</p><p className="mt-6 break-all rounded-xl bg-surface-subtle px-4 py-3 text-sm text-primary">{globalThis.window.location.origin}/i/{result.slug}</p><div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center"><a href={`/i/${result.slug}`} target="_blank" rel="noreferrer" className="min-h-11 rounded-lg bg-primary px-4 py-3 text-center text-sm font-bold text-white">View invitation</a><button type="button" onClick={copyLink} className="min-h-11 rounded-lg border border-border px-4 py-3 text-sm font-bold text-primary">Copy link</button><button type="button" onClick={() => router.push("/")} className="min-h-11 rounded-lg px-4 py-3 text-sm font-bold text-muted-foreground transition hover:bg-surface-subtle hover:text-primary sm:basis-full">Go to Homepage</button></div></section></main>;

  return <main className="min-h-svh bg-surface-subtle px-5 py-6 pt-24 sm:px-8 sm:py-10 sm:pt-32"><div className="mx-auto max-w-2xl"><button type="button" onClick={() => router.push(`/customize/${draft.templateId}`)} className="min-h-11 px-1 text-sm font-bold text-primary">â† Back to editing</button><div className="mt-8 rounded-2xl bg-white p-6 shadow-xl sm:p-10"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-rose">Publishing details</p><h1 className="mt-2 font-display text-4xl font-semibold">Publish your invitation</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">Review your invitation details before payment. A unique shareable link will be created after successful payment.</p><dl className="mt-8 grid gap-4 border-y border-border py-6 text-sm sm:grid-cols-[11rem_1fr]"><dt className="font-semibold text-muted-foreground">Template</dt><dd>{template?.name || "Unavailable"}</dd><dt className="font-semibold text-muted-foreground">Invitation name</dt><dd>{title}</dd><dt className="font-semibold text-muted-foreground">Status</dt><dd className="capitalize">{draft.status || "draft"}</dd></dl>{isAdmin ? <section className="border-b border-border py-6"><h2 className="font-display text-2xl font-semibold">Development tools</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">Publish this invitation without payment for end-to-end testing.</p><button type="button" onClick={() => setDialog(true)} disabled={publishing || draft.status !== "draft"} className="mt-4 min-h-11 rounded-lg border border-primary px-4 py-3 text-sm font-bold text-primary disabled:opacity-50">{publishing ? "Publishing..." : "Test Publish"}</button></section> : null}<div className="flex items-end justify-between gap-4 py-6"><div><p className="text-sm font-semibold text-muted-foreground">Price</p><p className="mt-1 text-2xl font-semibold">{template?.price || "Shown at payment"}</p></div><span className="text-xs text-muted-foreground">Status remains Draft</span></div><div className="flex gap-3 border-t border-border pt-6"><button type="button" onClick={() => router.push(`/customize/${draft.templateId}`)} className="min-h-11 rounded-lg border border-border px-4 py-3 text-sm font-bold text-primary">Back to editing</button><button type="button" disabled className="min-h-11 rounded-lg bg-primary px-4 py-3 text-sm font-bold text-white opacity-50">Continue to payment</button></div></div></div>{dialog ? <div className="fixed inset-0 z-50 grid place-items-center bg-primary-deep/35 px-5"><div role="dialog" aria-modal="true" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"><h2 className="font-display text-2xl font-semibold">Test publish this invitation?</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">This bypasses payment for testing and creates a real guest link. It will be marked as a test publication.</p><div className="mt-6 flex justify-end gap-2"><button type="button" onClick={() => setDialog(false)} className="min-h-11 rounded-lg border border-border px-4 py-3 text-sm font-bold text-primary">Cancel</button><button type="button" onClick={testPublish} disabled={publishing} className="min-h-11 rounded-lg bg-primary px-4 py-3 text-sm font-bold text-white">{publishing ? "Publishing..." : "Test publish"}</button></div></div></div> : null}</main>;
}
