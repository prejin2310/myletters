import Navbar from "@/components/layout/Navbar";
import HomeHero from "@/components/home/HomeHero";
import HomeFeatureStrip from "@/components/home/HomeFeatureStrip";
import FeaturedInvitations from "@/components/home/FeaturedInvitations";
import HowItWorks from "@/components/home/HowItWorks";
import CustomDesignCTA from "@/components/home/CustomDesignCTA";
import Footer from "@/components/home/Footer";
import SectionReveal from "@/components/home/SectionReveal";

export default function HomePage() {
  return (
    <>
      <Navbar overlapHero />
      <main className="overflow-x-hidden">
        <HomeHero />
        <HomeFeatureStrip />
        <SectionReveal as="section" className="collection-reveal"><FeaturedInvitations /></SectionReveal>
        <HowItWorks />
        <CustomDesignCTA />
      </main>
      <Footer />
    </>
  );
}
