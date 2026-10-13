import Navbar from "@/components/layout/Navbar";
import HomeHero from "@/components/home/HomeHero";
import Footer from "@/components/home/Footer";
import HomeDeferredContent from "@/components/home/HomeDeferredContent";

export default function HomePage() {
  return (
    <>
      <Navbar overlapHero />
      <main className="overflow-x-hidden">
        <HomeHero />
        <HomeDeferredContent />
      </main>
      <Footer />
    </>
  );
}
