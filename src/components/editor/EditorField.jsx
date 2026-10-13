"use client";

import { useId, useRef, useState } from "react";
import { getNestedValue } from "@/lib/updateNestedValue";
import { uploadInvitationImage } from "@/lib/services/mediaService";

function placeholderFor(field) {
  if (field.placeholder) return field.placeholder;
  if (/youtube|video/i.test(field.label)) return "https://youtube.com/watch?v=...";
  if (/map|location/i.test(field.label)) return "https://maps.google.com/...";
  if (field.type === "date") return "DD / MM / YYYY";
  if (field.type === "time") return "00:00 AM";
  if (field.type === "url") return "https://example.com/...";
  if (field.type === "textarea") return "Write your message here...";
  return `Enter ${field.label.toLowerCase()}`;
}

export default function EditorField({ field, content, theme, onChange, onFocus, user, invitationId, onMediaReady, mediaUrls }) {
  const source = field.target === "theme" ? theme : content;
  const value = getNestedValue(source, field.path) ?? field.defaultValue ?? "";
  const instanceId = useId();
  const id = `field-${instanceId}-${field.path.replaceAll(".", "-")}`;
  const inputRef = useRef(null);
  const [status, setStatus] = useState("");
  const imageValue = value && typeof value === "object" ? value : { src: value || "" };
  const imageSource = mediaUrls?.[imageValue.path] || imageValue.src;
  const change = (next) => onChange(field.path, next, field.target);
  if (field.type === "image") {
    const choose = async (event) => {
      const file = event.target.files?.[0]; event.target.value = ""; if (!file) return;
      setStatus("Uploading...");
      try { const result = await uploadInvitationImage({ user, invitationId, file }); change({ ...result.reference, alt: imageValue.alt || "" }); onMediaReady(result.reference.path, result.url); setStatus("Photo ready"); }
      catch (error) { setStatus(error.message || "Upload failed"); }
    };
    const frame = { x: 0, y: 0, zoom: 1, ...(imageValue.position || {}) };
    const fixedFrame = field.fixedSize || field.path.startsWith("opening.");
    return <div className="grid gap-2"><span className="text-sm font-semibold">{field.label}</span>{imageSource ? <img src={imageSource} alt="" className="h-32 w-full rounded-lg object-cover" style={{ objectPosition: `${50 + Number(frame.x)}% ${50 + Number(frame.y)}%`, transform: `scale(${Number(frame.zoom)})` }} /> : <div className="grid h-32 place-items-center rounded-lg bg-surface-subtle text-xs text-muted-foreground">No photo selected</div>}<div className="flex flex-wrap gap-2"><button type="button" onClick={() => inputRef.current?.click()} className="min-h-10 rounded-lg bg-primary px-3 text-xs font-bold text-white">{imageSource ? "Replace" : "Choose photo"}</button>{imageSource ? <button type="button" onClick={() => change(null)} className="min-h-10 rounded-lg border border-border px-3 text-xs font-bold text-primary">Remove</button> : null}</div><input ref={inputRef} type="file" accept="image/*" onChange={choose} className="sr-only" /><span className="text-xs text-muted-foreground" role="status">{status}</span>{imageSource && !fixedFrame ? <label className="text-xs">Adjust zoom<input type="range" min="1" max="2" step=".05" value={frame.zoom} onChange={(event) => change({ ...imageValue, position: { ...frame, zoom: Number(event.target.value) } })} className="ml-2 align-middle accent-primary" /></label> : fixedFrame ? <span className="text-xs text-muted-foreground">Sizing is fixed to protect this template’s alignment.</span> : null}</div>;
  }
  const common = { id, name: field.path, value, min: field.min, max: field.max, step: field.step, placeholder: placeholderFor(field), required: field.required, onChange: (event) => change(field.type === 'range' ? Number(event.target.value) : event.target.value), onFocus: () => onFocus?.(field.previewTarget), className: "mt-1 min-h-11 w-full rounded-none border border-[#d8d6d2] bg-white px-3 py-2 font-sans text-sm text-[#30292c] outline-none transition focus:border-[#6c1c37] focus:ring-0 focus-visible:outline-none selection:bg-transparent" };
  return <label htmlFor={id} className="grid gap-1 text-sm font-semibold text-foreground">{field.label}{field.type === "textarea" ? <textarea {...common} rows={field.rows || 3} maxLength={field.maxLength} /> : field.type === "checkbox" ? <span className="flex items-center gap-2"><input id={id} type="checkbox" checked={Boolean(value)} onChange={(event) => change(event.target.checked)} className="h-4 w-4 accent-primary" />{field.description || "Show section"}</span> : field.type === "select" ? <select {...common}>{field.options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select> : <input {...common} type={field.type === "date" || field.type === "time" ? field.type : field.type} maxLength={field.maxLength} />}</label>;
}
