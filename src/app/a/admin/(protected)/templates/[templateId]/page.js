import Link from "next/link";
import AdminTemplateForm from "@/components/admin/AdminTemplateForm";
import { getAdminTemplate } from "@/lib/server/admin/templates";
import { listAudioChoices } from "@/lib/server/admin/audioLibrary";
import TemplateMusicSelector from "@/components/admin/TemplateMusicSelector";

export default async function AdminTemplatePage({ params }) { const { templateId } = await params; const template = await getAdminTemplate(templateId); if (!template) return <div><h1 className="text-2xl font-bold">Template not found</h1><Link href="/a/admin/templates" className="mt-6 inline-flex text-sm font-bold text-primary">← Back to Templates</Link></div>; const audioTracks = template.capabilities.includes("Music") ? await listAudioChoices() : []; return <><AdminTemplateForm template={template} audioTracks={audioTracks} />{template.capabilities.includes("Music") ? <TemplateMusicSelector template={template} tracks={audioTracks} /> : null}</>; }
