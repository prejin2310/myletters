import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/home/Footer";
import Container from "@/components/ui/Container";

export default function InfoPageShell({ eyebrow, title, intro, children }) {
  return <><Navbar /><main className="info-page"><Container><div className="info-page-intro"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{intro}</p></div>{children}</Container></main><Footer /></>;
}
