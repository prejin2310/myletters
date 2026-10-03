export default function TemplateInformation({ template }) {
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">{template.category} / {template.style}</p>
        {template.isNew ? <span className="rounded-full bg-primary px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-primary-foreground">New</span> : null}
      </div>
      <h1 className="mt-3 font-display text-5xl font-semibold leading-[0.92] text-foreground sm:text-6xl lg:text-7xl">{template.name}</h1>
      <p className="mt-5 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg sm:leading-9">{template.description}</p>
      <p className="mt-6 text-lg font-semibold text-primary">{template.price}</p>
      <dl className="mt-8 grid grid-cols-2 gap-4 border-y border-border py-5 text-sm sm:max-w-xl">
        <div>
          <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Category</dt>
          <dd className="mt-1 font-semibold text-foreground">{template.category}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Style</dt>
          <dd className="mt-1 font-semibold text-foreground">{template.style}</dd>
        </div>
      </dl>
      <div className="mt-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Features</p>
        <ul className="mt-3 flex max-w-xl flex-wrap gap-2">
          {template.features.map((feature) => <li key={feature} className="rounded-full border border-border px-3 py-2 text-sm font-semibold text-foreground">{feature}</li>)}
        </ul>
      </div>
      <p className="mt-6 max-w-xl border-l-2 border-primary pl-4 text-sm leading-7 text-muted-foreground">Personalize first. Pay only when you're ready to publish.</p>
    </div>
  );
}
