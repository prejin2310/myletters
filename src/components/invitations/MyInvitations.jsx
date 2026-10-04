"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth/AuthProvider";
import InvitationCard from "@/components/invitations/InvitationCard";
import { getTemplateById } from "@/invitation-templates/catalog";
import { listUserInvitations, deleteInvitationDraft, unpublishTestInvitation } from "@/lib/services/invitationService";
import { MAX_ACTIVE_DRAFTS } from "@/lib/invitationPolicy";
import { asInvitationDate } from "@/lib/invitationExpiry";
import { useToast } from "@/components/ui/ToastProvider";

const FILTERS = [{ id: "all", label: "All" }, { id: "draft", label: "Drafts" }];

export default function MyInvitations() {
  const { user, authReady, isAdmin } = useAuth();
  const toast = useToast();
  const [state, setState] = useState({ status: "loading", invitations: [], error: "" });
  const [filter, setFilter] = useState("all");
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [pendingUnpublish, setPendingUnpublish] = useState(null);
  const [unpublishing, setUnpublishing] = useState(false);

  const loadInvitations = useCallback(async () => {
    if (!authReady || !user) return;
    setState((current) => ({ ...current, status: "loading", error: "" }));
    try {
      const invitations = await listUserInvitations({ user });
      invitations.sort((a, b) => (asInvitationDate(b.lastActiveAt || b.updatedAt || b.createdAt)?.getTime() || 0) - (asInvitationDate(a.lastActiveAt || a.updatedAt || a.createdAt)?.getTime() || 0));
      setState({ status: "ready", invitations, error: "" });
    } catch (error) {
      console.error("Invitations could not be loaded:", error);
      setState({ status: "error", invitations: [], error: "We couldn't load your invitations. Please try again." });
    }
  }, [authReady, user]);

  useEffect(() => { loadInvitations(); }, [loadInvitations]);

  const hasPublished = state.invitations.some((invitation) => invitation.status === "published");
  const activeFilter = filter === "published" && !hasPublished ? "all" : filter;
  const visibleInvitations = useMemo(() => state.invitations.filter((invitation) => activeFilter === "all" || invitation.status === activeFilter), [activeFilter, state.invitations]);
  const drafts = state.invitations.filter((invitation) => invitation.status === "draft");

  async function confirmDelete() {
    if (!pendingDelete || deleting || !user) return;
    setDeleting(true);
    try {
      await deleteInvitationDraft({ user, invitationId: pendingDelete.id });
      setState((current) => ({ ...current, invitations: current.invitations.filter((invitation) => invitation.id !== pendingDelete.id) }));
      setPendingDelete(null);
      toast.success("Your draft has been deleted.", "Draft deleted");
    } catch (error) {
      console.error("Invitation draft deletion failed:", error);
      toast.error("We couldn't delete this draft. Please try again.", "Draft not deleted");
    } finally { setDeleting(false); }
  }

  async function confirmUnpublish() {
    if (!pendingUnpublish || unpublishing || !user) return;
    setUnpublishing(true);
    try { await unpublishTestInvitation({ user, invitationId: pendingUnpublish.id }); setPendingUnpublish(null); await loadInvitations(); toast.success("The guest link is disabled.", "Invitation unpublished"); }
    catch (error) { toast.error(error.message === "DRAFT_LIMIT" ? "Delete a draft before unpublishing this invitation." : "We couldn't unpublish this invitation. Please try again.", "Unpublish failed"); }
    finally { setUnpublishing(false); }
  }

  if (state.status === "loading") return <p className="mt-10 text-sm text-muted-foreground" role="status">Loading your invitations...</p>;
  if (state.status === "error") return <div className="mt-10 rounded-3xl border border-border bg-white px-6 py-12 text-center"><p className="text-sm text-muted-foreground" role="alert">{state.error}</p><button type="button" onClick={loadInvitations} className="mt-5 min-h-11 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white">Try again</button></div>;

  return <>
    <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-3">
      <div className="flex gap-1" role="tablist" aria-label="Invitation filters">{FILTERS.concat(hasPublished ? [{ id: "published", label: "Published" }] : []).map((item) => <button key={item.id} type="button" role="tab" aria-selected={activeFilter === item.id} onClick={() => setFilter(item.id)} className={`rounded-full px-4 py-2 text-sm font-semibold transition ${activeFilter === item.id ? "bg-primary text-white" : "text-muted-foreground hover:bg-blush-soft hover:text-primary"}`}>{item.label}</button>)}</div>
      <p className="text-xs font-semibold text-muted-foreground">{drafts.length} of {MAX_ACTIVE_DRAFTS} drafts</p>
    </div>
    {drafts.length >= MAX_ACTIVE_DRAFTS ? <p className="mt-4 rounded-2xl bg-blush-soft px-4 py-3 text-sm leading-6 text-primary-deep">You&apos;ve reached the 2-draft limit. Continue an existing invitation or delete one to start another.</p> : null}
    {!visibleInvitations.length ? <div className="mt-8 rounded-3xl border border-dashed border-border bg-white px-6 py-16 text-center"><p className="font-serif text-3xl text-foreground">Your invitations will appear here.</p><p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">Create one from a design you love and come back anytime to continue editing.</p><Link href="/invitations" className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white">Browse invitations</Link></div> : <div className="mt-6 grid gap-5 lg:grid-cols-2">{visibleInvitations.map((invitation) => <div key={invitation.id}><InvitationCard invitation={invitation} template={getTemplateById(invitation.templateId)} onDelete={setPendingDelete} publicUrl={invitation.slug ? `/i/${invitation.slug}` : null} />{isAdmin && invitation.status === "published" && invitation.publicationMode === "test" ? <button type="button" onClick={() => setPendingUnpublish(invitation)} className="mt-2 text-xs font-bold text-muted-foreground hover:text-primary">Unpublish test invitation</button> : null}</div>)}</div>}
    {pendingDelete ? <div className="fixed inset-0 z-[80] grid place-items-center bg-primary/30 px-5" role="presentation"><section role="dialog" aria-modal="true" aria-labelledby="delete-draft-title" className="w-full max-w-md rounded-3xl bg-white p-6 shadow-[0_20px_60px_rgba(108,28,55,.22)]"><h2 id="delete-draft-title" className="font-serif text-3xl text-foreground">Delete this draft?</h2><p className="mt-4 text-sm leading-6 text-muted-foreground">&ldquo;{pendingDelete.title}&rdquo;</p><p className="mt-2 text-sm leading-6 text-muted-foreground">This permanently removes this unpublished invitation draft.</p><div className="mt-7 flex justify-end gap-2"><button type="button" onClick={() => setPendingDelete(null)} disabled={deleting} className="min-h-11 rounded-xl px-4 py-3 text-sm font-bold text-muted-foreground">Cancel</button><button type="button" onClick={confirmDelete} disabled={deleting} className="min-h-11 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-white disabled:opacity-50">{deleting ? "Deleting..." : "Delete draft"}</button></div></section></div> : null}
    {pendingUnpublish ? <div className="fixed inset-0 z-[80] grid place-items-center bg-primary/30 px-5"><section role="dialog" aria-modal="true" className="w-full max-w-md rounded-3xl bg-white p-6"><h2 className="font-serif text-3xl text-foreground">Unpublish test invitation?</h2><p className="mt-4 text-sm leading-6 text-muted-foreground">This will disable the guest link and return the invitation to draft.</p><div className="mt-7 flex justify-end gap-2"><button type="button" onClick={() => setPendingUnpublish(null)} disabled={unpublishing} className="min-h-11 rounded-xl px-4 py-3 text-sm font-bold text-muted-foreground">Cancel</button><button type="button" onClick={confirmUnpublish} disabled={unpublishing} className="min-h-11 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-white">{unpublishing ? "Unpublishing..." : "Unpublish"}</button></div></section></div> : null}
  </>;
}
