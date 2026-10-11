// Server-safe metadata for code-backed invitation templates. Keep React
// components, editor schemas and sample content in their implementation folders.
export const codeTemplateManifest = [
  {
    id: "navy-botanical", slug: "navy-botanical", name: "Navy Botanical", category: "Wedding", categoryId: "wedding", style: "Botanical",
    description: "A refined navy and ivory botanical wedding invitation with a spacious three-scene cinematic story.",
    price: "From Rs. 1,200", registrationPrice: 1200, thumbnail: "/templates/navy-botanical/thumbnail.svg", previewAlt: "Navy botanical wedding invitation preview",
    features: ["Mobile optimized", "Cinematic scenes", "Venue maps", "Save the date video"], capabilities: ["video", "map", "calendar"], supportedLanguages: ["english", "malayalam"],
    isNew: true, isActive: true, releaseOrder: 8, popularity: 0,
    defaultTheme: { background: "#F5F5F5", surface: "#F5F5F5", text: "#10264D", muted: "#10264D", accent: "#10264D", border: "#10264D", headingFont: "DM Serif Display, Georgia, serif", bodyFont: "Georgia, serif" },
    implementationFiles: ["NavyBotanical.jsx", "NavyBotanical.module.css", "defaultData.js", "editorConfig.js"]
  },
  {
    id: "golden-bloom", slug: "golden-bloom", name: "Golden Bloom", category: "Wedding", categoryId: "wedding", style: "Sunflower",
    description: "A warm watercolor wedding invitation with golden sunflowers, editorial typography and cinematic floral movement.",
    price: "From Rs. 1,200", registrationPrice: 1200, thumbnail: "/templates/golden-bloom/thumbnail.svg", previewAlt: "Golden Bloom cinematic sunflower wedding invitation preview",
    features: ["Mobile optimized", "Cinematic scenes", "Venue maps", "Photo gallery"], capabilities: ["gallery", "video", "map", "blessing"], supportedLanguages: ["english", "malayalam", "tamil"],
    isNew: true, isActive: true, releaseOrder: 7, popularity: 100,
    defaultTheme: { headingFont: "Georgia, 'Times New Roman', serif", bodyFont: "Arial, sans-serif" },
    implementationFiles: ["GoldenBloom.jsx", "defaultData.js", "editorConfig.js"]
  },
  {
    id: "watercolor-bloom", slug: "watercolor-bloom", name: "Watercolor Bloom", category: "Wedding", categoryId: "wedding", style: "Watercolor",
    description: "A romantic watercolor wedding invitation with expressive florals, editorial typography and flowing cinematic transitions.",
    price: "From Rs. 1,200", registrationPrice: 1200, thumbnail: "/templates/watercolor-bloom/thumbnail.svg", previewAlt: "Watercolor Bloom cinematic floral wedding invitation preview",
    features: ["Mobile optimized", "Cinematic scenes", "Venue maps", "Photo gallery"], capabilities: ["gallery", "video", "map"], supportedLanguages: ["english", "malayalam", "tamil"],
    isNew: true, isActive: true, releaseOrder: 6, popularity: 99,
    defaultTheme: { headingFont: "Georgia, 'Times New Roman', serif", bodyFont: "Arial, sans-serif" },
    implementationFiles: ["WatercolorBloom.jsx", "defaultData.js", "editorConfig.js"]
  },
  {
    id: "botanical-monogram", slug: "botanical-monogram", name: "Botanical Monogram", category: "Wedding", categoryId: "wedding", style: "Botanical",
    description: "A timeless botanical wedding invitation with elegant monograms, fine-art photography and soft eucalyptus details.",
    price: "From Rs. 1,200", registrationPrice: 1200, thumbnail: "/templates/botanical-monogram/thumbnail.svg", previewAlt: "Botanical Monogram cinematic wedding invitation preview",
    features: ["Mobile optimized", "Cinematic scenes", "Venue maps", "Photo gallery"], capabilities: ["gallery", "video", "map", "calendar", "blessing"], supportedLanguages: ["english", "malayalam", "tamil"],
    isNew: true, isActive: true, releaseOrder: 5, popularity: 97, defaultTheme: null,
    implementationFiles: ["BotanicalMonogram.jsx", "defaultData.js", "editorConfig.js"]
  },
  {
    id: "heritage-doorway", slug: "heritage-doorway", name: "Heritage Doorway", category: "Wedding", categoryId: "wedding", style: "Cinematic",
    description: "A cinematic heritage invitation where ceremonial doors open into a warm wedding story.",
    price: "From Rs. 1,200", registrationPrice: 1200, thumbnail: "/templates/heritage-doorway/thumbnail.svg", previewAlt: "Heritage Doorway cinematic wedding invitation preview",
    features: ["Mobile optimized", "Cinematic scenes", "Venue maps", "Photo gallery"], capabilities: ["gallery", "video", "map", "music"], supportedLanguages: ["english", "malayalam", "tamil"],
    isNew: true, isActive: true, releaseOrder: 4, popularity: 99, defaultTheme: null,
    implementationFiles: ["HeritageDoorway.jsx", "defaultData.js", "editorConfig.js"]
  },
  {
    id: "lotus-sacred", slug: "lotus-sacred", name: "Lotus Sacred", category: "Wedding", categoryId: "wedding", style: "Cinematic",
    description: "A cinematic Indian wedding invitation unfolding over a dark lotus pond, with ceremonial typography and quiet natural movement.",
    price: "From Rs. 1,200", registrationPrice: 1200, thumbnail: "/templates/lotus-sacred/thumbnail.svg", previewAlt: "Lotus Sacred cinematic wedding invitation preview",
    features: ["Mobile optimized", "Cinematic scenes", "Venue maps", "Photo gallery"], capabilities: ["gallery", "video", "map"], supportedLanguages: ["english", "malayalam", "tamil"],
    isNew: true, isActive: true, releaseOrder: 3, popularity: 98,
    defaultTheme: { headingFont: "Georgia, 'Times New Roman', serif", bodyFont: "Arial, sans-serif" },
    implementationFiles: ["LotusSacred.jsx", "defaultData.js", "editorConfig.js"]
  }
];

export const canonicalTemplateIds = codeTemplateManifest.map((template) => template.id);

export function assertTemplateRegistry(registry) {
  const manifestIds = [...canonicalTemplateIds].sort();
  const registryIds = Object.keys(registry || {}).sort();
  if (JSON.stringify(manifestIds) !== JSON.stringify(registryIds)) throw new Error("Template registry and server-safe manifest IDs do not match.");
  for (const id of manifestIds) if (!registry[id]?.component || !registry[id]?.defaultData || !registry[id]?.editorConfig) throw new Error(`Template implementation is incomplete: ${id}`);
}
