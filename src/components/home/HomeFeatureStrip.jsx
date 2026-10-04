import Container from "@/components/ui/Container";
import { Share2, Zap, Smartphone, Heart } from "lucide-react";
const features = [[Zap, "Create in minutes", "Choose a design and add your details."], [Heart, "Make it personal", "Add photos, music and your own story."], [Smartphone, "Preview everything", "See the invitation before you publish."], [Share2, "Share one link", "Send it easily to family and friends."]];

export default function HomeFeatureStrip() { return <section className="relative z-20 feature-wrap" aria-label="Invitation benefits"><Container className="feature-strip"><div className="grid grid-cols-2 lg:grid-cols-4">{features.map(([Icon, title, note]) => <div key={title} className="feature-item"><Icon aria-hidden="true" /><div><h2>{title}</h2><span>{note}</span></div></div>)}</div></Container></section>; }
