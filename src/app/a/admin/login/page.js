import { redirect } from "next/navigation";
import AdminLogin from "@/components/admin/auth/AdminLogin";
import { getAuthorizedAdmin } from "@/lib/server/admin/auth";
import { ADMIN_HOME_PATH } from "@/lib/admin/routes";
import { siteConfig } from "@/config/site";

export const metadata = { title: `Admin Portal | ${siteConfig.name}` };

export default async function AdminLoginPage() {
  if (await getAuthorizedAdmin()) redirect(ADMIN_HOME_PATH);
  return <AdminLogin siteName={siteConfig.name} />;
}
