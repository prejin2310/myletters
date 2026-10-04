import Image from "next/image";
import Link from "next/link";

export default function TemplateCard({ template, className = "" }) {
  return (
    <article className={`template-card group flex h-full min-w-0 flex-col ${className}`}>
      <div className="template-card-image">
        <Link href={`/invitations/${template.slug}`} aria-label={`Preview ${template.name}`} className="block overflow-hidden">
          <Image
            src={template.thumbnail}
            alt={template.previewAlt}
            width={760}
            height={980}
            className="aspect-[4/5] h-auto w-full object-cover transition-transform duration-500 group-hover:scale-[1.025]"
            sizes="(min-width: 1280px) 280px, (min-width: 768px) 30vw, (min-width: 360px) 46vw, 100vw"
          />
        </Link>
        {template.isNew ? <span className="template-badge">New</span> : null}
      </div>
      <div className="template-card-info">
        <div className="min-w-0">
          <h3 className="template-card-name">{template.name}</h3>
          {template.price ? <p className="template-card-price">{template.price}</p> : null}
        </div>
        <div className="template-card-actions"><Link href={`/demo/${template.slug}`}>Preview</Link><span aria-hidden="true">/</span><Link href={`/customize/${template.slug}`}>Edit</Link></div>
      </div>
    </article>
  );
}
