import LotusSacred from "./lotus-sacred/LotusSacred";
import lotusSacredDefaultData from "./lotus-sacred/defaultData";
import lotusSacredEditorConfig from "./lotus-sacred/editorConfig";
import HeritageDoorway from "./heritage-doorway/HeritageDoorway";
import heritageDoorwayDefaultData from "./heritage-doorway/defaultData";
import heritageDoorwayEditorConfig from "./heritage-doorway/editorConfig";
import BotanicalMonogram from "./botanical-monogram/BotanicalMonogram";
import botanicalMonogramDefaultData from "./botanical-monogram/defaultData";
import botanicalMonogramEditorConfig from "./botanical-monogram/editorConfig";
import WatercolorBloom from "./watercolor-bloom/WatercolorBloom";
import watercolorBloomDefaultData from "./watercolor-bloom/defaultData";
import watercolorBloomEditorConfig from "./watercolor-bloom/editorConfig";
import GoldenBloom from "./golden-bloom/GoldenBloom";
import goldenBloomDefaultData from "./golden-bloom/defaultData";
import goldenBloomEditorConfig from "./golden-bloom/editorConfig";
import NavyBotanical from "./navy-botanical/NavyBotanical";
import navyBotanicalDefaultData from "./navy-botanical/defaultData";
import navyBotanicalEditorConfig from "./navy-botanical/editorConfig";
import { assertTemplateRegistry } from "./manifest.mjs";

export const invitationTemplateRegistry = {
  "navy-botanical": {
    component: NavyBotanical,
    defaultData: navyBotanicalDefaultData,
    editorConfig: navyBotanicalEditorConfig,
    allowedFonts: { english: ["dm-serif", "playfair", "lora"] },
    draftExpiryDays: 10,
    getDisplayTitle: (content = {}) => [content.couple?.groomName, content.couple?.brideName].filter(Boolean).join(" & ")
  },
  "golden-bloom": {
    component: GoldenBloom,
    defaultData: goldenBloomDefaultData,
    editorConfig: goldenBloomEditorConfig,
    allowedFonts: { english: ["cormorant", "playfair", "lora"], malayalam: ["noto-serif-malayalam", "manjari"], tamil: ["noto-serif-tamil", "noto-sans-tamil"] },
    draftExpiryDays: 10,
    getDisplayTitle: (content = {}) => [content.couple?.groomName, content.couple?.brideName].filter(Boolean).join(" & ")
  },
  "watercolor-bloom": {
    component: WatercolorBloom,
    defaultData: watercolorBloomDefaultData,
    editorConfig: watercolorBloomEditorConfig,
    allowedFonts: { english: ["cormorant", "playfair", "lora"], malayalam: ["noto-serif-malayalam", "manjari"], tamil: ["noto-serif-tamil", "noto-sans-tamil"] },
    draftExpiryDays: 10,
    getDisplayTitle: (content = {}) => [content.couple?.groomName, content.couple?.brideName].filter(Boolean).join(" & ")
  },
  "botanical-monogram": {
    component: BotanicalMonogram,
    defaultData: botanicalMonogramDefaultData,
    editorConfig: botanicalMonogramEditorConfig,
    allowedFonts: { english: ["cormorant", "playfair", "lora"], malayalam: ["noto-serif-malayalam", "manjari"], tamil: ["noto-serif-tamil", "noto-sans-tamil"] },
    draftExpiryDays: 10,
    getDisplayTitle: (content = {}) => [content.couple?.primary, content.couple?.secondary].filter(Boolean).join(" & ")
  },
  "lotus-sacred": {
    component: LotusSacred,
    defaultData: lotusSacredDefaultData,
    editorConfig: lotusSacredEditorConfig,
    allowedFonts: { english: ["dm-serif", "cormorant", "manrope"], malayalam: ["noto-serif-malayalam", "gayathri"], tamil: ["noto-serif-tamil", "hind-madurai"] },
    draftExpiryDays: 10,
    getDisplayTitle: (content = {}) => [content.couple?.groomName, content.couple?.brideName].filter(Boolean).join(" & ")
  },
  "heritage-doorway": {
    component: HeritageDoorway,
    defaultData: heritageDoorwayDefaultData,
    editorConfig: heritageDoorwayEditorConfig,
    allowedFonts: { english: ["playfair", "cormorant", "lora"], malayalam: ["manjari", "noto-serif-malayalam"], tamil: ["noto-serif-tamil", "mukta-malar"] },
    draftExpiryDays: 10,
    getDisplayTitle: (content = {}) => [content.couple?.groomName, content.couple?.brideName].filter(Boolean).join(" & ")
  },
};

assertTemplateRegistry(invitationTemplateRegistry);

export function getInvitationTemplate(templateId) {
  return invitationTemplateRegistry[templateId] ?? null;
}

export function getInvitationDisplayTitle(templateId, content) {
  const title = getInvitationTemplate(templateId)?.getDisplayTitle?.(content);
  return title?.trim() || "Untitled invitation";
}

export function getDraftExpiryDays(templateId) {
  return getInvitationTemplate(templateId)?.draftExpiryDays ?? 10;
}
