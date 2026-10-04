import Navbar from "@/components/layout/Navbar";
import HomeHero from "@/components/home/HomeHero";
import HomeFeatureStrip from "@/components/home/HomeFeatureStrip";
import FeaturedInvitations from "@/components/home/FeaturedInvitations";
import OccasionBrowser from "@/components/home/OccasionBrowser";
import HowItWorks from "@/components/home/HowItWorks";
import CustomDesignCTA from "@/components/home/CustomDesignCTA";
import Footer from "@/components/home/Footer";
import TrustLine from "@/components/home/TrustLine";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <TrustLine />
      <main className="overflow-x-hidden">
        <HomeHero />
        <HomeFeatureStrip />
        <FeaturedInvitations />
        <OccasionBrowser />
        <HowItWorks />
        <CustomDesignCTA />
      </main>
      <Footer />
    </>
  );
}
