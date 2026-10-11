"use client";
/* global fetch */

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth/AuthProvider";
import InvitationCard from "@/components/invitations/InvitationCard";
import { getTemplateById } from "@/invitation-templates/catalog";
import { listUserInvitations, deleteInvitationDraft, deletePublishedInvitation } from "@/lib/services/invitationService";
import { MAX_ACTIVE_DRAFTS } from "@/lib/invitationPolicy";
import { asInvitationDate } from "@/lib/invitationExpiry";
import { useToast } from "@/components/ui/ToastProvider";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import MomentiaLoader from "@/components/ui/MomentiaLoader";

const FILTERS = [{ id: "all", label: "All" }, { id: "draft", label: "Drafts" }];

export default function MyInvitations() {
  const { user, authReady } = useAuth();
  const toast = useToast();
  const [state, setState] = useState({ status: "loading", invitations: [], error: "" });
  const [filter, setFilter] = useState("all");
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [draftLimit, setDraftLimit] = useState(MAX_ACTIVE_DRAFTS);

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
  useEffect(() => { let live = true; fetch("/api/invitations/draft-limit").then(response => response.ok ? response.json() : null).then(data => { if (live && Number.isInteger(data?.activeDraftLimit)) setDraftLimit(data.activeDraftLimit); }).catch(() => {}); return () => { live = false; }; }, []);

  const hasPublished = state.invitations.some((invitation) => invitation.status === "published");
  const activeFilter = filter === "published" && !hasPublished ? "all" : filter;
  const visibleInvitations = useMemo(() => state.invitations.filter((invitation) => activeFilter === "all" || invitation.status === activeFilter), [activeFilter, state.invitations]);
  const drafts = state.invitations.filter((invitation) => invitation.status === "draft");

  async function confirmDelete() {
    if (!pendingDelete || deleting || !user) return;
    setDeleting(true);
    try {
      if (pendingDelete.published) await deletePublishedInvitation({ user, invitationId: pendingDelete.id }); else await deleteInvitationDraft({ user, invitationId: pendingDelete.id });
      setState((current) => ({ ...current, invitations: current.invitations.filter((invitation) => invitation.id !== pendingDelete.id) }));
      setPendingDelete(null);
      toast.success(pendingDelete.published ? "Your public invitation has been removed." : "Your draft has been deleted.", pendingDelete.published ? "Invitation deleted" : "Draft deleted");
    } catch (error) {
      console.error("Invitation draft deletion failed:", error);
      toast.error(pendingDelete.published ? "We couldn't delete this invitation. Please try again." : "We couldn't delete this draft. Please try again.", pendingDelete.published ? "Invitation not deleted" : "Draft not deleted");
    } finally { setDeleting(false); }
  }

  if (state.status === "loading") return <MomentiaLoader inline message="Preparing your invitations" />;
  if (state.status === "error") return <div className="mt-10 rounded-3xl border border-border bg-white px-6 py-12 text-center"><p className="text-sm text-muted-foreground" role="alert">{state.error}</p><button type="button" onClick={loadInvitations} className="mt-5 min-h-11 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white">Try again</button></div>;

  return <div className="my-invitations-browser">
    <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-3">
      <div className="flex gap-1" role="tablist" aria-label="Invitation filters">{FILTERS.concat(hasPublished ? [{ id: "published", label: "Published" }] : []).map((item) => <button key={item.id} type="button" role="tab" aria-selected={activeFilter === item.id} onClick={() => setFilter(item.id)} className={`rounded-full px-4 py-2 text-sm font-semibold transition ${activeFilter === item.id ? "bg-primary text-white" : "text-muted-foreground hover:bg-blush-soft hover:text-primary"}`}>{item.label}</button>)}</div>
      <p className="text-xs font-semibold text-muted-foreground">{drafts.length} of {draftLimit} drafts</p>
    </div>
    {drafts.length >= draftLimit ? <p className="mt-4 rounded-2xl bg-blush-soft px-4 py-3 text-sm leading-6 text-primary-deep">You&apos;ve reached the {draftLimit}-draft limit. Continue an existing invitation or delete one to start another.</p> : null}
    {!visibleInvitations.length ? <section className="my-invitations-empty"><div className="my-invitations-empty-mark" aria-hidden="true">M</div><div><p>START A NEW STORY</p><h2>Your invitations will live here.</h2><span>Choose a design, make it yours, and return whenever you need to edit or share.</span></div><Link href="/invitations">Browse templates</Link></section> : <div className="mt-6 grid gap-5 lg:grid-cols-2">{visibleInvitations.map((invitation) => <InvitationCard key={invitation.id} invitation={invitation} template={getTemplateById(invitation.templateId)} onDelete={setPendingDelete} publicUrl={invitation.slug ? `/i/${invitation.slug}` : null} />)}</div>}
    <ConfirmDialog open={Boolean(pendingDelete)} tone="danger" title={pendingDelete?.published ? "Delete this invitation?" : "Delete this draft?"} message={pendingDelete ? `“${pendingDelete.title}” will be permanently removed. ${pendingDelete.published ? "Its public link will stop working for guests." : "This draft cannot be recovered."}` : ""} confirmLabel={pendingDelete?.published ? "Delete invitation" : "Delete draft"} busy={deleting} onConfirm={confirmDelete} onClose={() => setPendingDelete(null)} />
  </div>;
}
