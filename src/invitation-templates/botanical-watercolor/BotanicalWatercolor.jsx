import Image from "next/image";
import EditableText from "@/components/editor/EditableText";
import styles from "./BotanicalWatercolor.module.css";

const cx = (...names) => names.map((name) => styles[name]).join(" ");

function Divider() {
  return <div className={styles.divider} aria-hidden="true"><span>✦</span></div>;
}

function SectionLabel({ children }) {
  return <p className={styles.sectionLabel}>{children}</p>;
}

export default function BotanicalWatercolor({ invitation, mode = "guest", onChange, onFocus }) {
  const { couple = {}, date = {}, events = [], venues = [], gallery = [], message, closingMessage, theme = {}, sections } = invitation;
  const displaySections = { showGallery: true, showSchedule: true, ...(sections || {}) };
  const event = events[0] || {};
  const venue = venues[0] || {};
  const type = theme?.typography || {};
  const size = (name, fallback) => `${type[name]?.size || fallback}px`;
  const style = {
    backgroundColor: theme?.background,
    color: theme?.text,
    fontFamily: theme?.bodyFont,
    "--bw-ink": theme?.text,
    "--bw-muted": theme?.muted,
    "--bw-red": theme?.accent,
    "--bw-line": theme?.border,
    "--bw-surface": theme?.surface
  };
  const dateParts = String(date.day || "").match(/(?:^|,\s*)(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);
  const imageStyle = (item) => item?.position ? { objectPosition: `${50 + Number(item.position.x || 0)}% ${50 + Number(item.position.y || 0)}%`, transform: `scale(${Number(item.position.zoom || 1)})` } : undefined;
  const edit = (path, target, value, props = {}) => <EditableText {...props} value={value} theme={theme} mode={mode} previewTarget={target} onChange={(next) => onChange ? onChange(path, next) : globalThis.__myLetterEditorChange?.(path, next)} onThemeChange={(pathName, next, targetName) => onChange ? onChange(pathName, next, targetName) : globalThis.__myLetterEditorChange?.(pathName, next, targetName)} onFocus={() => onFocus?.(target)} />;

  return <main className={styles.invitation} style={style}>
    <section className={styles.cover} data-preview-target="cover" aria-labelledby="botanical-title">
      <div className={styles.paperGrain} aria-hidden="true" />
      <Image className={cx("topFoliage", "topFoliageLeft")} src="/templates/botanical-watercolor/top-foliage.svg" alt="" width={620} height={280} priority />
      <Image className={cx("topFoliage", "topFoliageRight")} src="/templates/botanical-watercolor/top-foliage.svg" alt="" width={620} height={280} priority />
      <div className={styles.coverInner}>
        <div className={cx("monogram", "reveal", "reveal1")} data-preview-target="monogram"><span>{(couple.monogram || "A&K").split("&")[0]}</span><i>&amp;</i><span>{(couple.monogram || "A&K").split("&")[1] || "K"}</span></div>
        <h1 id="botanical-title" className={cx("coupleNames", "reveal", "reveal2")} data-preview-target="couple-names" style={{ fontSize: `clamp(1.45rem, ${size("coupleNames", 32)}, 3.35rem)` }}>{edit("couple.primary", "couple-names", couple.primary, { maxLength: 40 })} <b>&amp;</b> {edit("couple.secondary", "couple-names", couple.secondary, { maxLength: 40 })}</h1>
        <Divider />
        <p className={cx("saveTheDate", "reveal", "reveal3")}>Save the Date</p>
        <div className={cx("dateLockup", "reveal", "reveal4")} data-preview-target="date-time" style={{ fontSize: `clamp(0.78rem, ${size("dateTime", 17)}, 1.3rem)` }}>
          <span>{dateParts?.[2]?.slice(0, 3).toUpperCase() || "DATE"}</span><b>{dateParts?.[1] || "—"}</b><span>{dateParts?.[3] || ""}</span>
        </div>
        <p className={styles.coverHint}>{date?.time || "A celebration of love"}</p>
      </div>
      <div className={styles.coupleArtwork} aria-hidden="true"><Image src="/templates/botanical-watercolor/couple-watercolor.svg" alt="" width={540} height={330} priority /></div>
      <div className={styles.meadow} aria-hidden="true"><Image src="/templates/botanical-watercolor/meadow.svg" alt="" width={1200} height={210} priority /></div>
    </section>

    <div className={styles.page}>
      <section className={cx("section", "invitationSection")} data-preview-target="invitation">
        <SectionLabel>With the blessings of our families</SectionLabel>
        <h2>Two hearts,<br /><em>one beginning.</em></h2>
        <Divider />
        <p className={styles.lead} data-preview-target="invitation-message" style={{ fontSize: `clamp(1rem, ${size("invitationMessage", 18)}, 1.45rem)` }}>{edit("message", "invitation-message", message, { multiline: true, maxLength: 500 })}</p>
      </section>

      {displaySections.showSchedule ? <section className={cx("section", "weddingSection")} data-preview-target="wedding">
        <SectionLabel>Join us for</SectionLabel>
        <h2 data-preview-target="event-title" style={{ fontSize: `clamp(2rem, ${size("eventTitle", 34)}, 3.2rem)` }}>{edit("events.0.title", "event-title", event.title || "Wedding Ceremony", { maxLength: 80 })}</h2>
        <div className={styles.eventDetails} data-preview-target="date-time" style={{ fontSize: `clamp(.92rem, ${size("dateTime", 17)}, 1.2rem)` }}><span>{date?.day || event.date}</span><i>·</i><span>{date?.time || event.time}</span></div>
        <div className={styles.brushRule} aria-hidden="true" />
        <p className={styles.eventNote} data-preview-target="event-note">{edit("events.0.note", "event-note", event.note || "A joyful celebration surrounded by our favourite people.", { multiline: true, maxLength: 300 })}</p>
      </section> : null}

      <section className={cx("section", "familySection")} data-preview-target="family">
        <SectionLabel>Our families</SectionLabel>
        <div className={styles.familyGrid} data-preview-target="family-names">
          <div><span className={styles.familyRole}>Bride's family</span><p style={{ fontSize: `clamp(.9rem, ${size("familyNames", 16)}, 1.15rem)` }}>{edit("couple.primaryRole", "family-names", couple.primaryRole || "With love from her family", { maxLength: 100 })}</p></div>
          <div><span className={styles.familyRole}>Groom's family</span><p style={{ fontSize: `clamp(.9rem, ${size("familyNames", 16)}, 1.15rem)` }}>{edit("couple.secondaryRole", "family-names", couple.secondaryRole || "With love from his family", { maxLength: 100 })}</p></div>
        </div>
      </section>

      <section className={cx("section", "venueSection")} data-preview-target="venue">
        <div className={styles.venueFrame}>
          <SectionLabel>Where we gather</SectionLabel>
          <h2 data-preview-target="venue-name" style={{ fontSize: `clamp(2rem, ${size("venueName", 42)}, 3.8rem)` }}>{edit("venues.0.name", "venue-name", venue.name, { maxLength: 120 })}</h2>
          <p data-preview-target="venue-address" style={{ fontSize: `clamp(.9rem, ${size("venueAddress", 15)}, 1.1rem)` }}>{edit("venues.0.address", "venue-address", venue.address, { multiline: true, maxLength: 240 })}</p>
          {venue.mapUrl ? <a href={venue.mapUrl} target="_blank" rel="noreferrer" className={styles.mapLink}>View location <span>↗</span></a> : null}
        </div>
      </section>

      {displaySections.showGallery && gallery.some(Boolean) ? <section className={cx("section", "gallerySection")} data-preview-target="gallery">
        <SectionLabel>A few moments</SectionLabel>
        <div className={styles.galleryGrid}>{gallery.slice(0, 3).map((item, index) => { if (!item) return null; const source = typeof item === "string" ? item : item.src; return <img data-preview-target={`gallery-${index}`} key={source} src={source} alt={item.alt} width="500" height="620" loading="lazy" className={cx("galleryImage", `galleryImage${index + 1}`)} style={imageStyle(item)} />; })}</div>
      </section> : null}

      <section className={cx("section", "closingSection")} data-preview-target="closing">
        <div className={styles.closingLeaves} aria-hidden="true">❧</div>
        <SectionLabel>Until then, with love</SectionLabel>
        <p className={styles.closingMessage} data-preview-target="closing-message" style={{ fontSize: `clamp(1rem, ${size("closingMessage", 18)}, 1.4rem)` }}>{edit("closingMessage", "closing-message", closingMessage, { multiline: true, maxLength: 300 })}</p>
        <h2>{couple.primary} <em>&amp;</em> {couple.secondary}</h2>
      </section>
    </div>
  </main>;
}
