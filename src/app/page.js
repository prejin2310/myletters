import Navbar from "@/components/layout/Navbar";
import Hero from "@/components/home/Hero";
import InvitationShortcuts from "@/components/home/InvitationShortcuts";
import TrustFeatures from "@/components/home/TrustFeatures";
import NewInvitations from "@/components/home/NewInvitations";
import HowItWorks from "@/components/home/HowItWorks";
import CustomDesign from "@/components/home/CustomDesign";
import Footer from "@/components/home/Footer";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main className="overflow-x-hidden">
        <Hero />
        <TrustFeatures />
        <InvitationShortcuts />
        <NewInvitations />
        <HowItWorks />
        <CustomDesign />
      </main>
      <Footer />
    </>
  );
}
