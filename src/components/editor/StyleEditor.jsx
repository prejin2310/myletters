"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { getNestedValue } from "@/lib/updateNestedValue";

function StyleGroup({ title, fields, current, onChange }) {
  const [open, setOpen] = useState(false);
  return <section className="border-b border-[#EDE7E9] py-4 last:border-0"><button type="button" aria-expanded={open} onClick={() => setOpen((value) => !value)} className="flex min-h-10 w-full items-center justify-between text-left text-sm font-bold">{title}<ChevronDown size={17} className={open ? "rotate-180" : ""} /></button>{open ? <div className="mt-4 grid gap-4">{fields.map((field) => { const value = getNestedValue(current.theme, field.path) ?? field.defaultValue ?? field.min; const id = `style-${field.path.replaceAll(".", "-")}`; return <label key={field.path} htmlFor={id} className="grid gap-1 text-sm font-semibold">{field.label}<div className="flex items-center gap-3"><input id={id} type="range" min={field.min} max={field.max} step={field.step || 1} value={value} onChange={(event) => onChange(field.path, Number(event.target.value), "theme")} className="min-w-0 flex-1 accent-[#6C1C37]" /><output className="min-w-12 rounded-md bg-[#F8EEF0] px-2 py-1 text-center text-xs font-bold text-[#6C1C37]">{value}px</output></div></label>; })}</div> : null}</section>;
}

export default function StyleEditor({ config, current, onChange }) {
  const groups = config.map((section) => ({ title: section.label, fields: (section.fields || []).filter((field) => field.target === "theme" && field.type === "range") })).filter((section) => section.fields.length);
  const textColor = current.theme?.text || "#2d3b2b";
  return <div><p className="mb-5 text-sm leading-6 text-[#71696B]">Adjust type sizes by section. The template layout stays protected.</p><section className="border-b border-[#EDE7E9] py-4"><label htmlFor="global-text-color" className="grid gap-2 text-sm font-semibold">Invitation text color<span className="flex items-center gap-3"><input id="global-text-color" type="color" value={textColor} onChange={(event) => onChange("text", event.target.value, "theme")} className="h-11 w-14 cursor-pointer rounded-lg border border-[#EDE7E9] bg-white p-1" /><span className="text-xs font-normal text-[#71696B]">Applied to supported template text and the published invitation.</span></span></label></section>{groups.length ? groups.map((group) => <StyleGroup key={group.title} {...group} current={current} onChange={onChange} />) : <div className="rounded-xl bg-[#FAF9F9] p-4 text-sm leading-6 text-[#71696B]">This template’s style is intentionally fixed so its artwork stays balanced.</div>}</div>;
}
