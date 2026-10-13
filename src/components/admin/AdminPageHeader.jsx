export default function AdminPageHeader({ title, description, actions }) {
  return <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-primary">Momentia studio</p><h1 className="mt-1 font-display text-3xl font-semibold tracking-[-.04em] text-primary-deep sm:text-4xl">{title}</h1>{description ? <p className="mt-2 max-w-xl text-sm text-muted-foreground">{description}</p> : null}</div>{actions ? <div>{actions}</div> : null}</header>;
}
