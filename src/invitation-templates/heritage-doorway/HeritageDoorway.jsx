"use client";
import { useInvitationScenes, repeatableSceneIds, RepeatableScenes } from "@/components/editor/InvitationStage";

import { useEffect, useMemo, useRef, useState } from "react";
import { siteConfig } from "@/config/site";
import styles from "./HeritageDoorway.module.css";
import { canNavigateInvitation, isEditorInteractiveTarget } from "@/lib/editorInteraction";

const asset = (value) => typeof value === "string" ? value : value?.src;
const prettyDate = (value) => { if (!value) return ""; const date = new Date(`${value}T00:00:00`); return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "long", year: "numeric" }).format(date); };
const timeLabel = (value) => { if (!value) return ""; const [hour, minute] = value.split(":").map(Number); return Number.isNaN(hour) ? value : `${hour % 12 || 12}:${String(minute || 0).padStart(2, "0")} ${hour >= 12 ? "PM" : "AM"}`; };
const safeUrl = (value) => value || "#";
const mapEmbedUrl = (venue = {}) => `https://www.google.com/maps?q=${encodeURIComponent([venue.name, venue.address].filter(Boolean).join(", "))}&output=embed`;

const symbols = {
  ganapathy: "/templates/heritage-doorway/ganapathy.svg",
  cross: "/templates/heritage-doorway/cross.svg",
  crescent: "/templates/heritage-doorway/crescent.svg"
};

function SymbolMark({ value, className = "" }) {
  const type = value?.type || "none";
  const source = type === "custom" ? asset(value.customMedia) : symbols[type];
  return source ? <img data-preview-target="opening-symbol" className={`${styles.symbol} ${className}`} src={source} alt="Ceremonial symbol" /> : null;
}

function ImageLayer({ value, className, alt = "" }) {
  const source = asset(value);
  return source ? <img src={source} className={className} alt={value?.alt || alt} loading="lazy" /> : <div className={`${className} ${styles.imagePlaceholder}`} aria-hidden="true" />;
}

function Countdown({ date, time }) {
  const [parts, setParts] = useState(["00", "00", "00", "00"]);
  useEffect(() => { const tick = () => { const then = new Date(`${date || "2030-01-01"}T${time || "00:00"}:00`).getTime(); const total = Math.max(0, Math.floor((then - Date.now()) / 1000)); setParts([Math.floor(total / 86400), Math.floor(total / 3600) % 24, Math.floor(total / 60) % 60, total % 60].map((item) => String(item).padStart(2, "0"))); }; tick(); const timer = globalThis.setInterval(tick, 1000); return () => globalThis.clearInterval(timer); }, [date, time]);
  return <div className={styles.countdown} aria-label="Countdown to the wedding">{parts.map((part, index) => <span key={part + index}><b>{part}</b><small>{["days", "hrs", "min", "sec"][index]}</small></span>)}</div>;
}

