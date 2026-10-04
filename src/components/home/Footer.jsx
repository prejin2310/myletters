import Container from "@/components/ui/Container";
import SocialLinks from "@/components/shared/SocialLinks";
import { siteConfig } from "@/config/site";

const links = [["Invitations", "/invitations"], ["Custom Design", "/custom-design"], ["My Invitations", "/my-invitations"]];

export default function Footer() {
  return <footer className="site-footer"><Container><div className="footer-grid"><div><a href="/" className="font-display text-4xl font-semibold" aria-label={`${siteConfig.name} home`}>{siteConfig.name}</a><p className="mt-3 max-w-xs text-sm leading-7 text-white/65">{siteConfig.tagline}</p><p className="footer-statement">Made for moments<br /><em>worth sharing.</em></p></div><nav className="footer-links" aria-label="Footer navigation"><p className="eyebrow text-blush">Explore</p>{links.map(([label, href]) => <a key={label} href={href} className="inline-flex min-h-11 items-center text-sm font-semibold text-white/75 hover:text-white">{label}</a>)}</nav><div><p className="eyebrow text-blush">Follow along</p><SocialLinks className="mt-2" /></div></div><div className="footer-copyright">© {new Date().getFullYear()} {siteConfig.name}</div></Container></footer>;
}
