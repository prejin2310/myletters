"use client";

import { useEffect, useRef, useState } from "react";
import { getNestedValue } from "@/lib/updateNestedValue";

const SIZE_PATHS = {
  "couple-names": "typography.coupleNames.size",
  "invitation-message": "typography.invitationMessage.size",
  "invitation-message-text": "typography.invitationMessage.size",
  "event-title": "typography.eventTitle.size",
  "event-note": "typography.eventNote.size",
  "family-names": "typography.familyNames.size",
  family: "typography.familyNames.size",
  "venue-name": "typography.venueName.size",
  "venue-address": "typography.venueAddress.size",
  closing: "typography.closingMessage.size",
  "closing-message": "typography.closingMessage.size",
};

const SIZE_LIMITS = { min: 12, max: 72, step: 1 };
const FONT_OPTIONS = [
  ["Georgia, 'Times New Roman', serif", "Classic serif"],
  ["'Playfair Display', Georgia, serif", "Editorial serif"],
  ["Arial, sans-serif", "Clean sans"],
];
const COLOR_OPTIONS = ["#2d3b2b", "#6c1c37", "#8b5e3c", "#173f37", "#262326"];

export default function EditableText({ value = "", className, style, previewTarget, mode = "guest", onChange, onThemeChange, theme, multiline = false }) {
  const [editing, setEditing] = useState(false);
  const ref = useRef(null);
  const sizePath = SIZE_PATHS[previewTarget];
  const fontPath = /couple|event-title|venue-name|closing/.test(previewTarget || "") ? "headingFont" : "bodyFont";

  useEffect(() => {
    if (!editing || !ref.current) return;
    ref.current.focus();
    const selection = globalThis.getSelection?.();
    const range = globalThis.document?.createRange();
    if (selection && range) { range.selectNodeContents(ref.current); range.collapse(false); selection.removeAllRanges(); selection.addRange(range); }
  }, [editing]);

  if (mode !== "editor") return <span data-preview-target={previewTarget} className={className} style={style}>{value == null ? "" : String(value)}</span>;

  const updateText = () => { if (ref.current) onChange?.(multiline ? ref.current.innerText : ref.current.textContent); };
  const updateSize = (delta) => { if (!sizePath) return; const currentSize = Number(getNestedValue(theme || {}, sizePath)) || 16; onThemeChange?.(sizePath, Math.max(SIZE_LIMITS.min, Math.min(SIZE_LIMITS.max, currentSize + delta)), "theme"); };
  const updateFont = (event) => onThemeChange?.(fontPath, event.target.value, "theme");
  const updateColor = (color) => onThemeChange?.("text", color, "theme");

  return <span className="relative inline" data-preview-target={previewTarget}>
    <span ref={ref} contentEditable={editing} suppressContentEditableWarning spellCheck={false} data-editable-text="true" className={`${className || ""} editable-text`} style={style} onClick={(event) => { event.stopPropagation(); setEditing(true); }} onInput={updateText} onBlur={() => { updateText(); setEditing(false); }}>{value == null ? "" : String(value)}</span>
    {editing ? <span className="live-edit-toolbar" role="toolbar" aria-label="Text options" onMouseDown={(event) => event.preventDefault()}><button type="button" onClick={() => updateSize(-1)} disabled={!sizePath} aria-label="Make text smaller">A−</button><button type="button" onClick={() => updateSize(1)} disabled={!sizePath} aria-label="Make text larger">A+</button><select value={theme?.[fontPath] || ""} onChange={updateFont} aria-label="Font"><option value="">Font</option>{FONT_OPTIONS.map(([font, label]) => <option key={font} value={font}>{label}</option>)}</select><span className="live-edit-colors" aria-label="Text color">{COLOR_OPTIONS.map((color) => <button type="button" key={color} onClick={() => updateColor(color)} style={{ backgroundColor: color }} aria-label={`Use ${color} text`} />)}</span></span> : null}
  </span>;
}
