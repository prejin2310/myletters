import AdminOverview from "@/components/admin/AdminOverview";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { getAdminDashboardData } from "@/lib/server/admin/dashboard";

export const metadata = { title: "Admin Portal" };

export default async function AdminPortalPage() {
  try {
    const dashboard = await getAdminDashboardData();
    return <AdminOverview dashboard={dashboard} />;
  } catch (error) {
    if (process.env.NODE_ENV !== "production") console.error("[admin-overview] dashboard load failed", error);
    return <><AdminPageHeader title="Overview" description="Overview of your platform activity." /><p className="mt-8 text-sm text-red-700" role="alert">Unable to load dashboard data. Please try again.</p></>;
  }
}
