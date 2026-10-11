import { notFound } from "next/navigation";
import SampleDataEditor from "@/components/admin/SampleDataEditor";
import { getAdminTemplateSample } from "@/lib/server/admin/templateSamples";

export default async function SampleDataDetailPage({ params }) { const detail = await getAdminTemplateSample((await params).slug); if (!detail) notFound(); return <SampleDataEditor initial={detail} />; }
