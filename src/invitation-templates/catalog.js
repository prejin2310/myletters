import { codeTemplateManifest } from "./manifest.mjs";

export const eventCategories = [
  { name: "All", slug: "all", href: "/invitations", swatch: "bg-primary", mark: "grid" },
  { name: "Wedding", slug: "wedding", href: "/invitations?category=wedding", swatch: "bg-blush", mark: "rings" },
  { name: "Engagement", slug: "engagement", href: "/invitations?category=engagement", swatch: "bg-blush-soft", mark: "spark" },
  { name: "Birthday", slug: "birthday", href: "/invitations?category=birthday", swatch: "bg-blush", mark: "cake" },
  { name: "Baby Shower", slug: "baby-shower", href: "/invitations?category=baby-shower", swatch: "bg-rose", mark: "bloom" },
  { name: "Housewarming", slug: "housewarming", href: "/invitations?category=housewarming", swatch: "bg-blush-soft", mark: "home" },
  { name: "Baptism", slug: "baptism", href: "/invitations?category=baptism", swatch: "bg-blush-soft", mark: "cross" }
];

const internalMetadataKeys = new Set(["registrationPrice", "defaultTheme", "implementationFiles", "capabilities", "supportedLanguages", "categoryId"]);
export const templates = codeTemplateManifest.map((template) => Object.fromEntries(Object.entries(template).filter(([key]) => !internalMetadataKeys.has(key))));

export const activeTemplates = templates.filter((template) => template.isActive);
export const invitationStyles = [...new Set(activeTemplates.map((template) => template.style))];

export function getTemplateById(id) {
  return activeTemplates.find((template) => template.id === id);
}

export function getTemplateBySlug(slug) {
  return activeTemplates.find((template) => template.slug === slug);
}
