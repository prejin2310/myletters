"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Link2, LockKeyhole, X } from "lucide-react";
import TemplateRenderer from "@/invitation-templates/TemplateRenderer";
import { getInvitationTemplate } from "@/invitation-templates/registry";
import { getNestedValue } from "@/lib/updateNestedValue";
import { uploadInvitationImage } from "@/lib/services/mediaService";
import styles from "./PreviewPane.module.css";

const inputClass = "w-full rounded-lg border border-[#EDE7E9] bg-white px-3 py-2 text-sm outline-none focus:border-[#D8D0D2] focus:ring-0";
const readValue = (invitation, field) => getNestedValue(field.target === "theme" ? invitation.theme || {} : invitation, field.path) ?? field.defaultValue ?? "";

function ActionContextBox({ context, invitation, onClose, onChange }) {
  const [values, setValues] = useState(() => Object.fromEntries(context.fields.map((field) => [field.path, readValue(invitation, field)])));
  const save = () => { context.fields.forEach((field) => onChange(field.path, values[field.path], field.target)); onClose(); };
  return <div className="fixed z-[45] w-[min(22rem,calc(100vw-2rem))] rounded-xl border border-[#EDE7E9] bg-white p-4 shadow-2xl" style={{ top: Math.max(12, context.rect.bottom + 8), left: Math.max(12, Math.min(context.rect.left, globalThis.innerWidth - 364)) }} onClick={(event) => event.stopPropagation()}>
    <div className="mb-3 flex items-start justify-between gap-3"><div><p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-[.14em] text-[#B45A69]"><Link2 size={12} />Action details</p><p className="mt-1 text-sm font-semibold">{context.title}</p></div><button type="button" onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg text-[#6C1C37]" aria-label="Close action details"><X size={16} /></button></div>
    <div className="grid gap-3">{context.fields.map((field) => <label key={field.path} className="grid gap-1 text-xs font-semibold">{field.label}{field.type === "textarea" ? <textarea className={inputClass} rows={3} value={values[field.path] || ""} onChange={(event) => setValues((current) => ({ ...current, [field.path]: event.target.value }))} /> : <input className={inputClass} type={field.type === "date" || field.type === "time" || field.type === "url" ? field.type : "text"} value={values[field.path] || ""} onChange={(event) => setValues((current) => ({ ...current, [field.path]: event.target.value }))} />}</label>)}</div>
    <button type="button" onClick={save} className="mt-3 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#6C1C37] px-3 text-sm font-bold text-white"><Check size={15} />Save action details</button><p className="mt-2 flex items-center gap-1 text-[11px] leading-4 text-[#71696B]"><LockKeyhole size={12} />The button style and position stay fixed.</p>
  </div>;
}

export default function PreviewPane({ templateId, invitation, mode = "editor", viewport = "desktop", activeTarget, navigation, onSelectRegion, onChange, onFocus, user, invitationId }) {
  const paneRef = useRef(null); const currentHighlight = useRef(null); const [context, setContext] = useState(null); const template = getInvitationTemplate(templateId);
  useEffect(() => {
    if (mode !== "editor" || !paneRef.current || !template) return undefined;
    const change = onChange || globalThis.__myLetterEditorChange;
    const fields = (template.editorConfig || []).flatMap((section) => section.fields || []);
    const liveFields = fields.filter((field) => field.previewTarget && ["text", "textarea", "date", "time", "url", "image"].includes(field.type));
    const cleanups = [];
    liveFields.forEach((field) => {
      const target = [...paneRef.current.querySelectorAll(`[data-preview-target="${field.previewTarget}"]`)].find((item) => !item.closest("[data-live-field-path]") && !item.matches("[data-editable-text]") && !item.querySelector("[data-editable-text]"));
      if (!target || target.matches("input,textarea,select,button,a")) return;
      target.setAttribute("data-live-field-path", field.path); target.setAttribute("data-live-field-label", field.label); target.setAttribute("data-live-field-type", field.type);
      if (field.type === "image") {
        target.setAttribute("data-live-image", "true");
        const onImageClick = () => { const input = globalThis.document.createElement("input"); input.type = "file"; input.accept = "image/*"; input.onchange = async () => { const file = input.files?.[0]; if (!file) return; const result = await uploadInvitationImage({ user, invitationId, file }); if (target.tagName === "IMG") target.src = result.url; change?.(field.path, result.reference, field.target); }; input.click(); };
        target.addEventListener("click", onImageClick); cleanups.push(() => { target.removeAttribute("data-live-field-path"); target.removeAttribute("data-live-field-label"); target.removeAttribute("data-live-field-type"); target.removeAttribute("data-live-image"); target.removeEventListener("click", onImageClick); }); return;
      }
      target.setAttribute("contenteditable", "true"); target.setAttribute("spellcheck", "false");
      const onInput = () => change?.(field.path, target.innerText, field.target); const onFocusField = () => { target.setAttribute("data-live-editing", "true"); onFocus?.(field.previewTarget); }; const onBlur = () => target.removeAttribute("data-live-editing");
      target.addEventListener("input", onInput); target.addEventListener("focus", onFocusField); target.addEventListener("blur", onBlur); cleanups.push(() => { target.removeAttribute("data-live-field-path"); target.removeAttribute("data-live-field-label"); target.removeAttribute("data-live-field-type"); target.removeAttribute("contenteditable"); target.removeAttribute("spellcheck"); target.removeAttribute("data-live-editing"); target.removeEventListener("input", onInput); target.removeEventListener("focus", onFocusField); target.removeEventListener("blur", onBlur); });
    });
    const onActionClick = (event) => {
      const action = event.target.closest?.("a,button"); if (!action || !paneRef.current.contains(action)) return;
      if (action.closest("[data-live-field-path]")) return;
      const text = action.textContent?.toLowerCase() || ""; const href = action.getAttribute("href") || ""; const targetName = action.dataset.previewTarget || (href.includes("maps") || text.includes("map") ? "venue-map" : text.includes("calendar") ? "calendar" : "");
      if (!targetName) return;
      const actionFields = targetName === "calendar" ? fields.filter((field) => /date|time/i.test(field.path) && ["date", "time", "text"].includes(field.type)).slice(0, 3) : fields.filter((field) => field.previewTarget === targetName || /mapUrl/i.test(field.path));
      if (!actionFields.length) return;
      event.preventDefault(); setContext({ title: targetName === "calendar" ? "Calendar details" : "Location link", fields: actionFields, rect: action.getBoundingClientRect() });
    };
    paneRef.current.addEventListener("click", onActionClick, true); cleanups.push(() => paneRef.current?.removeEventListener("click", onActionClick, true));
    return () => cleanups.forEach((cleanup) => cleanup());
  }, [invitation, invitationId, mode, onChange, onFocus, template, user]);

  useEffect(() => { if (mode !== "editor" || !activeTarget || !navigation || !paneRef.current) return; const target = [...paneRef.current.querySelectorAll("[data-preview-target]")].find((element) => element.dataset.previewTarget === activeTarget); if (!target) return; currentHighlight.current?.removeAttribute("data-editor-active"); target.setAttribute("data-editor-active", "true"); currentHighlight.current = target; target.scrollIntoView({ behavior: globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "center" }); }, [activeTarget, navigation, mode]);

  return <><div ref={paneRef} className={`${mode === "guest" || mode === "full" ? styles.full : styles.editing} ${viewport === "mobile" ? styles.mobileMode : ""}`}><div className={`${mode === "guest" || mode === "full" ? styles.fullCanvas : styles.editingCanvas} ${viewport === "mobile" ? styles.mobileCanvas : ""}`}><TemplateRenderer templateId={templateId} invitation={invitation} mode={mode} onSelectRegion={onSelectRegion} onChange={onChange} onFocus={onFocus} user={user} invitationId={invitationId} /></div></div>{context ? <ActionContextBox context={context} invitation={invitation} onClose={() => setContext(null)} onChange={onChange || globalThis.__myLetterEditorChange} /> : null}</>;
}
