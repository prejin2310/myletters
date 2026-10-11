"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { templateFontMap } from '@/config/templateFonts';
import { SYMBOLS } from '@/lib/editorContract.mjs';
import styles from './InvitationStage.module.css';

const SceneContext = createContext(null);
export function useInvitationScenes(scenes, index, select) {
  const report = useContext(SceneContext);
  useEffect(() => { report?.({ scenes, index, select }); }, [report, scenes, index, select]);
  useEffect(() => { if (index >= scenes.length) select(Math.max(0, scenes.length - 1)); }, [scenes.length, index, select]);
}
function sceneName(scene) {
  const raw = typeof scene === 'string' ? scene : scene?.label || scene?.id || 'Scene';
  return raw.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[-_]/g, ' ').replace(/^./, value => value.toUpperCase());
}
export function repeatableSceneIds(invitation, objects = false) {
  const v = invitation.editorV4 || {};
  const ids = [...(v.photoMode === 'separate' ? ['portraits-v4'] : []), ...(v.events || []).map(event => `event-${event.id}`), ...(v.contacts?.length ? ['contacts-v4'] : []), ...(v.optionalText ? ['note-v4'] : [])];
  return objects ? ids.map(id => ({ id, label: id.startsWith('event-') ? 'Event' : id === 'contacts-v4' ? 'Contacts' : 'Note' })) : ids;
}
export function RepeatableScenes({ invitation, scene }) {
  const v = invitation.editorV4 || {};
  return <>{v.photoMode === 'separate' ? scene('portraits-v4', <div data-interactive className={styles.card} data-preview-target="portraits-v4"><h2>Our story</h2><div className={styles.portraits}>{['groom', 'bride'].map(person => <figure key={person}><img src={v[person + 'Photo']?.src || undefined} alt={person + ' portrait'} style={{ borderRadius: v.photoStyle === 'circle' ? '50%' : v.photoStyle === 'rounded' ? '24px' : v.photoStyle === 'portrait' ? '45% 45% 0 0' : '0' }} /><figcaption>{invitation.couple?.[person + 'Name'] || person}</figcaption></figure>)}</div></div>) : null}{(v.events || []).map(event => <div key={event.id}>{scene(`event-${event.id}`, <div className={styles.card} data-preview-target={`event-${event.id}`}><small>You are invited</small><h2>{event.name || 'Celebration'}</h2><p>{event.date} {event.time}</p><h3>{event.venue}</h3><p>{event.notes}</p>{event.map && <a href={event.map} target="_blank" rel="noreferrer">{v.mapMode === 'card' ? `📍 ${event.venue || 'View location'} · Open map` : 'Open in Maps'}</a>}</div>)}</div>)}{v.contacts?.length ? scene('contacts-v4', <div className={styles.card} data-preview-target="contacts-v4"><small>We would love to hear from you</small><h2>Get in touch</h2>{v.contacts.map(contact => <div key={contact.id}><h3>{contact.name}</h3><p>{contact.relationship}</p>{contact.phone && <a href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`}>Call {contact.name}</a>}{contact.whatsapp && <a href={`https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer">WhatsApp</a>}</div>)}</div>) : null}{v.optionalText ? scene('note-v4', <div className={styles.card} data-preview-target="note-v4"><p>{v.optionalText}</p></div>) : null}</>;
}
function Music({ music, editor }) {
  const ref = useRef(null); const [playing, setPlaying] = useState(false); const [blocked, setBlocked] = useState(false);
  const play = useCallback(() => { ref.current?.play().then(() => { setPlaying(true); setBlocked(false); }).catch(() => { setPlaying(false); setBlocked(true); }); }, []);
  useEffect(() => { setPlaying(false); setBlocked(false); if (!editor && music.playback === 'autoplay') play(); }, [editor, music.url, music.playback, play]);
  return <div className={styles.music}><audio ref={ref} src={music.url} loop preload="none" onPause={() => setPlaying(false)} onPlay={() => setPlaying(true)} /><button type="button" onClick={() => playing ? ref.current?.pause() : play()}>{playing ? <Pause size={14} /> : <Play size={14} />}{playing ? 'Pause music' : blocked ? 'Tap to Play' : 'Play music'}</button></div>;
}
export default function InvitationStage({ children, invitation, mode, config }) {
  const ref = useRef(null); const [navigation, setNavigation] = useState(null);
  const v = invitation.editorV4 || {}, theme = invitation.theme || {};
  const report = useCallback(next => setNavigation(current => current?.index === next.index && current?.scenes === next.scenes && current?.select === next.select ? current : next), []);
  useEffect(() => {
    const root = ref.current; if (!root) return;
    const restorations = []; const styled = new Set();
    const mutate = (node, property, value) => { const old = node.style[property]; node.style[property] = value; restorations.push(() => { node.style[property] = old; }); };
    if (theme.accent) { const main = root.querySelector('main'); if (main) for (const key of ['--crimson', '--gold', '--accent', '--pink']) { const old = main.style.getPropertyValue(key); main.style.setProperty(key, theme.accent); restorations.push(() => main.style.setProperty(key, old)); } }
    const fields = config.flatMap(section => section.fields || []);
    for (const field of fields) {
      if (!field.previewTarget) continue;
      for (const node of root.querySelectorAll('[data-preview-target]')) {
        if (node.dataset.previewTarget !== field.previewTarget || styled.has(node)) continue; styled.add(node);
        if (node.matches('section') && field.type !== 'image') continue;
        if ((v.hidden || []).includes(field.previewTarget) && !fields.some(f => f.required && f.previewTarget === field.previewTarget)) mutate(node, 'visibility', 'hidden');
        if (['text', 'textarea', 'date', 'time'].includes(field.type)) {
          if (theme.text) mutate(node, 'color', theme.text);
          if (theme.fontId && templateFontMap[theme.fontId]) mutate(node, 'fontFamily', `var(${templateFontMap[theme.fontId].cssVariable}, "${templateFontMap[theme.fontId].label}", Georgia, serif)`);
          if (theme.alignment) mutate(node, 'textAlign', theme.alignment);
          if (theme.fontSize) mutate(node, 'fontSize', `${parseFloat(globalThis.getComputedStyle(node).fontSize) * theme.fontSize / 100}px`);
        }
        if (field.type === 'image' && !field.path.startsWith('opening.') && v.photoStyle && v.photoStyle !== 'template') {
          const image = node.matches('img') ? node : node.querySelector('img');
          if (image) { mutate(image, 'borderRadius', v.photoStyle === 'circle' ? '50%' : v.photoStyle === 'rounded' ? '24px' : v.photoStyle === 'portrait' ? '45% 45% 0 0' : '0'); mutate(image, 'objectFit', 'cover'); if (v.photoStyle !== 'portrait') mutate(image, 'aspectRatio', '1'); }
        }
      }
    }
    for (const node of root.querySelectorAll('section[aria-hidden]')) { const before = node.inert; node.inert = node.getAttribute('aria-hidden') === 'true'; restorations.push(() => { node.inert = before; }); }
    return () => restorations.reverse().forEach(restore => restore());
  }, [config, invitation, navigation?.index, theme, v]);
  const symbol = SYMBOLS.find(item => item.id === v.symbol);
  const currentScene = navigation?.scenes?.[navigation.index];
  return <SceneContext.Provider value={report}><div className={`${styles.stage} ${mode !== 'guest' ? styles.contained : ''}`} ref={ref} data-editor-stage={mode === 'editor' ? 'true' : undefined} style={theme.accent ? { '--crimson': theme.accent, '--gold': theme.accent, '--accent': theme.accent } : undefined}><div className={styles.canvas}>{children}{symbol && symbol.id !== 'none' && navigation?.index === 0 ? <div className={styles.symbol} style={{ color: v.symbolColor || theme.accent }} data-preview-target="symbol-v4">{symbol.src ? <span role="img" aria-label={symbol.label} style={{ display: "block", width: "100%", height: "100%", backgroundColor: "currentColor", maskImage: `url("${symbol.src}")`, maskSize: "contain", maskRepeat: "no-repeat", maskPosition: "center" }} /> : symbol.text}</div> : null}{invitation.music?.enabled && invitation.music.url ? <Music music={invitation.music} editor={mode === 'editor'} /> : null}</div>{mode !== 'guest' && navigation ? <nav className={styles.navigation} aria-label="Scene navigation"><button type="button" aria-label="Previous scene" disabled={navigation.index <= 0} onClick={() => navigation.select(navigation.index - 1)}><ChevronLeft size={21} /></button><span aria-live="polite"><b>{sceneName(currentScene)}</b><small>Scene {navigation.index + 1} / {navigation.scenes.length}</small></span><button type="button" aria-label="Next scene" disabled={navigation.index >= navigation.scenes.length - 1} onClick={() => navigation.select(navigation.index + 1)}><ChevronRight size={21} /></button></nav> : null}</div></SceneContext.Provider>;
}
