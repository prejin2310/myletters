import styles from "./KeralaHeritage.module.css";
import EditableText from "@/components/editor/EditableText";

const cx = (...names) => names.map((name) => styles[name]).join(" ");

function LotusMark({ className }) {
  return <span aria-hidden="true" className={cx("kerala-lotus", className)}><span>✦</span></span>;
}

function SectionKicker({ children, theme }) {
  return <p className={styles["kerala-kicker"]} style={{ color: theme.accent }}>{children}</p>;
}

function SectionRule({ theme }) {
  return <div className={styles["kerala-rule"]} style={{ borderColor: theme.border }}><LotusMark /></div>;
}

export default function KeralaHeritage({ invitation, mode = "guest", onChange, onFocus }) {
  const { couple = {}, date = {}, events = [], venues = [], gallery = [], contacts = [], sections, theme = {} } = invitation;
  const displaySections = { showGallery: true, showSchedule: true, showContacts: true, ...(sections || {}) };
  const venue = venues[0];
  const type = theme.typography || {};
  const size = (name, fallback) => `${type[name]?.size || fallback}px`;
  const templateStyle = { backgroundColor: theme.background, color: theme.text, fontFamily: theme.bodyFont, "--kerala-accent": theme.accent, "--kerala-border": theme.border, "--kerala-muted": theme.muted, "--kerala-surface": theme.surface };
  const personData = [{ name: couple.primary, role: couple.primaryRole, photo: couple.primaryPhoto }, { name: couple.secondary, role: couple.secondaryRole, photo: couple.secondaryPhoto }];
  const imageStyle = (photo) => photo?.position ? { objectPosition: `${50 + Number(photo.position.x || 0)}% ${50 + Number(photo.position.y || 0)}%`, transform: `scale(${Number(photo.position.zoom || 1)})` } : undefined;
  const edit = (path, target, value, props = {}) => <EditableText {...props} value={value} theme={theme} mode={mode} previewTarget={target} onChange={(next) => onChange ? onChange(path, next) : globalThis.__myLetterEditorChange?.(path, next)} onThemeChange={(pathName, next, targetName) => onChange ? onChange(pathName, next, targetName) : globalThis.__myLetterEditorChange?.(pathName, next, targetName)} onFocus={() => onFocus?.(target)} />;

  return (
    <main className={styles["kerala-invitation"]} style={templateStyle}>
      <section className={styles["kerala-cover"]} aria-labelledby="invitation-title" data-preview-target="wedding">
        <div className={styles["kerala-arch"]} aria-hidden="true" />
        <div className={cx("kerala-leaf", "kerala-leaf-left")} aria-hidden="true" />
        <div className={cx("kerala-leaf", "kerala-leaf-right")} aria-hidden="true" />
        <div className={styles["kerala-cover-content"]}>
          <p className={styles["kerala-eyebrow"]}>{date.label}</p>
          <LotusMark className="kerala-cover-mark" />
          <p className={styles["kerala-hosts"]} data-preview-target="hosts">{(invitation.hosts || []).map((host, index) => <span key={`${host}-${index}`}>{edit(`hosts.${index}`, "hosts", host, { maxLength: 80 })}{index < invitation.hosts.length - 1 ? "  ·  " : ""}</span>)}</p>
          <h1 id="invitation-title" data-preview-target="couple-names" className={cx("kerala-names", "kerala-reveal", "kerala-reveal-delay-1")} style={{ fontFamily: theme.headingFont, "--kerala-names-size": size("coupleNames", 128) }}><span>{edit("couple.primary", "couple-names", couple.primary, { maxLength: 40 })}</span><i>&amp;</i><span>{edit("couple.secondary", "couple-names", couple.secondary, { maxLength: 40 })}</span></h1>
          <p data-preview-target="date-time" className={cx("kerala-date", "kerala-reveal", "kerala-reveal-delay-2")} style={{ fontSize: `min(${size("dateTime", 11)}, calc(2vw + .45rem))` }}>{date.day}<br /><span>{date.time}</span></p>
          <a className={cx("kerala-scroll-cue", "kerala-reveal", "kerala-reveal-delay-3")} href="#invitation-message"><span>Enter the celebration</span><b aria-hidden="true">↓</b></a>
        </div>
      </section>

      <div className={styles["kerala-page"]}>
        <section id="invitation-message" data-preview-target="invitation-message" className={cx("kerala-message", "kerala-section-reveal")}><SectionKicker theme={theme}>A note from our families</SectionKicker><h2 style={{ fontFamily: theme.headingFont }}>Two hearts, one beautiful beginning</h2><SectionRule theme={theme} /><p data-preview-target="invitation-message-text" style={{ fontSize: `min(${size("invitationMessage", 16)}, calc(2vw + .7rem))` }}>{edit("message", "invitation-message-text", invitation.message, { multiline: true, maxLength: 500 })}</p><p className={styles["kerala-blessing"]}>We would be honoured to have you with us.</p></section>

        <section data-preview-target="couple" className={cx("kerala-couple", "kerala-section-reveal")} aria-labelledby="couple-heading"><div className={styles["kerala-section-heading"]}><SectionKicker theme={theme}>In the presence of love</SectionKicker><h2 id="couple-heading" style={{ fontFamily: theme.headingFont }}>The couple</h2></div><div className={styles["kerala-couple-grid"]}>{personData.map((person, index) => { const source = typeof person.photo === "string" ? person.photo : person.photo?.src; return <article data-preview-target="family" className={styles["kerala-person"]} key={`${person.name}-${index}`}>{source ? <img src={source} alt={`${person.name}, one half of the couple`} width="520" height="620" className={styles["kerala-person-photo"]} style={imageStyle(person.photo)} /> : <div className={styles["kerala-person-placeholder"]} aria-hidden="true"><LotusMark /></div>}<h3 style={{ fontFamily: theme.headingFont }}>{edit(`couple.${index ? "secondary" : "primary"}`, "couple-names", person.name, { maxLength: 40 })}</h3>{person.role ? <p style={{ fontSize: `min(${size("familyNames", 14)}, calc(2vw + .4rem))` }}>{edit(`couple.${index ? "secondaryRole" : "primaryRole"}`, "family", person.role, { maxLength: 100 })}</p> : null}</article>; })}</div></section>

        {displaySections.showSchedule && events.length ? <section data-preview-target="events" className={cx("kerala-events", "kerala-section-reveal")} aria-labelledby="events-heading"><SectionKicker theme={theme}>Please join us</SectionKicker><h2 id="events-heading" style={{ fontFamily: theme.headingFont }}>The celebrations</h2><div className={styles["kerala-event-list"]}>{events.map((event, index) => <article className={styles["kerala-event"]} key={`${event.title}-${event.time}`}><span className={styles["kerala-event-number"]}>0{index + 1}</span><div><p data-preview-target={`event-${index}-date`} className={styles["kerala-event-date"]}>{event.date || date.day} · {event.time}</p><h3 data-preview-target={`event-${index}-title`} style={{ fontFamily: theme.headingFont, fontSize: `min(${size("eventTitle", 32)}, calc(4vw + 1rem))` }}>{event.title}</h3><p data-preview-target={`event-${index}-venue`} className={styles["kerala-event-venue"]}>{event.venue}</p><p data-preview-target={`event-${index}-note`} className={styles["kerala-event-note"]}>{event.note}</p></div></article>)}</div></section> : null}

        {venue ? <section data-preview-target="venue" className={cx("kerala-venue", "kerala-section-reveal")} aria-labelledby="venue-heading"><div className={styles["kerala-venue-copy"]}><SectionKicker theme={theme}>Find us by the water</SectionKicker><h2 id="venue-heading" data-preview-target="venue-name" style={{ fontFamily: theme.headingFont, fontSize: `min(${size("venueName", 64)}, calc(7vw + 1rem))` }}>{edit("venues.0.name", "venue-name", venue.name, { maxLength: 120 })}</h2><p data-preview-target="venue-address" style={{ fontSize: `min(${size("venueAddress", 14)}, calc(2vw + .5rem))` }}>{edit("venues.0.address", "venue-address", venue.address, { multiline: true, maxLength: 240 })}</p><a className={styles["kerala-button"]} href={venue.mapUrl} target="_blank" rel="noopener noreferrer">Open in Maps <span aria-hidden="true">↗</span></a></div><div className={styles["kerala-venue-art"]} aria-hidden="true"><span>കേരളം</span><i>◌</i></div></section> : null}

        {displaySections.showGallery && gallery.some(Boolean) ? <section data-preview-target="gallery" className={cx("kerala-gallery", "kerala-section-reveal")} aria-labelledby="gallery-heading"><SectionKicker theme={theme}>A few quiet moments</SectionKicker><h2 id="gallery-heading" style={{ fontFamily: theme.headingFont }}>From our story</h2><div className={styles["kerala-gallery-grid"]}>{gallery.map((item, index) => { if (!item) return null; const source = typeof item === "string" ? item : item.src; return <img data-preview-target={`gallery-${index}`} key={source} src={source} alt={item.alt} width="640" height="760" loading={index === 0 ? "eager" : "lazy"} className={cx("kerala-gallery-image", `kerala-gallery-image-${index + 1}`)} style={imageStyle(item)} />; })}</div></section> : null}

        <section data-preview-target="closing" className={cx("kerala-closing", "kerala-section-reveal")}><LotusMark /><p className={styles["kerala-kicker"]}>With love and gratitude</p><h2 style={{ fontFamily: theme.headingFont }}>{couple.primary} <i>&amp;</i> {couple.secondary}</h2><p style={{ fontSize: `min(${size("closingMessage", 16)}, calc(2vw + .7rem))` }}>{edit("closingMessage", "closing", invitation.closingMessage ?? "Thank you for being part of our beginning. We cannot wait to celebrate with you.", { multiline: true, maxLength: 300 })}</p></section>
        {displaySections.showContacts && contacts.length ? <section data-preview-target="contacts" className={styles["kerala-contacts"]}><p className={styles["kerala-kicker"]}>Questions or directions?</p><div>{contacts.map((contact) => <a href={`tel:${contact.phone.replace(/\s+/g, "")}`} key={contact.phone}><span>{contact.name}</span><small>{contact.label} · {contact.phone}</small></a>)}</div></section> : null}
      </div>
    </main>
  );
}
