"use client";

import SectionEditorContent from "./SectionEditorContent";

export default function EditorInspector({ section, content, theme, onChange, onFocus, user, invitationId, onMediaReady, mediaUrls, onClose }) {
  if (!section) return null;
  return <aside className="flex max-h-[calc(100svh-4rem)] w-[25rem] flex-col overflow-y-auto border-l border-border bg-white p-6 shadow-[-12px_0_40px_rgba(70,17,38,.08)]" aria-label={`${section.label} editor`}><div className="mb-5 flex items-center justify-between"><h2 className="font-display text-2xl font-semibold">{section.label}</h2><button type="button" onClick={onClose} className="min-h-10 min-w-10 rounded-full border border-border text-xl" aria-label="Close editor">×</button></div><SectionEditorContent section={section} content={content} theme={theme} onChange={onChange} onFocus={onFocus} user={user} invitationId={invitationId} onMediaReady={onMediaReady} mediaUrls={mediaUrls} /></aside>;
}
