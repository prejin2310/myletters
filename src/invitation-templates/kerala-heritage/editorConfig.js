const editorConfig = [
  {
    id: "couple",
    label: "Couple",
    previewTarget: "couple",
    fields: [
      { path: "couple.primary", label: "First name", type: "text", required: true, previewTarget: "couple-names" },
      { path: "couple.secondary", label: "Second name", type: "text", required: true, previewTarget: "couple-names" },
      { path: "couple.primaryRole", label: "First family line", type: "text", placeholder: "Daughter of...", previewTarget: "family" },
      { path: "couple.secondaryRole", label: "Second family line", type: "text", placeholder: "Son of...", previewTarget: "family" },
      { path: "couple.primaryPhoto", label: "First portrait", type: "image", previewTarget: "family", image: { maxWidth: 1600, aspectRatio: "4:5" } },
      { path: "couple.secondaryPhoto", label: "Second portrait", type: "image", previewTarget: "family", image: { maxWidth: 1600, aspectRatio: "4:5" } },
      { path: "typography.coupleNames.size", target: "theme", label: "Names size", type: "range", min: 64, max: 128, step: 2, defaultValue: 128, previewTarget: "couple-names" }
    ]
  },
  {
    id: "invitation",
    label: "Invitation",
    previewTarget: "invitation-message",
    fields: [
      { path: "message", label: "Invitation message", type: "textarea", rows: 4, required: true, previewTarget: "invitation-message-text" },
      { path: "typography.invitationMessage.size", target: "theme", label: "Message size", type: "range", min: 15, max: 26, step: 1, defaultValue: 16, previewTarget: "invitation-message-text" }
    ]
  },
  {
    id: "wedding",
    label: "Wedding",
    previewTarget: "wedding",
    fields: [
      { path: "date.label", label: "Celebration label", type: "text" },
      { path: "date.day", label: "Wedding date", type: "date", placeholder: "Sunday, 14 February 2027", previewTarget: "date-time" },
      { path: "date.time", label: "Wedding time", type: "time", placeholder: "11:00 AM onwards", previewTarget: "date-time" },
      { path: "typography.dateTime.size", target: "theme", label: "Date and time size", type: "range", min: 10, max: 18, step: 1, defaultValue: 11, previewTarget: "date-time" }
    ]
  },
  {
    id: "venue",
    label: "Venue",
    previewTarget: "venue",
    fields: [
      { path: "venues.0.name", label: "Venue name", type: "text", previewTarget: "venue-name" },
      { path: "venues.0.address", label: "Address", type: "textarea", rows: 3, previewTarget: "venue-address" },
      { path: "typography.venueName.size", target: "theme", label: "Venue name size", type: "range", min: 18, max: 64, step: 1, defaultValue: 64, previewTarget: "venue-name" },
      { path: "typography.venueAddress.size", target: "theme", label: "Address size", type: "range", min: 13, max: 22, step: 1, defaultValue: 14, previewTarget: "venue-address" }
    ]
  },
  {
    id: "events",
    label: "Events",
    previewTarget: "events",
    fields: [
      { path: "events.0.title", label: "Event one", type: "text", previewTarget: "event-0-title" },
      { path: "events.0.date", label: "Event one date", type: "text", previewTarget: "event-0-date" },
      { path: "events.0.time", label: "Event one time", type: "text", previewTarget: "event-0-date" },
      { path: "events.0.venue", label: "Event one venue", type: "text", previewTarget: "event-0-venue" },
      { path: "events.1.title", label: "Event two", type: "text", previewTarget: "event-1-title" },
      { path: "events.1.date", label: "Event two date", type: "text", previewTarget: "event-1-date" },
      { path: "events.1.time", label: "Event two time", type: "text", previewTarget: "event-1-date" },
      { path: "events.1.venue", label: "Event two venue", type: "text", previewTarget: "event-1-venue" },
      { path: "events.2.title", label: "Event three", type: "text", previewTarget: "event-2-title" },
      { path: "events.2.date", label: "Event three date", type: "text", previewTarget: "event-2-date" },
      { path: "events.2.time", label: "Event three time", type: "text", previewTarget: "event-2-date" },
      { path: "events.2.venue", label: "Event three venue", type: "text", previewTarget: "event-2-venue" },
      { path: "typography.eventTitle.size", target: "theme", label: "Ceremony title size", type: "range", min: 22, max: 40, step: 1, defaultValue: 32, previewTarget: "event-0-title" }
    ]
  },
  {
    id: "family",
    label: "Family and closing",
    previewTarget: "family",
    fields: [
      { path: "closingMessage", label: "Closing message", type: "textarea", rows: 3, defaultValue: "Thank you for being part of our beginning. We cannot wait to celebrate with you.", previewTarget: "closing" },
      { path: "typography.familyNames.size", target: "theme", label: "Family names size", type: "range", min: 14, max: 26, step: 1, defaultValue: 14, previewTarget: "family" },
      { path: "typography.closingMessage.size", target: "theme", label: "Closing message size", type: "range", min: 16, max: 30, step: 1, defaultValue: 16, previewTarget: "closing" }
    ]
  }
];

export default editorConfig;
