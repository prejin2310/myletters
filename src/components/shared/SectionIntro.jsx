export default function SectionIntro({ eyebrow, title, children, align = "left", className = "" }) {
  const alignment = align === "center" ? "mx-auto text-center" : "";

  return (
    <div className={`max-w-2xl ${alignment} ${className}`}>
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">{eyebrow}</p>
      <h2 className="mt-4 font-display text-4xl font-semibold leading-[1.02] text-foreground sm:text-5xl lg:text-6xl">
        {title}
      </h2>
      {children ? <p className="mt-5 text-base leading-8 text-muted-foreground sm:text-lg">{children}</p> : null}
    </div>
  );
}
