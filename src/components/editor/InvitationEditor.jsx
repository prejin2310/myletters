"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getInvitationTemplate } from "@/invitation-templates/registry";
import { cloneNestedValue, updateNestedValue } from "@/lib/updateNestedValue";
import EditorSection from "./EditorSection";
import PreviewPane from "./PreviewPane";
import { saveInvitationDraft } from "@/lib/services/invitationService";
import { useAuth } from "@/components/auth/AuthProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { getInvitationMediaUrl } from "@/lib/services/mediaService";

const MOBILE_NOTICE_KEY = "invitation-editor-mobile-recommendation";

export default function InvitationEditor({ draft, templateName }) {
  const router = useRouter();
  const { user } = useAuth();
  const toast = useToast();
  const editorConfig = getInvitationTemplate(draft.templateId)?.editorConfig || [];
  const [content, setContent] = useState(() => cloneNestedValue(draft.content || {}));
  const [theme, setTheme] = useState(() => {
    const source = { ...(draft.content?.theme || {}), ...(draft.theme || {}) };
    const legacySize = source.typography?.coupleNamesSize;
    return { ...source, typography: { ...(source.typography || {}), coupleNames: { ...(source.typography?.coupleNames || {}), ...(legacySize ? { size: legacySize } : {}) } } };
  });
  const [isDirty, setIsDirty] = useState(false);
  const [view, setView] = useState("edit");
  const [previewViewport, setPreviewViewport] = useState("mobile");
  const [openSections, setOpenSections] = useState(() => new Set(editorConfig[0]?.id ? [editorConfig[0].id] : []));
  const [selectedSectionId, setSelectedSectionId] = useState(editorConfig[0]?.id);
  const [activeTarget, setActiveTarget] = useState(null);
  const [navigation, setNavigation] = useState(0);
  const [showMobileNotice, setShowMobileNotice] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [mediaUrls, setMediaUrls] = useState({});
  const [publishDialog, setPublishDialog] = useState(null);
  const onMediaReady = (path, url) => setMediaUrls((current) => ({ ...current, [path]: url }));

  useEffect(() => {
    const paths = [];
    const collect = (value) => { if (!value || typeof value !== "object") return; if (value.path && value.mimeType === "image/webp") paths.push(value.path); Object.values(value).forEach(collect); };
    collect(content);
    paths.forEach(async (path) => { try { onMediaReady(path, await getInvitationMediaUrl({ user, invitationId: draft.id, path })); } catch (error) { console.error("Invitation media preview load failed:", error); } });
  }, [content, draft.id, user]);

  const saveDraft = async () => {
    if (!user || isSaving) return false;
    setIsSaving(true);
    try { await saveInvitationDraft({ user, invitationId: draft.id, content, theme }); setIsDirty(false); toast.success("Your changes are saved.", "Draft saved"); return true; }
    catch (error) { console.error("Invitation draft save failed:", error); toast.error("We couldn't save your changes. Please try again.", "Draft not saved"); return false; }
    finally { setIsSaving(false); }
  };
  const requestPublish = () => setPublishDialog(isDirty ? "save" : "confirm");
  const saveAndPublish = async () => { if (await saveDraft()) setPublishDialog("confirm"); };
  const continueToPublish = () => router.push(`/publish/${draft.id}`);

  useEffect(() => {
    if (globalThis.matchMedia("(max-width: 1023px)").matches && !globalThis.sessionStorage.getItem(MOBILE_NOTICE_KEY)) { globalThis.sessionStorage.setItem(MOBILE_NOTICE_KEY, "seen"); setShowMobileNotice(true); }
  }, []);
  const reveal = (target) => { if (!target) return; setActiveTarget(target); setNavigation((current) => current + 1); };
  const updateField = (path, value, target) => { if (target === "theme") setTheme((current) => updateNestedValue(current, path, Number(value))); else setContent((current) => updateNestedValue(current, path, value)); setIsDirty(true); };
  const selectSection = (section) => { setSelectedSectionId(section.id); setOpenSections((current) => { const next = new Set(current); if (next.has(section.id)) next.delete(section.id); else { next.add(section.id); reveal(section.previewTarget); } return next; }); };
  const showEditingPreview = () => { setView("preview"); reveal(activeTarget || editorConfig.find((section) => section.id === selectedSectionId)?.previewTarget); };
  const previewInvitation = useMemo(() => {
    const addUrls = (value) => { if (Array.isArray(value)) return value.map(addUrls); if (!value || typeof value !== "object") return value; const next = Object.fromEntries(Object.entries(value).map(([key, item]) => [key, addUrls(item)])); if (next.path && mediaUrls[next.path]) next.src = mediaUrls[next.path]; return next; };
    return { ...draft, ...addUrls(content), theme };
  }, [content, draft, mediaUrls, theme]);
  const activeLabel = editorConfig.find((section) => section.id === selectedSectionId)?.label;

  return <main className="min-h-[calc(100svh-72px)] bg-surface-subtle">
    <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-3 border-b border-border bg-white/95 px-4 backdrop-blur sm:px-7 lg:px-10">{view === "edit" ? <Link href="/invitations" className="flex min-h-11 items-center gap-2 rounded-lg px-1 text-sm font-bold text-primary">← Back</Link> : <button type="button" onClick={() => setView("edit")} className="flex min-h-11 items-center gap-2 rounded-lg px-1 text-sm font-bold text-primary">← Back to editor</button>}<p className="truncate text-sm font-semibold text-foreground sm:text-base">{templateName}</p><div className="flex items-center gap-2"><span className="hidden whitespace-nowrap text-xs text-muted-foreground sm:inline" role="status">{isDirty ? "Unsaved changes" : "Draft saved"}</span><button type="button" onClick={saveDraft} disabled={!isDirty || isSaving} className="min-h-10 rounded-lg border border-border bg-white px-3 text-xs font-bold text-primary disabled:cursor-not-allowed disabled:opacity-50">{isSaving ? "Saving..." : "Save Draft"}</button><button type="button" onClick={requestPublish} className="min-h-10 rounded-lg bg-primary px-3 text-xs font-bold text-white">Publish</button></div></header>
    {showMobileNotice && view === "edit" ? <div className="border-b border-border bg-white px-5 py-4 text-sm leading-6 text-foreground lg:hidden"><div className="mx-auto max-w-xl"><p className="font-semibold">Editing works best on a desktop or laptop.</p><p className="text-muted-foreground">You can still edit on mobile, but the smaller screen provides a limited live preview area.</p><button type="button" className="mt-2 min-h-11 font-bold text-primary" onClick={() => setShowMobileNotice(false)}>Continue on mobile</button></div></div> : null}
    <div className="w-full min-w-0 lg:grid lg:min-h-[calc(100svh-64px)] lg:grid-cols-2">
      <div className={`${view === "edit" ? "block" : "hidden"} min-w-0 bg-white px-5 pb-12 pt-7 sm:px-8 lg:h-[calc(100svh-64px)] lg:overflow-y-auto lg:px-10`}><div className="mx-auto max-w-xl"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-rose">Edit invitation</p><h1 className="mt-2 font-display text-4xl font-semibold leading-none text-foreground">Make it yours</h1></div><div className="mt-7 flex rounded-xl border border-border bg-surface-subtle p-1 lg:hidden" role="tablist" aria-label="Invitation editor view"><button type="button" role="tab" aria-selected={view === "edit"} onClick={() => setView("edit")} className={`min-h-11 flex-1 rounded-lg text-sm font-bold ${view === "edit" ? "bg-white text-primary shadow-sm" : "text-muted-foreground"}`}>Edit</button><button type="button" role="tab" aria-selected={view === "preview"} onClick={showEditingPreview} className={`min-h-11 flex-1 rounded-lg text-sm font-bold ${view === "preview" ? "bg-white text-primary shadow-sm" : "text-muted-foreground"}`}>Preview</button></div><p className="mt-5 text-sm leading-6 text-muted-foreground">Shape the words and details that will make this invitation feel like yours.</p><div className="mt-4">{editorConfig.map((section) => <EditorSection key={section.id} section={section} content={content} theme={theme} onChange={updateField} onFocus={reveal} open={openSections.has(section.id)} onToggle={() => selectSection(section)} user={user} invitationId={draft.id} onMediaReady={onMediaReady} mediaUrls={mediaUrls} />)}</div></div></div>
      <div data-preview-scroll className={`${view === "edit" ? "hidden lg:block" : "block"} min-w-0 bg-surface-subtle lg:h-[calc(100svh-64px)] lg:overflow-y-auto`}><div className="flex items-center justify-between gap-3 border-b border-border bg-white px-4 py-3 sm:px-6 lg:px-8"><div><p className="text-sm font-bold text-foreground">Preview</p><p className="hidden text-xs text-muted-foreground sm:block">{activeLabel ? `Editing: ${activeLabel}` : "Changes appear instantly"}</p></div><div className="flex rounded-lg border border-border bg-surface-subtle p-1" role="group" aria-label="Preview viewport"><button type="button" aria-pressed={previewViewport === "mobile"} onClick={() => setPreviewViewport("mobile")} className={`min-h-9 rounded-md px-3 text-xs font-bold ${previewViewport === "mobile" ? "bg-white text-primary shadow-sm" : "text-muted-foreground"}`}>Mobile</button><button type="button" aria-pressed={previewViewport === "desktop"} onClick={() => setPreviewViewport("desktop")} className={`min-h-9 rounded-md px-3 text-xs font-bold ${previewViewport === "desktop" ? "bg-white text-primary shadow-sm" : "text-muted-foreground"}`}>Desktop</button></div></div><PreviewPane templateId={draft.templateId} invitation={previewInvitation} mode="editing" viewport={previewViewport} activeTarget={activeTarget} navigation={navigation} /></div>
    </div>
    {publishDialog === "save" ? <div className="fixed inset-0 z-50 grid place-items-center bg-primary-deep/35 px-5"><div role="dialog" aria-modal="true" aria-labelledby="publish-save-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"><h2 id="publish-save-title" className="font-display text-2xl font-semibold text-foreground">Save before continuing?</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">You have unsaved changes. Save your latest changes before reviewing publishing details.</p><div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><button type="button" onClick={() => setPublishDialog(null)} className="min-h-11 rounded-lg border border-border px-4 text-sm font-bold text-primary">Keep editing</button><button type="button" onClick={saveAndPublish} disabled={isSaving} className="min-h-11 rounded-lg bg-primary px-4 text-sm font-bold text-white disabled:opacity-50">{isSaving ? "Saving..." : "Save & continue"}</button></div></div></div> : null}
    {publishDialog === "confirm" ? <div className="fixed inset-0 z-50 grid place-items-center bg-primary-deep/35 px-5"><div role="dialog" aria-modal="true" aria-labelledby="publish-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"><h2 id="publish-title" className="font-display text-2xl font-semibold text-foreground">Happy with your invitation?</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">You’ll review publishing details before payment.</p><div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><button type="button" onClick={() => setPublishDialog(null)} className="min-h-11 rounded-lg border border-border px-4 text-sm font-bold text-primary">Keep editing</button><button type="button" onClick={continueToPublish} className="min-h-11 rounded-lg bg-primary px-4 text-sm font-bold text-white">Continue</button></div></div></div> : null}
  </main>;
}
