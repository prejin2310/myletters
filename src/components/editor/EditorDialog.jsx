"use client";
import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
export default function EditorDialog({ title, onClose, children, fullScreen = false, closeLabel = 'Close editor', closeText = null }) {
  const ref = useRef(null);
  useEffect(() => { const dialog = ref.current; const previous = globalThis.document.activeElement; dialog.showModal(); return () => { dialog.close(); previous?.focus?.(); }; }, []);
  const layout = fullScreen ? 'fixed inset-0 m-0 h-[100dvh] max-h-none w-full max-w-none overflow-y-auto bg-[#fffdfb] p-0 text-stone-900 shadow-2xl backdrop:bg-black/30' : 'fixed inset-x-0 bottom-0 top-auto m-0 max-h-[80dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-3xl bg-white p-0 text-stone-900 shadow-2xl backdrop:bg-black/30 sm:inset-0 sm:m-auto sm:max-w-lg sm:rounded-2xl';
  return <dialog ref={ref} onCancel={onClose} onClick={e => { if (e.target === ref.current) onClose(); }} className={layout} data-editor-panel><header className={`sticky top-0 z-10 flex items-center justify-between bg-white/90 px-5 py-3 backdrop-blur ${fullScreen ? '' : 'border-b border-stone-100'}`}><h2 className="font-semibold">{title}</h2><button type="button" onClick={onClose} aria-label={closeLabel} className="grid h-11 min-w-11 place-items-center text-sm font-semibold">{closeText || <X size={18} />}</button></header>{children}</dialog>;
}
