import Link from "next/link";
import AdminUserDetail from "@/components/admin/AdminUserDetail";
import { getAdminUserDetail } from "@/lib/server/admin/users";

export default async function AdminUserPage({ params }) {
  const { uid } = await params; let detail; try { detail = await getAdminUserDetail(uid); } catch (error) { if (process.env.NODE_ENV !== "production") console.error("[admin-user] detail load failed", error); return <p className="text-sm text-red-700" role="alert">Unable to load this user. Please try again.</p>; }
  if (!detail) return <div><h1 className="text-2xl font-bold text-foreground">User not found</h1><p className="mt-2 text-sm text-muted-foreground">The customer may have been removed or the link is invalid.</p><Link href="/a/admin/users" className="mt-6 inline-flex min-h-10 items-center text-sm font-bold text-primary">← Back to Users</Link></div>;
  return <AdminUserDetail detail={detail} />;
}
