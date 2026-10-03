"use client";

import EditorField from "./EditorField";

export default function EditorSection({ section, content, theme, onChange, onFocus, open, onToggle, user, invitationId, onMediaReady, mediaUrls }) {
  const contentId = `editor-section-content-${section.id}`;

  return (
    <section className="border-b border-border py-5 first:pt-2">
      <button type="button" onClick={onToggle} aria-expanded={open} aria-controls={contentId} className="flex min-h-11 w-full items-center justify-between text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
        <span className="font-display text-xl font-semibold text-foreground">{section.label}</span>
        <span aria-hidden="true" className="text-xl text-primary">{open ? "−" : "+"}</span>
      </button>
      {open ? <div id={contentId} className="grid gap-5 pb-2 pt-4">{section.fields.map((field) => <EditorField key={field.path} field={{ ...field, previewTarget: field.previewTarget || section.previewTarget }} content={content} theme={theme} onChange={onChange} onFocus={onFocus} user={user} invitationId={invitationId} onMediaReady={onMediaReady} mediaUrls={mediaUrls} />)}</div> : null}
    </section>
  );
}
