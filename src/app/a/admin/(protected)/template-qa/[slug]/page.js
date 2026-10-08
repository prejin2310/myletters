import { notFound } from "next/navigation";
import { TemplateQaDetail } from "@/components/admin/TemplateQaWorkspace";
import { getTemplateQa } from "@/lib/server/admin/templateQa";
export default async function TemplateQaDetailPage({ params }) { const detail = await getTemplateQa((await params).slug); if (!detail) notFound(); return <TemplateQaDetail initial={detail} />; }
