"use client";

export { default, EditorSheetHeader as SheetHeader, EditorSheetFooter as SheetFooter, EditorSection as SheetSection, EditorTabs as SheetTabs, EditorOptionTile as OptionCard, EditorMediaRow as MediaPicker } from "./EditorSheet";
export function OptionGrid({ children, className = "" }) { return <div className={`grid grid-cols-2 gap-2 ${className}`}>{children}</div>; }
export function FontPicker({ label, children }) { return <label className="grid gap-2 text-xs font-semibold text-stone-700">{label}{children}</label>; }
export function PhotoCard({ children }) { return <div className="border-b border-stone-200 py-3">{children}</div>; }
export function EventCard({ children }) { return <article className="border-b border-stone-200 py-3">{children}</article>; }
