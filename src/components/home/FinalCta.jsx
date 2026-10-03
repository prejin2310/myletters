import Container from "@/components/ui/Container";

export default function FinalCta() {
  return (
    <section className="bg-surface-subtle py-20 sm:py-28 lg:py-32">
      <Container>
        <div className="relative mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">Begin beautifully</p>
          <h2 className="mt-4 font-display text-5xl font-semibold leading-[0.98] text-foreground sm:text-6xl lg:text-7xl">
            Let the first hello feel like the occasion.
          </h2>
        </div>
      </Container>
    </section>
  );
}
