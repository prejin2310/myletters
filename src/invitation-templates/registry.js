import KeralaHeritage from "./kerala-heritage/KeralaHeritage";
import keralaHeritageDefaultData from "./kerala-heritage/defaultData";
import keralaHeritageEditorConfig from "./kerala-heritage/editorConfig";
import BotanicalWatercolor from "./botanical-watercolor/BotanicalWatercolor";
import botanicalWatercolorDefaultData from "./botanical-watercolor/defaultData";
import botanicalWatercolorEditorConfig from "./botanical-watercolor/editorConfig";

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
