"use client";

import { activeTemplates } from "@/invitation-templates/catalog";
import CollectionShowcase from "@/components/home/CollectionShowcase";

export default function FeaturedInvitations() {
  const templates = activeTemplates;
  const featured = templates.filter((template) => template.featured);
  return <section id="featured-invitations" className="atelier-collection"><CollectionShowcase templates={featured.length ? featured : templates} /></section>;
}