export default function HeritageDoorway({ invitation = {}, mode = "guest", onSelectRegion }) {
  const rootRef = useRef(null); const touchStart = useRef(null); const locked = useRef(false); const activeSceneRef = useRef(0); const audioRef = useRef(null);
  const [activeScene, setActiveScene] = useState(0); const [musicPlaying, setMusicPlaying] = useState(false);
  const { opening = {}, couple = {}, invitation: note = {}, event = {}, venue = {}, couplePhoto, gallery = [], video = {}, closing = {}, music = {} } = invitation;
  const editMode = mode === "editor"; const date = prettyDate(event.date); const time = timeLabel(event.time);
  const scenes = useMemo(() => [
    { id: "arrival", label: "Opening" }, { id: "wedding", label: "Wedding" }, { id: "families", label: "Families" }, { id: "couplePhoto", label: "Couple Photo" }, { id: "venue", label: "Venue" }, { id: "countdown", label: "Countdown" }, { id: "gallery", label: "Gallery" }, ...(video.enabled && video.url ? [{ id: "video", label: "Video" }] : []), ...repeatableSceneIds(invitation, true), { id: "closing", label: "Closing" }
  ], [invitation.editorV4, video.enabled, video.url]);
  useInvitationScenes(scenes, activeScene, setActiveScene);
  useEffect(() => { activeSceneRef.current = activeScene; }, [activeScene]);
  const current = scenes[activeScene]?.id || "arrival";
  const startMusic = () => { if (!music.enabled || !music.url || !audioRef.current) return; audioRef.current.play().then(() => setMusicPlaying(true)).catch(() => setMusicPlaying(false)); };
  const navigate = (direction) => { if (locked.current) return; const currentScene = activeSceneRef.current; const next = Math.max(0, Math.min(scenes.length - 1, currentScene + direction)); if (next === currentScene) return; locked.current = true; activeSceneRef.current = next; setActiveScene(next); startMusic(); globalThis.setTimeout(() => { locked.current = false; }, 700); };

  useEffect(() => { const root = rootRef.current; if (!root) return undefined; const onWheel = (event) => { if (!canNavigateInvitation(event)) return; event.preventDefault(); if (Math.abs(event.deltaY) > 8) navigate(event.deltaY > 0 ? 1 : -1); }; const onKey = (event) => { if (!canNavigateInvitation(event)) return; if (["ArrowDown", "ArrowRight"].includes(event.key)) { event.preventDefault(); navigate(1); } if (["ArrowUp", "ArrowLeft"].includes(event.key)) { event.preventDefault(); navigate(-1); } }; const onStart = (event) => { if (event.touches.length === 1 && !isEditorInteractiveTarget(event.target)) touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }; }; const onEnd = (event) => { if (!touchStart.current) return; const touch = event.changedTouches[0]; const dx = touch.clientX - touchStart.current.x; const dy = touch.clientY - touchStart.current.y; touchStart.current = null; if (Math.abs(dy) >= 48 && Math.abs(dy) > Math.abs(dx) * 1.15) navigate(dy < 0 ? 1 : -1); }; root.addEventListener("wheel", onWheel, { passive: false }); root.addEventListener("keydown", onKey); root.addEventListener("touchstart", onStart, { passive: true }); root.addEventListener("touchend", onEnd, { passive: true }); return () => { root.removeEventListener("wheel", onWheel); root.removeEventListener("keydown", onKey); root.removeEventListener("touchstart", onStart); root.removeEventListener("touchend", onEnd); }; });
  useEffect(() => { if (editMode) return undefined; const body = globalThis.document?.body; if (!body) return undefined; const previous = body.style.overflow; body.style.overflow = "hidden"; return () => { body.style.overflow = previous; }; }, [editMode]);
  useEffect(() => { const preload = ["/templates/heritage-doorway/doorway-closed.webp", "/templates/heritage-doorway/doorway-open.webp"]; preload.forEach((src) => { const image = new globalThis.Image(); image.src = src; }); }, []);
  const scene = (id, children, className = "", target = id) => <section id={id} data-preview-target={target} className={`${styles.scene} ${className} ${current === id ? styles.active : ""}`} aria-hidden={current !== id}>{children}</section>;
  const background = current === "arrival" ? styles.closed : styles.open;
  return <main ref={rootRef} tabIndex={0} className={`${styles.invitation} ${editMode ? styles.editorMode : ""}`}>
    <audio ref={audioRef} src={music.url || undefined} loop preload="metadata" />
    <div className={`${styles.world} ${background} ${current === "wedding" ? styles.openingDoors : ""}`} aria-hidden="true"><div className={styles.lightReveal} /></div>
    <div className={styles.atmosphere} aria-hidden="true"><i /><i /><i /></div>
    {music.url && <button type="button" className={styles.musicButton} onClick={(event) => { event.stopPropagation(); if (musicPlaying) { audioRef.current?.pause(); setMusicPlaying(false); } else startMusic(); }} aria-label={musicPlaying ? "Pause music" : "Play music"}>{musicPlaying ? "â™«" : "â™ª"}</button>}
    <div className={styles.stage}><RepeatableScenes invitation={invitation} scene={scene} />
      {scene("arrival", <div className={styles.arrivalCopy}><SymbolMark value={opening.symbol} /><p className={styles.kicker}>{opening.line || "A celebration awaits"}</p><p className={styles.swipeCue}>SWIPE UP<br /><span>TO OPEN</span><b>â†‘</b></p></div>, styles.arrival, "opening")}
      {scene("wedding", <div className={styles.weddingCopy}><SymbolMark value={opening.symbol} /><p className={styles.kicker}>Wedding invitation</p><h1><span data-preview-target="groom-name">{couple.groomName}</span><em data-preview-target="connector">{couple.connector || "weds"}</em><span data-preview-target="bride-name">{couple.brideName}</span></h1><p className={styles.date} data-preview-target="event-date">{date}</p><p className={styles.venueShort} data-preview-target="venue-name">{venue.name}</p></div>, styles.weddingScene, "wedding")}
      {scene("families", <div className={styles.familiesCopy}><p className={styles.kicker} data-preview-target="families">{note.intro || "Together with their families"}</p><p className={styles.family} data-preview-target="families">{note.groomFamily}</p><h2>{couple.groomName}<em>{couple.connector || "weds"}</em>{couple.brideName}</h2><p className={styles.family} data-preview-target="families">{note.brideFamily}</p><p className={styles.message} data-preview-target="invitation-message">{note.message}</p><p className={styles.date}>{date} Â· {time}</p></div>, styles.textScene, "families")}
      {scene("couplePhoto", <div className={styles.photoFrame}><ImageLayer value={couplePhoto} className={styles.coupleImage} alt="The couple" /><div className={styles.photoShade} /><div className={styles.photoCopy}><p className={styles.kicker}>Together is a beautiful place to be</p><h2>{couple.groomName}<br /><span>&amp;</span><br />{couple.brideName}</h2></div></div>, styles.photoScene, "couple-photo")}
      {scene("venue", <div className={styles.detailCopy}><p className={styles.kicker}>When &amp; where</p><div><span>WHEN</span><strong data-preview-target="event-date">{date}</strong><p data-preview-target="event-time">{time}</p></div><div><span>WHERE</span><strong data-preview-target="venue-name">{venue.name}</strong><p data-preview-target="venue-address">{venue.address}</p><iframe className={styles.mapFrame} src={mapEmbedUrl(venue)} title={`Map showing ${venue.name || "the venue"}`} loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade" /><a data-preview-target="venue-map" href={safeUrl(venue.mapUrl)} target="_blank" rel="noreferrer">View on Maps â†—</a></div></div>, styles.textScene, "venue")}
      {scene("countdown", <div className={styles.countdownCopy}><p className={styles.kicker}>The celebration begins in</p><Countdown date={event.date} time={event.time} /><p className={styles.date}>{date}</p></div>, styles.textScene, "countdown")}
      {scene("gallery", <div className={styles.galleryCopy}><p className={styles.kicker}>A few memories</p><h2>Before the vows</h2><div className={styles.galleryStrip}>{gallery.filter(Boolean).slice(0, 3).map((item, index) => <ImageLayer key={`${asset(item)}-${index}`} value={item} className={`${styles.galleryImage} ${styles[`galleryImage${index + 1}`]}`} alt="A memory from the couple" />)}</div></div>, styles.textScene, "gallery")}
      {video.enabled && video.url ? scene("video", <div className={styles.videoCopy}><p className={styles.kicker}>A little story before the day</p><h2>Save the date</h2><a href={video.url} target="_blank" rel="noreferrer">Watch the film â†—</a></div>, styles.textScene, "video") : null}
      {scene("closing", <div className={styles.closingCopy}><SymbolMark value={opening.symbol} /><p className={styles.kicker}>With love</p><h2>{couple.groomName}<br /><span>&amp;</span><br />{couple.brideName}</h2><p className={styles.message}>{closing.message || "We can't wait to celebrate with you."}</p><a href={`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`${couple.groomName} & ${couple.brideName} â€” Wedding`)}&dates=${(event.date || "20281221").replaceAll("-", "")}T${(event.time || "1800").replace(":", "")}00/${(event.date || "20281221").replaceAll("-", "")}T${(event.time || "1800").replace(":", "")}00`} target="_blank" rel="noreferrer" className={styles.calendar}>Add to Calendar</a>{!editMode && <a href="/" className={styles.createdWith}>Created with <strong>{siteConfig.name}</strong></a>}</div>, styles.textScene, "closing")}
    </div>
    {editMode && <nav className={styles.sceneNav} aria-label="Invitation scenes">{scenes.map((item) => <button type="button" key={item.id} className={current === item.id ? styles.sceneNavActive : ""} onClick={() => { const next = scenes.findIndex((entry) => entry.id === item.id); activeSceneRef.current = next; setActiveScene(next); onSelectRegion?.(item.id); }}>{item.label}</button>)}</nav>}
  </main>;
}
