"use client";

import Link from "next/link";
import { getInvitationDisplayTitle } from "@/invitation-templates/registry";
import { formatDraftExpiry, formatLastEdited, getDraftExpiry } from "@/lib/invitationExpiry";

function Thumbnail({ template }) {
  return <div className="invitation-work-thumbnail">
    {template?.thumbnail ? <img src={template.thumbnail} alt="" /> : <div><span>Momentia</span></div>}
  </div>;
}

export default function InvitationCard({ invitation, template, onDelete, publicUrl }) {
  const title = getInvitationDisplayTitle(invitation.templateId, invitation.content);
  const isPublished = invitation.status === "published";
  const expiry = isPublished ? null : getDraftExpiry(invitation);
  const editHref = `/customize/${template?.slug || invitation.templateId}`;
  const publishedHref = publicUrl || null;

  return <article className="invitation-work-card">
    <Thumbnail template={template} />
    <div className="invitation-work-content">
      <div className="invitation-work-heading"><div><p>{template?.category || "Invitation"}</p><h2>{template?.name || "Invitation"}</h2></div><span>{isPublished ? "Published" : "Draft"}</span></div>
      <p className="invitation-work-title">{title}</p>
      <div className="invitation-work-meta"><span>{formatLastEdited(invitation.lastActiveAt || invitation.updatedAt || invitation.createdAt)}</span>{isPublished ? null : <span className={expiry?.isNearExpiry ? "is-expiring" : ""}>{formatDraftExpiry(invitation)}</span>}</div>
    </div>
    <div className="invitation-work-actions">{isPublished ? publishedHref ? <a href={publishedHref} target="_blank" rel="noreferrer">View invitation</a> : null : <Link href={editHref}>Continue editing</Link>}<button type="button" onClick={() => onDelete?.({ id: invitation.id, title, published: isPublished })}>{isPublished ? "Delete invitation" : "Delete draft"}</button></div>
  </article>;
}
