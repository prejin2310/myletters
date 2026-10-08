import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { getAdminNavigationItem } from "@/lib/admin/routes";

export default async function AdminPlaceholderPage({ params }) {
  const { slug } = await params;
  const item = getAdminNavigationItem(`/a/admin/${slug.join("/")}`);
  const title = item?.label || "Admin module";
  return <><AdminPageHeader title={title} /><p className="mt-8 text-sm text-muted-foreground">This admin module will be added in a later phase.</p></>;
}
