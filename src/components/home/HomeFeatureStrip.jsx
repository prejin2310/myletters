"use client";

import Link from "next/link";
import { Baby, CakeSlice, ChevronRight, Cross, Gem, Home, Sparkles, UsersRound } from "lucide-react";
import Container from "@/components/ui/Container";
import SectionReveal from "@/components/home/SectionReveal";
import { eventCategories } from "@/invitation-templates/catalog";

const categoryIcons = { wedding: UsersRound, engagement: Gem, birthday: CakeSlice, "baby-shower": Baby, housewarming: Home, baptism: Cross };

export default function HomeFeatureStrip() {
  const categories = eventCategories.filter((category) => category.slug !== "all");
  return <SectionReveal as="section" className="category-rail" aria-label="Choose an occasion"><Container><div className="category-rail-heading"><p className="section-numbered-label">01 / Choose an occasion</p><Link href="/invitations">View all templates</Link></div><nav className="category-rail-list" aria-label="Invitation categories">{categories.map((category, index) => { const Icon = categoryIcons[category.slug] || Sparkles; return <Link key={category.slug} href={category.href} className="category-rail-card" style={{ "--reveal-delay": `${index * 80}ms` }}><span><Icon size={19} /></span><strong>{category.name}</strong><small>Explore designs</small></Link>; })}</nav><span className="category-rail-swipe-hint" aria-hidden="true"><ChevronRight /><ChevronRight /></span></Container></SectionReveal>;
}
