import { requireAdmin } from "@/lib/server/admin/auth";
import AdminShell from "@/components/admin/AdminShell";
import { siteConfig } from "@/config/site";

export default async function ProtectedAdminLayout({ children }) {
  const admin = await requireAdmin();
  return <AdminShell siteName={siteConfig.name} admin={{ email: admin.email || "", name: admin.name || "", picture: admin.picture || "" }}>{children}</AdminShell>;
}
