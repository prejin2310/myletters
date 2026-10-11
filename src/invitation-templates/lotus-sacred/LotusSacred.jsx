"use client";
import { useInvitationScenes, repeatableSceneIds, RepeatableScenes } from "@/components/editor/InvitationStage";

import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./LotusSacred.module.css";
import enhancements from "./LotusSacredEnhancements.module.css";
import { canNavigateInvitation, isEditorInteractiveTarget } from "@/lib/editorInteraction";

const asset = (value) => typeof value === "string" ? value : value?.src;
const frameStyle = (value) => value?.position ? { objectPosition: `${50 + Number(value.position.x || 0)}% ${50 + Number(value.position.y || 0)}%`, transform: `scale(${Number(value.position.zoom || 1)})` } : undefined;
const prettyDate = (value) => { if (!value) return ""; const date = new Date(`${value}T00:00:00`); return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "long", year: "numeric" }).format(date); };
const timeLabel = (value) => { if (!value) return ""; const [hour, minute] = value.split(":").map(Number); if (Number.isNaN(hour)) return value; return `${hour % 12 || 12}:${String(minute || 0).padStart(2, "0")} ${hour >= 12 ? "PM" : "AM"}`; };

function SymbolMark({ logo, className = "" }) { const source = asset(logo); return source ? <img data-preview-target="opening-symbol" className={`${styles.symbol} ${className}`} src={source} alt={logo?.alt || "Decorative opening symbol"} /> : null; }
function Scene({ target, className = "", active, children, id }) { return <section id={id} data-preview-target={target} className={`${styles.scene} ${className} ${active ? styles.active : ""}`} aria-hidden={!active}>{children}</section>; }
function Ornament() { return <span className={styles.ornament} aria-hidden="true">✦</span>; }
function MapIcon() { return <svg aria-hidden="true" viewBox="0 0 24 24" className={enhancements.actionIcon}><path d="M9 18.5 3.8 21V5.5L9 3l6 2.5L20.2 3v15.5L15 21 9 18.5Z" /><path d="M9 3v15.5M15 5.5V21" /><path d="M12 8.2c1.45 0 2.65 1.15 2.65 2.58 0 1.9-2.65 4.7-2.65 4.7s-2.65-2.8-2.65-4.7A2.62 2.62 0 0 1 12 8.2Z" /></svg>; }
function CalendarIcon() { return <svg aria-hidden="true" viewBox="0 0 24 24" className={enhancements.actionIcon}><rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M7.5 3.5v3M16.5 3.5v3M3.5 9h17M7.5 12.5h.01M12 12.5h.01M16.5 12.5h.01M7.5 16h.01M12 16h.01" /></svg>; }
function ImageLayer({ value, className, alt = "" }) { const source = asset(value); return source ? <img src={source} alt={value?.alt || alt} className={className} style={frameStyle(value)} loading="lazy" /> : <div className={styles.imagePlaceholder} aria-hidden="true" />; }

function Countdown({ date, time }) {
  const [parts, setParts] = useState(["—", "—", "—", "—"]);
  useEffect(() => { const tick = () => { const then = new Date(`${date || "2030-01-01"}T${time || "00:00"}:00`).getTime(); const total = Math.max(0, Math.floor((then - Date.now()) / 1000)); setParts([Math.floor(total / 86400), Math.floor(total / 3600) % 24, Math.floor(total / 60) % 60, total % 60].map((item) => String(item).padStart(2, "0"))); }; tick(); const timer = globalThis.setInterval(tick, 1000); return () => globalThis.clearInterval(timer); }, [date, time]);
  return <div className={styles.countdown} aria-label="Countdown to the wedding">{parts.map((part, index) => <span key={index}><b>{part}</b><small>{["days", "hrs", "min", "sec"][index]}</small></span>)}</div>;
}

export default function LotusSacred({ invitation = {}, mode = "guest", onSelectRegion }) {
  const rootRef = useRef(null);
  const touchStart = useRef(null);
  const transitionLock = useRef(false);
  const [activeScene, setActiveScene] = useState(0);
  const [hasNavigated, setHasNavigated] = useState(false);
  const { opening = {}, couple = {}, invitation: note = {}, event = {}, venue = {}, couplePhoto, gallery = [], video = {}, sections = {}, closing = {} } = invitation;
  const date = prettyDate(event.date);
  const time = timeLabel(event.time);
  const editMode = mode === "editor";
  const sceneItems = useMemo(() => [
    { id: "opening", label: "Opening" }, { id: "couple", label: "Couple" }, { id: "invitation", label: "Invitation" },
    { id: "couplePhoto", label: "Photo" }, { id: "venue", label: "Venue" }, { id: "countdown", label: "Countdown" },
    ...(sections.showGallery !== false ? [{ id: "gallery", label: "Gallery" }] : []),
    ...(sections.showVideo === true && video.enabled !== false && video.url ? [{ id: "video", label: "Video" }] : []),
    ...repeatableSceneIds(invitation, true), { id: "closing", label: "Closing" }
  ], [invitation.editorV4, sections.showGallery, sections.showVideo, video.enabled, video.url]);
  useInvitationScenes(sceneItems, activeScene, setActiveScene);

  const navigate = (direction) => {
    if (transitionLock.current) return;
    const next = Math.max(0, Math.min(sceneItems.length - 1, activeScene + direction));
    if (next === activeScene) return;
    transitionLock.current = true;
    setHasNavigated(true);
    setActiveScene(next);
    const reduced = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    globalThis.setTimeout(() => { transitionLock.current = false; }, reduced ? 40 : 900);
  };

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const onWheel = (event) => { if (!canNavigateInvitation(event)) return; event.preventDefault(); if (Math.abs(event.deltaY) < 8) return; navigate(event.deltaY > 0 ? 1 : -1); };
    const onKeyDown = (event) => { if (!canNavigateInvitation(event)) return; if (["ArrowDown", "ArrowRight"].includes(event.key)) { event.preventDefault(); navigate(1); } if (["ArrowUp", "ArrowLeft"].includes(event.key)) { event.preventDefault(); navigate(-1); } };
    const onTouchStart = (event) => { if (event.touches.length === 1 && !isEditorInteractiveTarget(event.target)) touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }; };
    const onTouchEnd = (event) => { if (!touchStart.current) return; const touch = event.changedTouches[0]; const dx = touch.clientX - touchStart.current.x; const dy = touch.clientY - touchStart.current.y; touchStart.current = null; if (Math.abs(dy) < 48 || Math.abs(dy) < Math.abs(dx) * 1.15) return; navigate(dy < 0 ? 1 : -1); };
    root.addEventListener("wheel", onWheel, { passive: false }); root.addEventListener("keydown", onKeyDown); root.addEventListener("touchstart", onTouchStart, { passive: true }); root.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => { root.removeEventListener("wheel", onWheel); root.removeEventListener("keydown", onKeyDown); root.removeEventListener("touchstart", onTouchStart); root.removeEventListener("touchend", onTouchEnd); };
  });

  useEffect(() => {
    if (mode !== "guest") return undefined;
    const body = globalThis.document?.body;
    if (!body) return undefined;
    const previous = body.style.overflow;
    body.style.overflow = "hidden";
    return () => { body.style.overflow = previous; };
  }, [mode]);

  const scene = (id, children, className = "", target = id) => <Scene key={id} id={id} target={target} className={className} active={sceneItems[activeScene]?.id === id}>{children}</Scene>;
  const cameraScale = { opening: 1, couple: 1.05, invitation: 1.1, couplePhoto: 1.12, venue: 1.08, countdown: 1.06, gallery: 1.04, video: 1.03, closing: 1 }[sceneItems[activeScene]?.id] || 1;
  const cameraShift = { opening: "50% 50%", couple: "51% 49%", invitation: "49% 48%", couplePhoto: "50% 47%", venue: "50% 50%", countdown: "51% 51%", gallery: "49% 50%", video: "50% 51%", closing: "50% 50%" }[sceneItems[activeScene]?.id] || "50% 50%";

  return <main ref={rootRef} tabIndex={0} className={`${styles.invitation} ${enhancements.root} ${editMode ? styles.editorMode : ""}`}>
    <div className={styles.world} style={{ transform: `scale(${cameraScale})`, backgroundPosition: cameraShift }} aria-hidden="true" />
    <div className={styles.atmosphere} aria-hidden="true"><div className={enhancements.rippleLayer} /></div>
    <div className={styles.stage}><RepeatableScenes invitation={invitation} scene={scene} />
      {scene("opening", <div className={styles.openingCopy}><SymbolMark logo={opening.logo} className={styles.openingSymbol} /><p className={styles.kicker}>A new chapter begins</p><h1 data-preview-target="opening-heading">{opening.heading || "Wedding Invitation"}</h1><p className={styles.date} data-preview-target="event-date">{date}</p><p className={`${styles.scrollCue} ${hasNavigated ? styles.hiddenHint : ""}`}>Swipe to continue <span>↓</span></p></div>, styles.opening)}
      {scene("couple", <div className={styles.coupleCopy}><SymbolMark logo={opening.logo} /><p className={styles.kicker}>With the blessings of their families</p><h2 className={enhancements.handwritten} data-preview-target="couple-names"><span>{couple.groomName}</span><em>{couple.connector || "weds"}</em><span>{couple.brideName}</span></h2><p className={styles.date} data-preview-target="event-date">{date}</p><p className={styles.place} data-preview-target="venue-name">{venue.name}</p></div>, styles.revealScene)}
      {scene("invitation", <div className={styles.formalCopy}><SymbolMark logo={opening.logo} /><p className={styles.kicker} data-preview-target="invitation-intro">{note.intro}</p><p className={styles.family} data-preview-target="families">{note.groomFamily}</p><h2 data-preview-target="formal-names"><span>{couple.groomName}</span><em>{couple.connector || "weds"}</em><span>{couple.brideName}</span></h2><p className={styles.family} data-preview-target="families">{note.brideFamily}</p><p className={styles.message} data-preview-target="invitation-message">{note.message}</p><p className={styles.date} data-preview-target="event-date">{date} · <span data-preview-target="event-time">{time}</span></p><p className={styles.place} data-preview-target="venue-name">{venue.name}</p><p className={styles.hashtag} data-preview-target="hashtag">{note.hashtag}</p></div>, styles.formalScene)}
      {scene("couplePhoto", <div className={styles.photoFrame}><ImageLayer value={couplePhoto} className={styles.coupleImage} alt="The couple" /><div className={styles.photoShade} /><div className={styles.photoCopy}><p className={styles.kicker}>The beginning of our forever</p><h2>{couple.groomName}<br /><span>&amp;</span><br />{couple.brideName}</h2></div></div>, styles.photoScene, "couple-photo")}
      {scene("venue", <div className={`${styles.venueCopy} ${enhancements.venue}`}><p className={styles.kicker}>When &amp; where</p><div className={`${styles.detailBlock} ${enhancements.detail}`}><span>When</span><strong data-preview-target="event-date">{date}</strong><p data-preview-target="event-time">{time}</p></div><Ornament /><div className={`${styles.detailBlock} ${enhancements.detail}`}><span>Where</span><strong data-preview-target="venue-name">{venue.name}</strong><p data-preview-target="venue-address">{venue.address}</p><a data-preview-target="venue-map" href={venue.mapUrl || "#"} target="_blank" rel="noopener noreferrer" className={enhancements.glassAction}><MapIcon />View on Maps</a></div></div>, styles.revealScene)}
      {scene("countdown", <div className={styles.countdownCopy}><p className={styles.kicker}>Until we celebrate</p><Countdown date={event.date} time={event.time} /><p className={styles.date}>{date}</p></div>, styles.revealScene)}
      {sections.showGallery !== false ? scene("gallery", <div className={styles.galleryCopy}><p className={styles.kicker}>A few memories</p><h2>Before the vows</h2><div className={styles.galleryStrip}>{gallery.filter(Boolean).slice(0, 6).map((item, index) => <ImageLayer key={`${asset(item)}-${index}`} value={item} className={`${styles.galleryImage} ${styles[`galleryImage${index + 1}`]}`} alt="A memory from the couple" />)}</div></div>, styles.galleryScene) : null}
      {sections.showVideo === true && video.enabled !== false && video.url ? scene("video", <div className={styles.videoCopy}><p className={styles.kicker}>A little story before the day</p><h2>Save the date</h2><a href={video.url} target="_blank" rel="noopener noreferrer" className={styles.videoLink}>Watch the film ↗</a></div>, styles.revealScene) : null}
      {scene("closing", <div className={styles.closingCopy}><SymbolMark logo={opening.logo} /><p className={styles.kicker}>{closing.heading || "With love"}</p><h2 className={enhancements.handwritten}>{couple.groomName}<br /><span>&amp;</span><br />{couple.brideName}</h2><p className={styles.message}>{closing.message}</p><p className={styles.finalLine}>{closing.finalLine}</p><a href={`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`${couple.groomName} & ${couple.brideName} — Wedding`)}&dates=${(event.date || "20281221").replaceAll("-", "")}T${(event.time || "180000").replace(":", "")}00/${(event.date || "20281221").replaceAll("-", "")}T${(event.time || "180000").replace(":", "")}00`} target="_blank" rel="noopener noreferrer" className={`${styles.calendarLink} ${enhancements.glassAction}`}><CalendarIcon />Add to Calendar</a>{!editMode ? <a href="/" className={enhancements.createdWith}>Created with <strong>My Letter</strong></a> : null}</div>, styles.closingScene)}
    </div>
    {editMode ? <nav className={styles.sceneNav} aria-label="Invitation scenes">{sceneItems.map((item) => <button type="button" key={item.id} className={sceneItems[activeScene]?.id === item.id ? styles.sceneNavActive : ""} onClick={() => { const index = sceneItems.findIndex((sceneItem) => sceneItem.id === item.id); setActiveScene(index); onSelectRegion?.(item.id); }}>{item.label}</button>)}</nav> : null}
  </main>;
}
