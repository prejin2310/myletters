"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getInvitationTemplate } from "@/invitation-templates/registry";
import { cloneNestedValue, updateNestedValue } from "@/lib/updateNestedValue";
import PreviewPane from "./PreviewPane";
import EditorInspector from "./EditorInspector";
import MobileSectionSheet from "./MobileSectionSheet";
import { saveInvitationDraft } from "@/lib/services/invitationService";
import { useAuth } from "@/components/auth/AuthProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { getInvitationMediaUrl } from "@/lib/services/mediaService";

export default function InvitationEditor({ draft, templateName }) {
  const { user } = useAuth();
  const toast = useToast();
  const template = getInvitationTemplate(draft.templateId);
  const config = template?.editorConfig || [];
  const [content, setContent] = useState(() => cloneNestedValue(draft.content || {}));
  const [theme, setTheme] = useState(() => ({ ...(draft.content?.theme || {}), ...(draft.theme || {}) }));
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [preview, setPreview] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTarget, setActiveTarget] = useState(null);
  const [navigation, setNavigation] = useState(0);
  const [mediaUrls, setMediaUrls] = useState({});
  const [selectedSectionId, setSelectedSectionId] = useState(null);
  const onMediaReady = useCallback((path, url) => setMediaUrls((current) => ({ ...current, [path]: url })), []);

  useEffect(() => {
    const paths = [];
    const collect = (value) => {
      if (!value || typeof value !== "object") return;
      if (value.path && value.mimeType === "image/webp") paths.push(value.path);
      Object.values(value).forEach(collect);
    };
    collect(content);
    paths.forEach(async (path) => {
      try { onMediaReady(path, await getInvitationMediaUrl({ user, invitationId: draft.id, path })); }
      catch (error) { console.error("Invitation media preview load failed:", error); }
    });
  }, [draft.id, user]);

  useEffect(() => {
    const leave = (event) => { if (isDirty) { event.preventDefault(); event.returnValue = ""; } };
    globalThis.window?.addEventListener("beforeunload", leave);
    return () => globalThis.window?.removeEventListener("beforeunload", leave);
  }, [isDirty]);

  const saveDraft = async () => {
    if (!user || isSaving || !isDirty) return false;
    setIsSaving(true);
    try {
      await saveInvitationDraft({ user, invitationId: draft.id, content, theme });
      setIsDirty(false);
      toast.success("Your changes are saved.", "Draft saved");
      return true;
    } catch (error) {
      console.error("Invitation draft save failed:", error);
      toast.error("We couldn't save your changes. Please try again.", "Draft not saved");
      return false;
    } finally { setIsSaving(false); }
  };

  const updateField = (path, value, target = "content") => {
    if (target === "theme") setTheme((current) => updateNestedValue(current, path, Number(value)));
    else setContent((current) => updateNestedValue(current, path, value));
    setIsDirty(true);
  };
  const focusTarget = (target) => {
    if (!target || preview) return;
    const section = config.find((item) => item.previewTarget === target || item.fields.some((field) => field.previewTarget === target));
    if (section) setSelectedSectionId(section.id);
    setActiveTarget(section?.previewTarget || target);
    setNavigation((current) => current + 1);
  };
  const selectedSection = config.find((section) => section.id === selectedSectionId);
  const previewInvitation = useMemo(() => {
    const addUrls = (value) => {
      if (Array.isArray(value)) return value.map(addUrls);
      if (!value || typeof value !== "object") return value;
      const next = Object.fromEntries(Object.entries(value).map(([key, item]) => [key, addUrls(item)]));
      if (next.path && mediaUrls[next.path]) next.src = mediaUrls[next.path];
      return next;
    };
    return { ...draft, ...addUrls(content), theme };
  }, [content, draft, mediaUrls, theme]);
  const requestBack = (event) => { if (isDirty) { event.preventDefault(); toast.error("Save your changes before leaving the editor.", "Unsaved changes"); } };

  return <main className="editor-shell min-h-svh bg-[#f4efed]">
    <header className="editor-toolbar sticky top-0 z-40 flex min-h-14 items-center justify-between gap-2 border-b border-[#e6dcda] bg-[#fffdfc]/95 px-3 backdrop-blur sm:px-6">
      <Link href="/invitations" onClick={requestBack} className="inline-flex min-h-10 items-center rounded-lg px-2 text-sm font-semibold text-primary">← <span className="ml-1 hidden sm:inline">Back</span></Link>
      <div className="min-w-0 text-center"><p className="truncate text-sm font-semibold text-foreground">{templateName}</p><p className={`text-[11px] ${isDirty ? "text-rose" : "text-muted-foreground"}`} role="status">{isSaving ? "Saving..." : isDirty ? "Unsaved changes" : "Saved"}</p></div>
      <div className="flex items-center gap-1.5">
        <button type="button" onClick={() => setPreview((value) => !value)} className={`min-h-10 rounded-lg px-2.5 text-xs font-bold ${preview ? "bg-primary text-white" : "text-primary hover:bg-blush-soft"}`} aria-pressed={preview}>⌁ <span className="hidden sm:inline">{preview ? "Edit" : "Preview"}</span></button>
        <button type="button" onClick={() => setMenuOpen((value) => !value)} className="min-h-10 rounded-lg px-2.5 text-xs font-bold text-primary hover:bg-blush-soft">More</button>
        <button type="button" onClick={saveDraft} disabled={!isDirty || isSaving} className="min-h-10 rounded-lg bg-primary px-3 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-45">{isSaving ? "Saving..." : "Save"}</button>
      </div>
      {menuOpen ? <div className="absolute right-3 top-14 z-50 w-56 rounded-xl border border-border bg-white p-2 shadow-xl"><p className="px-3 py-2 text-[10px] font-bold uppercase tracking-[.16em] text-muted-foreground">Sections</p>{config.find((section) => section.id === "sections")?.fields.map((field) => <label key={field.path} className="flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm hover:bg-surface-subtle"><span>{field.description || field.label}</span><input type="checkbox" checked={Boolean(field.path.split(".").reduce((value, key) => value?.[key], content))} onChange={(event) => updateField(field.path, event.target.checked)} className="h-4 w-4 accent-primary" /></label>)}</div> : null}
    </header>
    <div className="editor-workspace lg:flex" data-preview-scroll><div className="mx-auto w-full max-w-[430px] lg:mx-auto"><p className="px-5 pb-3 pt-5 text-center text-xs text-muted-foreground">{preview ? "Guest preview" : "Tap a section to edit"}</p><PreviewPane templateId={draft.templateId} invitation={previewInvitation} mode={preview ? "guest" : "editor"} viewport="mobile" activeTarget={activeTarget} navigation={navigation} onSelectRegion={focusTarget} onChange={updateField} onFocus={focusTarget} user={user} invitationId={draft.id} /></div>{!preview && selectedSection ? <div className="hidden lg:block"><EditorInspector section={selectedSection} content={content} theme={theme} onChange={updateField} onFocus={focusTarget} user={user} invitationId={draft.id} onMediaReady={onMediaReady} mediaUrls={mediaUrls} onClose={() => setSelectedSectionId(null)} /></div> : null}</div>
    {!preview ? <MobileSectionSheet section={selectedSection} content={content} theme={theme} onChange={updateField} onFocus={focusTarget} user={user} invitationId={draft.id} onMediaReady={onMediaReady} mediaUrls={mediaUrls} onClose={() => setSelectedSectionId(null)} /> : null}
  </main>;
}
