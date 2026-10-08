import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { TemplateQaList } from "@/components/admin/TemplateQaWorkspace";
import { listTemplateQa } from "@/lib/server/admin/templateQa";
export default async function TemplateQaPage() { try { const items = await listTemplateQa(); return <><AdminPageHeader title="Template QA" description="Test and approve invitation templates before publishing." /><TemplateQaList items={items} /></>; } catch { return <><AdminPageHeader title="Template QA" description="Test and approve invitation templates before publishing." /><p className="mt-8 text-sm text-red-700">Unable to load template QA. Please try again.</p></>; } }
