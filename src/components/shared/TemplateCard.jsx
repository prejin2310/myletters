import Image from "next/image";

export default function TemplateCard({ template, className = "" }) {
  return (
    <article className={`group flex h-full min-w-0 flex-col ${className}`}>
      <div className="relative overflow-hidden rounded-2xl bg-surface-subtle shadow-[0_14px_32px_rgba(108,28,55,.1)]">
        <a href={`/invitations/${template.slug}`} aria-label={`Preview ${template.name}`} className="block overflow-hidden">
          <Image
            src={template.thumbnail}
            alt={template.previewAlt}
            width={760}
            height={980}
            className="aspect-[4/5] h-auto w-full object-cover transition-transform duration-500 group-hover:scale-[1.025]"
            sizes="(min-width: 1280px) 280px, (min-width: 768px) 30vw, (min-width: 360px) 46vw, 100vw"
          />
        </a>
        {template.isNew ? <span className="absolute left-3 top-3 rounded-full bg-primary px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-primary-foreground">New</span> : null}
      </div>
      <div className="flex flex-1 flex-col px-0.5 pt-4">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">{template.category}</p>
          <h3 className="mt-1 truncate font-display text-2xl font-semibold leading-none text-foreground sm:text-3xl">{template.name}</h3>
          {template.price ? <p className="mt-2 text-xs font-medium text-muted-foreground">{template.price}</p> : null}
        </div>
        <div className="mt-4 flex items-center justify-between gap-3">
          <a href={`/invitations/${template.slug}`} className="min-h-10 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary">Preview</a>
          <a href={`/invitations/${template.slug}`} className="inline-flex min-h-10 items-center rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-hover">Use template</a>
        </div>
      </div>
    </article>
  );
}
