import Link from "next/link";
import Container from "@/components/ui/Container";
import SocialLinks from "@/components/shared/SocialLinks";
import { siteConfig } from "@/config/site";

const links = [["Templates", "/invitations"], ["Custom design", "/custom-design"], ["About us", "/about"], ["Contact us", "/contact"], ["Privacy policy", "/privacy-policy"], ["Data storage policy", "/data-storage-policy"]];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-ticker" aria-hidden="true"><span>MOMENTIA ✦ MADE FOR MOMENTS ✦ MOMENTIA ✦ MADE FOR MOMENTS ✦ MOMENTIA ✦ MADE FOR MOMENTS ✦ MOMENTIA ✦ MADE FOR MOMENTS ✦ MOMENTIA ✦ MADE FOR MOMENTS ✦ MOMENTIA ✦ MADE FOR MOMENTS ✦ MOMENTIA ✦ MADE FOR MOMENTS ✦ MOMENTIA ✦ MADE FOR MOMENTS ✦ MOMENTIA ✦ MADE FOR MOMENTS ✦ MOMENTIA ✦ MADE FOR MOMENTS ✦</span></div>
      <Container>
        <div className="footer-feature">
          <p>Every invitation begins with a feeling. We help you turn that feeling into something beautiful to share.</p>
          <div><h2>Made for moments<br /><em>worth sharing.</em></h2></div>
        </div>
        <div className="footer-bottom">
          <div><Link href="/" className="footer-brand" aria-label={`${siteConfig.name} home`}>{siteConfig.name}</Link><p>{siteConfig.tagline}</p></div>
          <nav className="footer-nav" aria-label="Footer navigation">{links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}</nav>
          <div className="footer-social"><span>Follow along</span><SocialLinks /></div>
        </div>
        <div className="footer-copyright"><span>© {new Date().getFullYear()} {siteConfig.name}</span><span>A product of devlpr.labs.</span></div>
      </Container>
    </footer>
  );
}
