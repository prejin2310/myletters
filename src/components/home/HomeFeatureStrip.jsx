import Container from "@/components/ui/Container";
const features = [["01", "Beautifully animated"], ["02", "Easy to personalize"], ["03", "Made for mobile"], ["04", "Easy to share"]];

export default function HomeFeatureStrip() { return <section className="relative z-20 -mt-1 px-4 sm:px-6" aria-label="Invitation benefits"><Container className="feature-strip"><div className="grid grid-cols-2 lg:grid-cols-4">{features.map(([number, title]) => <div key={title} className="feature-item"><span>{number}</span><h2>{title}</h2></div>)}</div></Container></section>; }
