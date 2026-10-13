import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Eye, Heart, Pencil, Play } from "lucide-react";
import TemplateEditButton from "@/components/invitations/TemplateEditButton";

const palettes = {
  "lotus-sacred": ["#3f5141", "#eee4d5", "#bd777b", "#eee5d6"], "heritage-doorway": ["#744015", "#cf9449", "#f1e5d2", "#596c55"],
  "botanical-monogram": ["#65755f", "#e6d9c3", "#d69d8a", "#ebe4d5"], "watercolor-bloom": ["#bf5969", "#f1d7ce", "#f1e6d3", "#aa7180"],
  "golden-bloom": ["#5f7345", "#deb63f", "#f2e2a0", "#a55839"], "navy-botanical": ["#10264d", "#e5d4b8", "#9b5f66", "#d9e0d7"]
};

function Badge({ template }) { const popular = Number(template.popularity) >= 99; return <span className={`template-card-badge ${popular ? "is-popular" : ""}`}>{popular ? "♨ Popular" : template.isNew ? "✦ New" : `${template.category || "Wedding"}`}</span>; }

export default function TemplateCard({ template, className = "" }) {
  const palette = palettes[template.id] || palettes["botanical-monogram"];
  return <article className={`template-card group flex h-full min-w-0 flex-col ${className}`}>
    <div className="template-card-image"><Link href={`/invitations/${template.slug}`} prefetch aria-label={`View ${template.name}`} className="template-card-artwork"><Image src={template.thumbnail} alt={template.previewAlt} fill loading="lazy" className="object-cover" sizes="(min-width: 1280px) 30vw, (min-width: 768px) 32vw, (min-width: 360px) 46vw, 100vw" /></Link><Badge template={template} /><Link href={`/invitations/${template.slug}`} prefetch aria-label={`View ${template.name} details`} className="template-card-favourite"><Heart size={20} strokeWidth={1.8} /></Link><Link href={`/demo/${template.id}`} target="_blank" rel="noopener noreferrer" aria-label={`Preview ${template.name}`} className="template-card-play"><Play size={16} fill="currentColor" /></Link></div>
    <div className="template-card-body"><p className="template-card-overline">{template.category} · {template.style || "Signature"}</p><h3 className="template-card-name">{template.name}</h3><p className="template-card-description">{template.description || "A beautiful invitation made for your celebration."}</p>{template.price ? <p className="template-card-price">{template.price.replace("From ", "")}</p> : null}<div className="template-card-palette" aria-label="Template palette">{palette.map((color) => <span key={color} style={{ backgroundColor: color }} />)}</div><div className="template-card-actions"><Link href={`/demo/${template.id}`} target="_blank" rel="noopener noreferrer" aria-label={`Live preview of ${template.name}`} className="template-action-preview"><Eye size={15} aria-hidden="true" /> Preview</Link><TemplateEditButton template={template} label={<><Pencil size={14} aria-hidden="true" /> Customize <ArrowRight size={15} aria-hidden="true" /></>} className="template-action-edit" /></div></div>
  </article>;
}
