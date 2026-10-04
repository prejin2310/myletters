"use client";

import EditorField from "./EditorField";

export default function SectionEditorContent({ section, content, theme, onChange, onFocus, user, invitationId, onMediaReady, mediaUrls }) {
  if (!section) return null;
  return <div className="grid gap-5">{section.fields.map((field) => <EditorField key={field.path} field={{ ...field, previewTarget: field.previewTarget || section.previewTarget }} content={content} theme={theme} onChange={onChange} onFocus={onFocus} user={user} invitationId={invitationId} onMediaReady={onMediaReady} mediaUrls={mediaUrls} />)}</div>;
}
