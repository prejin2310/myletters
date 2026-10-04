import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Eye, Pencil } from "lucide-react";
import TemplateEditButton from "@/components/invitations/TemplateEditButton";

export default function TemplateCard({ template, className = "" }) {
  return (
    <article className={`template-card group flex h-full min-w-0 flex-col ${className}`}>
      <div className="template-card-image">
        <Link href={`/invitations/${template.slug}`} aria-label={`View ${template.name}`} className="template-card-artwork">
          <Image
            src={template.thumbnail}
            alt={template.previewAlt}
            fill
            className="object-cover"
            sizes="(min-width: 1280px) 280px, (min-width: 768px) 24vw, (min-width: 360px) 46vw, 100vw"
          />
        </Link>
      </div>
      <div className="template-card-body">
        <div className="template-card-info items-start">
          <div className="min-w-0"><p className="template-card-overline">{template.category} · {template.style || "Signature"}</p><h3 className="template-card-name">{template.name}</h3><p className="template-card-description">{template.description || "A beautiful invitation made for your celebration."}</p></div>
          {template.price ? <p className="template-card-price">{template.price.replace("From ", "")}</p> : null}
        </div>
        <Link href={`/invitations/${template.slug}`} className="template-card-details">View design <span><ArrowUpRight size={18} aria-hidden="true" /></span></Link>
        <div className="template-card-actions">
          <Link href={`/demo/${template.id}`} target="_blank" rel="noopener noreferrer" aria-label={`Live preview of ${template.name}`} className="template-action-preview"><Eye size={13} aria-hidden="true" /> Preview</Link>
          <TemplateEditButton template={template} label={<><Pencil size={13} aria-hidden="true" /> Edit</>} className="template-action-edit" />
        </div>
      </div>
    </article>
  );
}
