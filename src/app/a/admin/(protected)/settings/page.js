import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminDraftSettings from "@/components/admin/AdminDraftSettings";
import { getAdminPlatformSettings } from "@/lib/server/admin/settings";
export default async function AdminSettingsPage() { const settings = await getAdminPlatformSettings(); return <><AdminPageHeader title="Settings" description="Control platform-wide editor policies." /><AdminDraftSettings {...settings} /></>; }
