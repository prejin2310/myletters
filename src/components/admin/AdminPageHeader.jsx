export default function AdminPageHeader({ title, description, actions }) {
  return <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6"><div><h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{title}</h1>{description ? <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p> : null}</div>{actions ? <div>{actions}</div> : null}</header>;
}
