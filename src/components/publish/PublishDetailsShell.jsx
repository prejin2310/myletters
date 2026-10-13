"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, Copy, ExternalLink, LoaderCircle, Share2 } from "lucide-react";
import { useParams, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { listUserInvitations } from "@/lib/services/invitationService";
import { getTemplateById } from "@/invitation-templates/catalog";

export default function PublishDetailsShell() {
  const { user, authReady } = useAuth();
  const params = useParams();
  const searchParams = useSearchParams();
  const [state, setState] = useState({ status: "loading", invitation: null });
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState("");
  const invitationId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const publishedSlug = searchParams.get("published");

  useEffect(() => {
    if (!authReady || !user || !invitationId) return;
    listUserInvitations({ user }).then((invitations) => {
      const invitation = invitations.find((item) => item.id === invitationId);
      setState({ status: invitation ? "ready" : "missing", invitation });
    }).catch(() => setState({ status: "error", invitation: null }));
  }, [authReady, invitationId, user]);
  useEffect(() => { setOrigin(globalThis.location.origin); }, []);

  if (state.status === "loading") return <main className="publish-details"><LoaderCircle className="animate-spin" size={24} /><p>Preparing your invitation</p></main>;
  if (state.status !== "ready") return <main className="publish-details"><h1>Invitation unavailable</h1><p>We could not find this invitation in your account.</p><Link href="/my-invitations">Back to my invitations</Link></main>;

  const { invitation } = state;
  const template = getTemplateById(invitation.templateId);
  const isPublished = invitation.status === "published" || Boolean(publishedSlug);
  const publicSlug = publishedSlug || invitation.slug;
  const publicPath = publicSlug ? `/i/${encodeURIComponent(publicSlug)}` : "";
  const publicUrl = publicPath ? `${origin || "https://momentia.in"}${publicPath}` : "";
  async function copyLink() { if (!publicUrl) return; try { await globalThis.navigator.clipboard.writeText(publicUrl); setCopied(true); globalThis.setTimeout(() => setCopied(false), 2200); } catch { setCopied(false); } }
  if (isPublished) return <main className="publish-details publish-success-page"><section><div className="publish-confetti" aria-hidden="true">{Array.from({ length: 16 }, (_, index) => <i key={index} />)}</div><p>PUBLISHED</p><span className="publish-success-tick"><Check size={22} /></span><h1>Your invitation is live.</h1><strong>{template?.name || "Your invitation"}</strong><div className="publish-success-message"><Check size={17} /> Your shareable link is ready for your guests.</div><div className="publish-link-row"><span>{publicUrl || "Link unavailable"}</span><button type="button" onClick={copyLink} disabled={!publicUrl}><Copy size={15} />{copied ? "Copied" : "Copy link"}</button></div><div className="publish-success-actions">{publicPath ? <a href={publicPath} target="_blank" rel="noreferrer">Open invitation <ExternalLink size={15} /></a> : null}<Link href="/my-invitations">Manage invitations</Link></div><aside className="publish-next-steps"><p>NEXT STEPS</p><div><span><Share2 size={16} /></span><section><strong>Share when you are ready</strong><small>Copy the link and send it to your guests on WhatsApp, email, or anywhere you like.</small></section></div><div><span>02</span><section><strong>Manage it from My Invitations</strong><small>Return anytime to view, share, or manage your published invitation.</small></section></div></aside></section></main>;
  return <main className="publish-details"><section><p>READY TO PUBLISH</p><h1>Ready to share your story?</h1><span>{template?.name || "Your invitation"}</span><p className="publish-copy">Take one final look, then publish your invitation when it feels perfect.</p><Link href={`/payment/demo?invitationId=${encodeURIComponent(invitation.id)}`}>Continue to publish</Link></section></main>;
}
