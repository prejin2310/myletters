"use client";

import SectionEditorContent from "./SectionEditorContent";

export default function MobileSectionSheet({ section, content, theme, onChange, onFocus, user, invitationId, onMediaReady, mediaUrls, onClose }) {
  if (!section) return null;
  return <div className="fixed inset-0 z-50 bg-primary-deep/30 lg:hidden" onClick={onClose}><aside className="absolute inset-x-0 bottom-0 max-h-[min(82svh,46rem)] overflow-y-auto rounded-t-3xl bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl" onClick={(event) => event.stopPropagation()}><div className="mb-5 flex items-center justify-between"><h2 className="font-display text-2xl font-semibold">{section.label}</h2><button type="button" onClick={onClose} className="min-h-10 min-w-10 rounded-full border border-border text-xl" aria-label="Close editor">×</button></div><SectionEditorContent section={section} content={content} theme={theme} onChange={onChange} onFocus={onFocus} user={user} invitationId={invitationId} onMediaReady={onMediaReady} mediaUrls={mediaUrls} /></aside></div>;
}
