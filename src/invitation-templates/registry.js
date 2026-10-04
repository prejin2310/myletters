import KeralaHeritage from "./kerala-heritage/KeralaHeritage";
import keralaHeritageDefaultData from "./kerala-heritage/defaultData";
import keralaHeritageEditorConfig from "./kerala-heritage/editorConfig";
import BotanicalWatercolor from "./botanical-watercolor/BotanicalWatercolor";
import botanicalWatercolorDefaultData from "./botanical-watercolor/defaultData";
import botanicalWatercolorEditorConfig from "./botanical-watercolor/editorConfig";
import LotusSacred from "./lotus-sacred/LotusSacred";
import lotusSacredDefaultData from "./lotus-sacred/defaultData";
import lotusSacredEditorConfig from "./lotus-sacred/editorConfig";
import HeritageDoorway from "./heritage-doorway/HeritageDoorway";
import heritageDoorwayDefaultData from "./heritage-doorway/defaultData";
import heritageDoorwayEditorConfig from "./heritage-doorway/editorConfig";

export const invitationTemplateRegistry = {
  "kerala-heritage": {
    component: KeralaHeritage,
    defaultData: keralaHeritageDefaultData,
    editorConfig: keralaHeritageEditorConfig,
    draftExpiryDays: 10,
    getDisplayTitle: (content = {}) => [content.couple?.primary, content.couple?.secondary].filter(Boolean).join(" & ")
  },
  "botanical-watercolor": {
    component: BotanicalWatercolor,
    defaultData: botanicalWatercolorDefaultData,
    editorConfig: botanicalWatercolorEditorConfig,
    draftExpiryDays: 10,
    getDisplayTitle: (content = {}) => [content.couple?.primary, content.couple?.secondary].filter(Boolean).join(" & ")
  },
  "lotus-sacred": {
    component: LotusSacred,
    defaultData: lotusSacredDefaultData,
    editorConfig: lotusSacredEditorConfig,
    draftExpiryDays: 10,
    getDisplayTitle: (content = {}) => [content.couple?.groomName, content.couple?.brideName].filter(Boolean).join(" & ")
  },
  "heritage-doorway": {
    component: HeritageDoorway,
    defaultData: heritageDoorwayDefaultData,
    editorConfig: heritageDoorwayEditorConfig,
    draftExpiryDays: 10,
    getDisplayTitle: (content = {}) => [content.couple?.groomName, content.couple?.brideName].filter(Boolean).join(" & ")
  }
};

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
