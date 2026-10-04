/**
 * Curated template typography. IDs are stable product identifiers; family names
 * are presentation details and must not be used as persisted values.
 */
export const templateFonts = {
  english: [
    { id: "cormorant", label: "Cormorant Garamond", language: "english", category: "editorial-serif", cssVariable: "--font-cormorant", sample: "Wedding Invitation" },
    { id: "playfair", label: "Playfair Display", language: "english", category: "luxury-serif", cssVariable: "--font-playfair", sample: "Wedding Invitation" },
    { id: "dm-serif", label: "DM Serif Display", language: "english", category: "romantic-serif", cssVariable: "--font-dm-serif", sample: "Wedding Invitation" },
    { id: "lora", label: "Lora", language: "english", category: "traditional-display", cssVariable: "--font-lora", sample: "Wedding Invitation" },
    { id: "manrope", label: "Manrope", language: "english", category: "modern-sans", cssVariable: "--font-manrope", sample: "Wedding Invitation" },
    { id: "inter", label: "Inter", language: "english", category: "minimal-sans", cssVariable: "--font-inter", sample: "Wedding Invitation" }
  ],
  malayalam: [
    { id: "noto-serif-malayalam", label: "Noto Serif Malayalam", language: "malayalam", category: "elegant", cssVariable: "--font-noto-serif-malayalam", sample: "വിവാഹ ക്ഷണം" },
    { id: "noto-sans-malayalam", label: "Noto Sans Malayalam", language: "malayalam", category: "clean-readable", cssVariable: "--font-noto-sans-malayalam", sample: "വിവാഹ ക്ഷണം" },
    { id: "manjari", label: "Manjari", language: "malayalam", category: "traditional", cssVariable: "--font-manjari", sample: "വിവാഹ ക്ഷണം" },
    { id: "gayathri", label: "Gayathri", language: "malayalam", category: "formal", cssVariable: "--font-gayathri", sample: "വിവാഹ ക്ഷണം" }
  ],
  tamil: [
    { id: "noto-serif-tamil", label: "Noto Serif Tamil", language: "tamil", category: "elegant", cssVariable: "--font-noto-serif-tamil", sample: "திருமண அழைப்பிதழ்" },
    { id: "noto-sans-tamil", label: "Noto Sans Tamil", language: "tamil", category: "clean-readable", cssVariable: "--font-noto-sans-tamil", sample: "திருமண அழைப்பிதழ்" },
    { id: "hind-madurai", label: "Hind Madurai", language: "tamil", category: "modern", cssVariable: "--font-hind-madurai", sample: "திருமண அழைப்பிதழ்" },
    { id: "mukta-malar", label: "Mukta Malar", language: "tamil", category: "formal", cssVariable: "--font-mukta-malar", sample: "திருமண அழைப்பிதழ்" }
  ]
};

export const allTemplateFonts = Object.values(templateFonts).flat();
export const templateFontMap = Object.fromEntries(allTemplateFonts.map((font) => [font.id, font]));
export const getTemplateFonts = (language) => templateFonts[language] || templateFonts.english;
