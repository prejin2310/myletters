import Image from "next/image";
import styles from "./KeralaHeritage.module.css";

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

export default function KeralaHeritage({ invitation }) {
  const { couple, date, events = [], venues = [], gallery = [], contacts = [], sections, theme } = invitation;
  const venue = venues[0];
  const templateStyle = { backgroundColor: theme.background, color: theme.text, fontFamily: theme.bodyFont, "--kerala-accent": theme.accent, "--kerala-border": theme.border, "--kerala-muted": theme.muted, "--kerala-surface": theme.surface };
  const personData = [{ name: couple.primary, role: couple.primaryRole, photo: couple.primaryPhoto }, { name: couple.secondary, role: couple.secondaryRole, photo: couple.secondaryPhoto }];

  return (
    <main className={styles["kerala-invitation"]} style={templateStyle}>
      <section className={styles["kerala-cover"]} aria-labelledby="invitation-title">
        <div className={styles["kerala-arch"]} aria-hidden="true" />
        <div className={cx("kerala-leaf", "kerala-leaf-left")} aria-hidden="true" />
        <div className={cx("kerala-leaf", "kerala-leaf-right")} aria-hidden="true" />
        <div className={styles["kerala-cover-content"]}>
          <p className={styles["kerala-eyebrow"]}>{date.label}</p>
          <LotusMark className="kerala-cover-mark" />
          <p className={styles["kerala-hosts"]}>{invitation.hosts.join("  ·  ")}</p>
          <h1 id="invitation-title" className={cx("kerala-names", "kerala-reveal", "kerala-reveal-delay-1")} style={{ fontFamily: theme.headingFont }}><span>{couple.primary}</span><i>&amp;</i><span>{couple.secondary}</span></h1>
          <p className={cx("kerala-date", "kerala-reveal", "kerala-reveal-delay-2")}>{date.day}<br /><span>{date.time}</span></p>
          <a className={cx("kerala-scroll-cue", "kerala-reveal", "kerala-reveal-delay-3")} href="#invitation-message"><span>Enter the celebration</span><b aria-hidden="true">↓</b></a>
        </div>
      </section>

      <div className={styles["kerala-page"]}>
        <section id="invitation-message" className={cx("kerala-message", "kerala-section-reveal")}><SectionKicker theme={theme}>A note from our families</SectionKicker><h2 style={{ fontFamily: theme.headingFont }}>Two hearts, one beautiful beginning</h2><SectionRule theme={theme} /><p>{invitation.message}</p><p className={styles["kerala-blessing"]}>We would be honoured to have you with us.</p></section>

        <section className={cx("kerala-couple", "kerala-section-reveal")} aria-labelledby="couple-heading"><div className={styles["kerala-section-heading"]}><SectionKicker theme={theme}>In the presence of love</SectionKicker><h2 id="couple-heading" style={{ fontFamily: theme.headingFont }}>The couple</h2></div><div className={styles["kerala-couple-grid"]}>{personData.map((person) => <article className={styles["kerala-person"]} key={person.name}>{person.photo ? <Image src={person.photo} alt={`${person.name}, one half of the couple`} width={520} height={620} className={styles["kerala-person-photo"]} sizes="(max-width: 700px) 44vw, 260px" /> : <div className={styles["kerala-person-placeholder"]} aria-hidden="true"><LotusMark /></div>}<h3 style={{ fontFamily: theme.headingFont }}>{person.name}</h3>{person.role ? <p>{person.role}</p> : null}</article>)}</div></section>

        {sections.showSchedule && events.length ? <section className={cx("kerala-events", "kerala-section-reveal")} aria-labelledby="events-heading"><SectionKicker theme={theme}>Please join us</SectionKicker><h2 id="events-heading" style={{ fontFamily: theme.headingFont }}>The celebrations</h2><div className={styles["kerala-event-list"]}>{events.map((event, index) => <article className={styles["kerala-event"]} key={`${event.title}-${event.time}`}><span className={styles["kerala-event-number"]}>0{index + 1}</span><div><p className={styles["kerala-event-date"]}>{event.date || date.day} · {event.time}</p><h3 style={{ fontFamily: theme.headingFont }}>{event.title}</h3><p className={styles["kerala-event-venue"]}>{event.venue}</p><p className={styles["kerala-event-note"]}>{event.note}</p></div></article>)}</div></section> : null}

        {venue ? <section className={cx("kerala-venue", "kerala-section-reveal")} aria-labelledby="venue-heading"><div className={styles["kerala-venue-copy"]}><SectionKicker theme={theme}>Find us by the water</SectionKicker><h2 id="venue-heading" style={{ fontFamily: theme.headingFont }}>{venue.name}</h2><p>{venue.address}</p><a className={styles["kerala-button"]} href={venue.mapUrl} target="_blank" rel="noopener noreferrer">Open in Maps <span aria-hidden="true">↗</span></a></div><div className={styles["kerala-venue-art"]} aria-hidden="true"><span>കേരളം</span><i>◌</i></div></section> : null}

        {sections.showGallery && gallery.length ? <section className={cx("kerala-gallery", "kerala-section-reveal")} aria-labelledby="gallery-heading"><SectionKicker theme={theme}>A few quiet moments</SectionKicker><h2 id="gallery-heading" style={{ fontFamily: theme.headingFont }}>From our story</h2><div className={styles["kerala-gallery-grid"]}>{gallery.map((item, index) => <Image key={item.src} src={item.src} alt={item.alt} width={640} height={760} loading={index === 0 ? "eager" : "lazy"} className={cx("kerala-gallery-image", `kerala-gallery-image-${index + 1}`)} sizes="(max-width: 700px) 44vw, 280px" />)}</div></section> : null}

        <section className={cx("kerala-closing", "kerala-section-reveal")}><LotusMark /><p className={styles["kerala-kicker"]}>With love and gratitude</p><h2 style={{ fontFamily: theme.headingFont }}>{couple.primary} <i>&amp;</i> {couple.secondary}</h2><p>Thank you for being part of our beginning.<br />We cannot wait to celebrate with you.</p></section>
        {sections.showContacts && contacts.length ? <section className={styles["kerala-contacts"]}><p className={styles["kerala-kicker"]}>Questions or directions?</p><div>{contacts.map((contact) => <a href={`tel:${contact.phone.replace(/\s+/g, "")}`} key={contact.phone}><span>{contact.name}</span><small>{contact.label} · {contact.phone}</small></a>)}</div></section> : null}
      </div>
    </main>
  );
}
