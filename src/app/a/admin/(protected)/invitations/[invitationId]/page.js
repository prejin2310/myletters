import Link from "next/link";
import AdminInvitationDetail from "@/components/admin/AdminInvitationDetail";
import { getAdminInvitationDetail } from "@/lib/server/admin/invitations";

export default async function AdminInvitationPage({ params }) { const { invitationId } = await params; let detail; try { detail = await getAdminInvitationDetail(invitationId); } catch (error) { if (process.env.NODE_ENV !== "production") console.error("[admin-invitation] detail load failed", error); return <p className="text-sm text-red-700" role="alert">Unable to load this invitation. Please try again.</p>; } if (!detail) return <div><h1 className="text-2xl font-bold">Invitation not found</h1><p className="mt-2 text-sm text-muted-foreground">The invitation may have been removed or the link is invalid.</p><Link href="/a/admin/invitations" className="mt-6 inline-flex min-h-10 items-center text-sm font-bold text-primary">← Back to Invitations</Link></div>; return <AdminInvitationDetail detail={detail} />; }
