import Link from "next/link";
import Container from "@/components/ui/Container";
import { eventCategories } from "@/invitation-templates/catalog";

function OccasionMark({ mark }) {
  const paths = {
    rings: <><circle cx="9" cy="12" r="5" /><circle cx="15" cy="12" r="5" /></>,
    spark: <path d="m12 3 1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5L12 3Z" />,
    cake: <><path d="M5 11h14v9H5zM4 15h16M8 11V8m4 3V7m4 4V8" /><path d="M8 6c1-1 1-2 0-3M12 5c1-1 1-2 0-3M16 6c1-1 1-2 0-3" /></>,
    bloom: <><circle cx="12" cy="12" r="2" /><path d="M12 10C9 5 12 3 12 3s3 2 0 7Zm2 2c5-3 7 0 7 0s-2 3-7 0Zm-2 2c3 5 0 7 0 7s-3-2 0-7Zm-2-2c-5 3-7 0-7 0s2-3 7 0Z" /></>,
    home: <><path d="m3 11 9-7 9 7" /><path d="M5 10v10h14V10M10 20v-6h4v6" /></>,
    cross: <path d="M10 3h4v6h5v4h-5v8h-4v-8H5V9h5V3Z" />
  };
  return <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[mark]}</svg>;
}

export default function OccasionBrowser() { const occasions = eventCategories.filter((category) => category.slug !== "all").slice(0, 7); return <section className="occasion-section"><Container><div className="section-heading occasion-heading"><div><p className="eyebrow">Find your occasion</p><h2>Start with what<br /><em>you&apos;re celebrating.</em></h2></div></div><nav className="occasion-grid" aria-label="Browse invitations by occasion">{occasions.map((category, index) => <Link key={category.slug} href={category.href} className={`occasion-tile occasion-tile--${index + 1}`}><span className="occasion-index">0{index + 1}</span><span>{category.name}</span><span aria-hidden="true" className="occasion-arrow">↗</span></Link>)}</nav></Container></section>; }
