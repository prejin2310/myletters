import LivePreviewButton from "@/components/invitations/LivePreviewButton";
import TemplateEditButton from "@/components/invitations/TemplateEditButton";

export default function TemplateActions({ template, className = "" }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <TemplateEditButton template={template} />
      <LivePreviewButton template={template} className="flex-1" />
    </div>
  );
}
