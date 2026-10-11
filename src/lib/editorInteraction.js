// Shared guard for cinematic invitation navigation.  The editor mounts the
// invitation inside a page with real form controls, dialogs and scroll panes.
export function isEditorInteractiveTarget(target) {
  if (!globalThis.Element || !(target instanceof globalThis.Element)) return false;
  return Boolean(target.closest('input, textarea, select, [contenteditable="true"], [role="dialog"], [data-editor-panel], [data-preview-scroll], button, a, iframe, video, [data-interactive]'));
}

export function canNavigateInvitation(event) {
  return !event.defaultPrevented && !isEditorInteractiveTarget(event.target);
}
