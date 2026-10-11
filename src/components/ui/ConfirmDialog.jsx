"use client";

import { useEffect, useRef } from "react";

export default function ConfirmDialog({ open, title = "Are you sure?", message, confirmLabel = "Confirm", tone = "default", busy = false, onConfirm, onClose }) {
  const cancelRef = useRef(null);
  useEffect(() => { if (!open) return undefined; cancelRef.current?.focus(); const key = (event) => { if (event.key === "Escape" && !busy) onClose(); }; globalThis.document.addEventListener("keydown", key); return () => globalThis.document.removeEventListener("keydown", key); }, [busy, onClose, open]);
  if (!open) return null;
  return <div className="momentia-dialog-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && !busy && onClose()}><section className="momentia-dialog" role="alertdialog" aria-modal="true" aria-labelledby="momentia-confirm-title"><span className={`momentia-dialog-icon ${tone === "danger" ? "is-danger" : ""}`} aria-hidden="true">!</span><h2 id="momentia-confirm-title">{title}</h2><p>{message}</p><div><button ref={cancelRef} type="button" onClick={onClose} disabled={busy}>Cancel</button><button type="button" onClick={onConfirm} disabled={busy} className={tone === "danger" ? "is-danger" : ""}>{busy ? "Working..." : confirmLabel}</button></div></section></div>;
}
