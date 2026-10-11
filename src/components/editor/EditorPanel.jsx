"use client";

import { useEffect } from "react";
import { Info } from "lucide-react";
import { ContentEditor, ExtrasEditor } from "./EditorSections";
import StyleEditor from "./StyleEditor";
import MusicLibraryPicker from "./MusicLibraryPicker";

export default function EditorPanel({ activePanel, setActivePanel, config, current, onChange, user, invitationId, mediaUrls, onMediaReady, activeField, mobile = false }) {
  useEffect(() => {
    globalThis.__myLetterEditorChange = onChange;
    return () => { if (globalThis.__myLetterEditorChange === onChange) delete globalThis.__myLetterEditorChange; };
  }, [onChange]);
  return <div className={mobile ? "p-5" : "p-6"}>
    <div className="mb-5 flex gap-3 rounded-xl border border-[#EDE7E9] bg-[#FAF9F9] p-3 text-xs leading-5 text-[#71696B]"><Info size={16} className="mt-0.5 shrink-0 text-[#B45A69]" /><p>Tap any editable text or image in the invitation to change it directly. Some artwork and sizing are fixed to protect the template’s alignment; those elements will show a locked message.</p></div>
    <div className="mb-6 hidden gap-1 rounded-lg bg-[#F8EEF0] p-1 lg:flex">{["content", "style", "extras"].map((item) => <button key={item} type="button" onClick={() => setActivePanel(item)} className={`flex-1 rounded-md py-2 text-xs font-bold capitalize ${activePanel === item ? "bg-white text-[#6C1C37] shadow-sm" : "text-[#71696B]"}`}>{item}</button>)}</div>
    {activePanel === "content" ? <ContentEditor config={config} current={current} onChange={onChange} user={user} invitationId={invitationId} mediaUrls={mediaUrls} onMediaReady={onMediaReady} activeField={activeField} /> : null}
    {activePanel === "style" ? <StyleEditor config={config} current={current} onChange={onChange} /> : null}
    {activePanel === "extras" ? <>{JSON.stringify(config).toLowerCase().includes("music") ? <MusicLibraryPicker current={current} onChange={onChange} user={user} invitationId={invitationId} onMediaReady={onMediaReady} /> : null}<div className="[&>div>section:nth-of-type(2)]:hidden"><ExtrasEditor current={current} onChange={onChange} user={user} invitationId={invitationId} /></div></> : null}
  </div>;
}
