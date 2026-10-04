"use client";

import Link from "next/link";
import { getInvitationDisplayTitle } from "@/invitation-templates/registry";
import { formatDraftExpiry, formatLastEdited, getDraftExpiry } from "@/lib/invitationExpiry";

function Thumbnail({ template }) {
  return <div className="h-36 w-full shrink-0 overflow-hidden rounded-2xl bg-blush-soft sm:h-32 sm:w-28">
    {template?.thumbnail ? <img src={template.thumbnail} alt="" className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center bg-[radial-gradient(circle_at_top,#f8eef0,#e6c5ca)] px-4 text-center"><span className="font-serif text-lg text-primary/75">My Letter</span></div>}
  </div>;
}

export default function InvitationCard({ invitation, template, onDelete, publicUrl }) {
  const title = getInvitationDisplayTitle(invitation.templateId, invitation.content);
  const isPublished = invitation.status === "published";
  const isTestPublished = isPublished && invitation.publicationMode === "test";
  const expiry = isPublished ? null : getDraftExpiry(invitation);
  const editHref = `/customize/${template?.slug || invitation.templateId}`;
  const publishedHref = publicUrl || null;

  return <article className="flex min-w-0 flex-col gap-4 rounded-3xl border border-border bg-white p-4 shadow-[0_8px_24px_rgba(108,28,55,.04)] sm:p-5">
    <Thumbnail template={template} />
    <div className="flex min-w-0 flex-1 flex-col">
      <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-[.16em] text-rose">{template?.category || "Invitation"}</p><h2 className="mt-1 truncate font-serif text-2xl leading-tight text-foreground">{template?.name || "Invitation"}</h2></div><span className="shrink-0 rounded-full bg-blush-soft px-2.5 py-1 text-[10px] font-bold uppercase tracking-[.12em] text-primary">{isTestPublished ? "Test Published" : isPublished ? "Published" : "Draft"}</span></div>
      <p className="mt-2 truncate text-base font-semibold text-primary">{title}</p>
      <div className="mt-3 grid gap-1 text-xs text-muted-foreground"><span>{formatLastEdited(invitation.lastActiveAt || invitation.updatedAt || invitation.createdAt)}</span>{isPublished ? null : <span className={expiry?.isNearExpiry ? "font-semibold text-amber-800" : ""}>{formatDraftExpiry(invitation)}</span>}</div>
      <div className="mt-5 flex flex-col gap-1.5 sm:flex-row sm:items-center">{isPublished ? publishedHref ? <a href={publishedHref} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 py-3 text-sm font-bold text-white transition hover:bg-primary-hover">View invitation</a> : null : <Link href={editHref} className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 py-3 text-sm font-bold text-white transition hover:bg-primary-hover">Continue editing</Link>}{isPublished ? null : <button type="button" onClick={() => onDelete?.({ id: invitation.id, title })} className="min-h-10 rounded-xl px-3 py-2 text-left text-xs font-bold text-muted-foreground transition hover:bg-blush-soft hover:text-primary sm:text-center">Delete draft</button>}</div>
    </div>
  </article>;
}
