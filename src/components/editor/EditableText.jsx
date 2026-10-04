"use client";

// Compatibility display wrapper for templates migrated from the inline-edit experiment.
// Editing is intentionally owned by SectionEditorContent.
export default function EditableText({ value = "", className, style, previewTarget }) {
  return <span data-preview-target={previewTarget} className={className} style={style}>{value == null ? "" : String(value)}</span>;
}
