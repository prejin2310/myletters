import Navbar from "@/components/layout/Navbar";
import HomeHero from "@/components/home/HomeHero";
import HomeFeatureStrip from "@/components/home/HomeFeatureStrip";
import FeaturedInvitations from "@/components/home/FeaturedInvitations";
import HowItWorks from "@/components/home/HowItWorks";
import CustomDesignCTA from "@/components/home/CustomDesignCTA";
import Footer from "@/components/home/Footer";

export default function HomePage() {
  return (
    <>
      <Navbar overlapHero />
      <main className="overflow-x-hidden">
        <HomeHero />
        <HomeFeatureStrip />
        <FeaturedInvitations />
        <HowItWorks />
        <CustomDesignCTA />
      </main>
      <Footer />
    </>
  );
}
