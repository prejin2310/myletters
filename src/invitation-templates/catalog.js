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
    id: "golden-bloom",
    slug: "golden-bloom",
    name: "Golden Bloom",
    category: "Wedding",
    style: "Sunflower",
    description: "A warm watercolor wedding invitation with golden sunflowers, editorial typography and cinematic floral movement.",
    price: "From Rs. 1,200",
    thumbnail: "/templates/golden-bloom/thumbnail.svg",
    previewAlt: "Golden Bloom cinematic sunflower wedding invitation preview",
    features: ["Mobile optimized", "Cinematic scenes", "Venue maps", "Photo gallery"],
    isNew: true,
    isActive: true,
    releaseOrder: 7,
    popularity: 100
  },
  {
    id: "watercolor-bloom",
    slug: "watercolor-bloom",
    name: "Watercolor Bloom",
    category: "Wedding",
    style: "Watercolor",
    description: "A romantic watercolor wedding invitation with expressive florals, editorial typography and flowing cinematic transitions.",
    price: "From Rs. 1,200",
    thumbnail: "/templates/watercolor-bloom/thumbnail.svg",
    previewAlt: "Watercolor Bloom cinematic floral wedding invitation preview",
    features: ["Mobile optimized", "Cinematic scenes", "Venue maps", "Photo gallery"],
    isNew: true,
    isActive: true,
    releaseOrder: 6,
    popularity: 99
  },
  {
    id: "botanical-monogram",
    slug: "botanical-monogram",
    name: "Botanical Monogram",
    category: "Wedding",
    style: "Botanical",
    description: "A timeless botanical wedding invitation with elegant monograms, fine-art photography and soft eucalyptus details.",
    price: "From Rs. 1,200",
    thumbnail: "/templates/botanical-monogram/thumbnail.svg",
    previewAlt: "Botanical Monogram cinematic wedding invitation preview",
    features: ["Mobile optimized", "Cinematic scenes", "Venue maps", "Photo gallery"],
    isNew: true,
    isActive: true,
    releaseOrder: 5,
    popularity: 97
  },
  {
    id: "heritage-doorway",
    slug: "heritage-doorway",
    name: "Heritage Doorway",
    category: "Wedding",
    style: "Cinematic",
    description: "A cinematic heritage invitation where ceremonial doors open into a warm wedding story.",
    price: "From Rs. 1,200",
    thumbnail: "/templates/heritage-doorway/thumbnail.svg",
    previewAlt: "Heritage Doorway cinematic wedding invitation preview",
    features: ["Mobile optimized", "Cinematic scenes", "Venue maps", "Photo gallery"],
    isNew: true,
    isActive: true,
    releaseOrder: 4,
    popularity: 99
  },
  {
    id: "lotus-sacred",
    slug: "lotus-sacred",
    name: "Lotus Sacred",
    category: "Wedding",
    style: "Cinematic",
    description: "A cinematic Indian wedding invitation unfolding over a dark lotus pond, with ceremonial typography and quiet natural movement.",
    price: "From Rs. 1,200",
    thumbnail: "/templates/lotus-sacred/thumbnail.svg",
    previewAlt: "Lotus Sacred cinematic wedding invitation preview",
    features: ["Mobile optimized", "Cinematic scenes", "Venue maps", "Photo gallery"],
    isNew: true,
    isActive: true,
    releaseOrder: 3,
    popularity: 98
  },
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
    isActive: false,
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
    isActive: false,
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
