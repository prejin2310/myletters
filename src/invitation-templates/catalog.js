export const eventCategories = [
  { name: "All", slug: "all", href: "/invitations", swatch: "bg-primary", mark: "grid" },
  { name: "Wedding", slug: "wedding", href: "/invitations?category=wedding", swatch: "bg-blush", mark: "rings" },
  { name: "Engagement", slug: "engagement", href: "/invitations?category=engagement", swatch: "bg-blush-soft", mark: "spark" },
  { name: "Birthday", slug: "birthday", href: "/invitations?category=birthday", swatch: "bg-blush", mark: "cake" },
  { name: "Baby Shower", slug: "baby-shower", href: "/invitations?category=baby-shower", swatch: "bg-rose", mark: "bloom" },
  { name: "Housewarming", slug: "housewarming", href: "/invitations?category=housewarming", swatch: "bg-blush-soft", mark: "home" },
  { name: "Baptism", slug: "baptism", href: "/invitations?category=baptism", swatch: "bg-blush-soft", mark: "cross" }
];

export const templates = [
  {
    id: "kerala-heritage",
    slug: "kerala-heritage",
    name: "Kerala Heritage",
    category: "Wedding",
    style: "Traditional",
    description: "A wedding invitation inspired by Kerala's heritage, with a graceful ceremony flow and thoughtful details for every guest.",
    price: "From Rs. 1,200",
    thumbnail: "/images/invitations/kerala-heritage.svg",
    previewAlt: "Kerala Heritage wedding invitation preview",
    features: ["Mobile optimized", "Event schedule", "Venue maps", "Photo gallery"],
    isNew: true,
    isActive: true,
    releaseOrder: 1,
    popularity: 100
  },
  {
    id: "botanical-watercolor",
    slug: "botanical-watercolor",
    name: "Botanical Watercolor",
    category: "Wedding",
    style: "Botanical",
    description: "A romantic watercolor save-the-date framed in soft greenery, warm paper, and an editorial Indian wedding palette.",
    price: "From Rs. 1,200",
    thumbnail: "/templates/botanical-watercolor/thumbnail.svg",
    previewAlt: "Botanical Watercolor wedding invitation preview",
    features: ["Mobile optimized", "Animated cover", "Venue maps", "Photo gallery"],
    isNew: true,
    isActive: true,
    releaseOrder: 2,
    popularity: 96
  }
];

export const activeTemplates = templates.filter((template) => template.isActive);
export const invitationStyles = [...new Set(activeTemplates.map((template) => template.style))];

export function getTemplateById(id) {
  return activeTemplates.find((template) => template.id === id);
}

export function getTemplateBySlug(slug) {
  return activeTemplates.find((template) => template.slug === slug);
}
