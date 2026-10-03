import Container from "@/components/ui/Container";
import { eventCategories } from "@/invitation-templates/catalog";

const exploreLinks = [["Invitations", "/invitations"], ["How It Works", "#how-it-works"], ["Custom Design", "/custom-design"]];

export default function Footer() {
  const occasions = eventCategories.filter((category) => category.slug !== "all");
  return (
    <footer className="border-t border-border bg-surface py-12 sm:py-14">
      <Container>
        <div className="grid gap-10 sm:grid-cols-[1.4fr_1fr_1fr] lg:gap-16">
          <div><a href="/" className="font-display text-3xl font-semibold leading-none text-primary" aria-label="My Letter home">My Letter</a><p className="mt-4 max-w-xs text-sm leading-6 text-muted-foreground">Beautiful digital invitations for the moments you want to share well.</p></div>
          <div><h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground">Explore</h2><nav className="mt-4 grid gap-3" aria-label="Footer navigation">{exploreLinks.map(([label, href]) => <a key={label} href={href} className="text-sm text-muted-foreground transition-colors hover:text-primary">{label}</a>)}</nav></div>
          <div><h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground">Occasions</h2><nav className="mt-4 grid grid-cols-2 gap-x-5 gap-y-3">{occasions.map((category) => <a key={category.name} href={category.href} className="text-sm text-muted-foreground transition-colors hover:text-primary">{category.name}</a>)}</nav></div>
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-border pt-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between"><span>© {new Date().getFullYear()} My Letter</span><span>Made for meaningful beginnings.</span></div>
      </Container>
    </footer>
  );
}
