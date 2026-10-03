import KeralaHeritage from "./kerala-heritage/KeralaHeritage";
import keralaHeritageDefaultData from "./kerala-heritage/defaultData";

export const invitationTemplateRegistry = {
  "kerala-heritage": {
    component: KeralaHeritage,
    defaultData: keralaHeritageDefaultData
  }
};

export function getInvitationTemplate(templateId) {
  return invitationTemplateRegistry[templateId] ?? null;
}
