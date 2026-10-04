import { siteConfig } from "@/config/site";

function SocialIcon({ label }) {
  const paths = {
    Instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".75" fill="currentColor" stroke="none" /></>,
    Facebook: <path d="M14 8h3V4.5c-.7-.1-1.8-.3-3.2-.3-3.1 0-5.1 1.8-5.1 5.3V12H5.5v4h3.2v8h4.2v-8h3.3l.6-4h-3.9V9.9c0-1.2.3-1.9 1.1-1.9Z" fill="currentColor" stroke="none" />,
    WhatsApp: <><path d="M20.5 11.7A8.5 8.5 0 0 1 8 19.2L3.5 20.5 5 16.2a8.5 8.5 0 1 1 15.5-4.5Z" /><path d="M8.4 7.5c.4 3.8 2.3 5.7 6.1 6.1l1.2-1.7-2.3-1.1-.8 1c-1.5-.6-2.3-1.4-2.9-2.9l1-.8-1.1-2.3-1.2 1.7Z" /></>
  };
  return <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[label]}</svg>;
}

export default function SocialLinks({ theme = "dark", className = "" }) {
  const dark = theme === "dark";
  return <div className={`flex gap-1 ${className}`}>{siteConfig.socialLinks.map((item) => <a key={item.label} href={item.href} target="_blank" rel="noreferrer" className={`grid h-11 w-11 place-items-center rounded-full transition ${dark ? "border border-white/15 text-white/70 hover:border-white/40 hover:text-white" : "text-primary/70 hover:bg-white hover:text-primary"}`} aria-label={item.label}><SocialIcon label={item.label} /></a>)}</div>;
}
