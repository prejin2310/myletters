"use client";

import { useRef, useState } from "react";
import { getNestedValue } from "@/lib/updateNestedValue";
import { uploadInvitationImage } from "@/lib/services/mediaService";

export default function EditorField({ field, content, theme, onChange, onFocus, user, invitationId, onMediaReady, mediaUrls }) {
  const source = field.target === "theme" ? theme : content;
  const value = getNestedValue(source, field.path) ?? field.defaultValue ?? "";
  const id = `field-${field.path.replaceAll(".", "-")}`;
  const inputRef = useRef(null);
  const [status, setStatus] = useState("empty");
  const [error, setError] = useState("");
  const imageSource = typeof value === "string" ? value : mediaUrls?.[value?.path] || value?.src || "";
  const common = {
    id,
    name: field.path,
    value,
    placeholder: field.placeholder,
    required: field.required,
    onChange: (event) => onChange(field.path, event.target.value, field.target),
    onFocus: () => onFocus(field.previewTarget),
    className: "mt-2 min-h-12 w-full rounded-xl border border-input bg-white px-4 py-3 text-sm text-foreground shadow-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-blush-soft"
  };

  if (field.type === "image") {
    const choosePhoto = async (event) => {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) { setError("Please choose an image smaller than 5 MB."); setStatus("error"); return; }
      setError("");
      setStatus("processing");
      try {
        setStatus("uploading");
        const result = await uploadInvitationImage({ user, invitationId, file });
        onChange(field.path, result.reference, field.target);
        onMediaReady(result.reference.path, result.url);
        setStatus("ready");
      } catch (uploadError) {
        setError(uploadError.message || "We couldn't upload this photo. Please try again.");
        setStatus("error");
      }
    };
    const removePhoto = () => { onChange(field.path, null, field.target); setStatus("empty"); setError(""); };
    return <div className="block text-sm font-semibold text-foreground" onFocus={() => onFocus(field.previewTarget)}>
      <span>{field.label}</span>
      <div className="mt-2 rounded-xl border border-dashed border-input bg-surface-subtle p-3">
        {imageSource ? <img src={imageSource} alt="" className="h-36 w-full rounded-lg object-cover" /> : <div className="grid h-36 place-items-center rounded-lg bg-white text-sm text-muted-foreground">No photo selected</div>}
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => inputRef.current?.click()} className="min-h-11 rounded-lg bg-primary px-4 text-sm font-bold text-white">{imageSource ? "Replace photo" : "Choose photo"}</button>
          {imageSource ? <button type="button" onClick={removePhoto} className="min-h-11 rounded-lg border border-border bg-white px-4 text-sm font-bold text-primary">Remove photo</button> : null}
        </div>
        <input ref={inputRef} id={id} name={field.path} type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" onChange={choosePhoto} className="sr-only" />
        <p className="mt-2 text-xs font-normal text-muted-foreground" role="status">{status === "processing" ? "Preparing photo..." : status === "uploading" ? "Uploading..." : status === "ready" ? "Photo ready" : "JPEG, PNG, WebP, HEIC or HEIF · max 5 MB"}</p>
        {error ? <p className="mt-1 text-xs font-normal text-rose-700" role="alert">{error}</p> : null}
      </div>
    </div>;
  }

  return (
    <label htmlFor={id} className="block text-sm font-semibold text-foreground">
      {field.label}
      {field.type === "textarea" ? <textarea {...common} rows={field.rows || 3} /> : field.type === "range" ? <div className="mt-2 flex items-center gap-3"><input {...common} type="range" min={field.min} max={field.max} step={field.step || 1} className="min-h-11 w-full accent-primary" /><output htmlFor={id} className="w-14 text-right text-xs font-semibold text-primary">{value}px</output></div> : <input {...common} type={field.type === "date" || field.type === "time" ? "text" : field.type} />}
    </label>
  );
}
