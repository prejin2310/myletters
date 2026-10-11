import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Container from "@/components/ui/Container";
import SectionReveal from "@/components/home/SectionReveal";

export default function CustomDesignCTA() {
  return (
    <SectionReveal as="section" className="custom-section" aria-labelledby="custom-design-title">
      <Container>
        <div className="custom-mosaic-intro">
          <div><span className="custom-eyebrow">04 / Custom Design</span><h2 id="custom-design-title">We design beyond<br /><em>the templates.</em></h2></div>
          <div><p>Looking for something beyond the listed templates? We create a custom invitation around your celebration—from colours, language and imagery to layout and interactive details. Contact us and we&apos;ll design it with you.</p><Link href="/contact?topic=custom-design" className="custom-intro-link">Contact us for a custom design <ArrowUpRight size={16} aria-hidden="true" /></Link></div>
        </div>
      </Container>
    </SectionReveal>
  );
}
