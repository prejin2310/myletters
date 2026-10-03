import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/home/Footer";
import MarketplaceBrowser from "@/components/invitations/MarketplaceBrowser";
import Container from "@/components/ui/Container";
import { activeTemplates, eventCategories, invitationStyles } from "@/invitation-templates/catalog";

export const metadata = {
  title: "Invitations | My Letter",
  description: "Browse digital invitation templates for every gathering."
};

export default function InvitationsPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-warm-white pb-16 pt-24 sm:pb-24 sm:pt-28">
        <Container>
          <div className="max-w-2xl">
            <h1 className="mt-3 font-display text-5xl font-semibold leading-[0.94] text-foreground sm:text-6xl">Find your invitation</h1>
            <p className="mt-3 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base">Find a design that feels right for your gathering.</p>
          </div>
          <section aria-label="Invitation template catalog" className="mt-7 sm:mt-8">
            <MarketplaceBrowser templates={activeTemplates} categories={eventCategories} styles={invitationStyles} />
          </section>
        </Container>
      </main>
      <Footer />
    </>
  );
}
