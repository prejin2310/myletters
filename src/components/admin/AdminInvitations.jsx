"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MoreVertical } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { DeleteInvitationDialog } from "@/components/admin/AdminOverview";

const labels = { active: "Active", near_expiry: "Near Expiry", expired: "Expired", abandoned: "Abandoned", draft: "Draft", published: "Published" };
const colors = { active: "bg-blush-soft text-primary", near_expiry: "bg-amber-50 text-amber-800", expired: "bg-red-50 text-red-700", abandoned: "bg-amber-50 text-amber-900", draft: "bg-blush-soft text-primary", published: "bg-emerald-50 text-emerald-700" };
export function AdminInvitationStatus({ status }) { return <span className={`inline-flex rounded-md px-2 py-1 text-[11px] font-bold ${colors[status] || "bg-gray-100 text-gray-700"}`}>{labels[status] || status}</span>; }

export default function AdminInvitations({ invitations }) {
  const router = useRouter(); const toast = useToast(); const [pending, setPending] = useState(null);
  function deleted() { setPending(null); toast.success("Invitation deleted.", "Cleanup complete"); router.refresh(); }
  if (!invitations.length) return <p className="mt-8 text-sm text-muted-foreground">No invitations match this view.</p>;
  return <><div className="mt-6 overflow-x-auto"><table className="w-full min-w-[820px] text-left text-sm"><thead className="border-y border-border text-[11px] font-bold uppercase tracking-[.1em] text-muted-foreground"><tr><th className="px-3 py-3">Invitation</th><th className="px-3 py-3">Customer</th><th className="px-3 py-3">Template</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Updated</th><th className="px-3 py-3">Expiry / Published</th><th className="px-3 py-3"><span className="sr-only">Action</span></th></tr></thead><tbody>{invitations.map((item) => <tr key={item.id} className="border-b border-border hover:bg-gray-50/70"><td className="px-3 py-3.5"><Link href={`/a/admin/invitations/${encodeURIComponent(item.id)}`} className="font-semibold text-foreground hover:text-primary">{item.displayName}</Link><span className="mt-0.5 block text-xs text-muted-foreground">{item.id.slice(-8)}</span></td><td className="px-3 py-3.5"><Link href={`/a/admin/users/${encodeURIComponent(item.ownerUid)}`} className="font-semibold text-foreground hover:text-primary">{item.ownerName}</Link>{item.ownerEmail ? <span className="mt-0.5 block text-xs text-muted-foreground">{item.ownerEmail}</span> : null}</td><td className="px-3 py-3.5 text-muted-foreground">{item.templateName}</td><td className="px-3 py-3.5"><AdminInvitationStatus status={item.storedStatus === "published" ? "published" : item.adminStatus} /></td><td className="px-3 py-3.5 text-muted-foreground">{item.updatedAt}</td><td className="px-3 py-3.5 text-muted-foreground">{item.isPublished ? item.updatedAt : item.expiresAt}</td><td className="px-3 py-3.5"><div className="flex items-center"><Link href={`/a/admin/invitations/${encodeURIComponent(item.id)}`} className="inline-flex min-h-9 items-center rounded-lg px-2 text-xs font-bold text-primary hover:bg-blush-soft">View</Link><button type="button" onClick={() => setPending(item)} className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground hover:bg-blush-soft hover:text-primary" aria-label={`Delete ${item.displayName}`}><MoreVertical className="h-4 w-4" /></button></div></td></tr>)}</tbody></table></div>{pending ? <DeleteInvitationDialog invitation={pending} onClose={() => setPending(null)} onDeleted={deleted} /> : null}</>;
}
