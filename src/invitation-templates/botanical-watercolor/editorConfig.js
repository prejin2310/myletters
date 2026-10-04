const editorConfig = [
  {
    id: "couple",
    label: "Couple",
    previewTarget: "couple",
    fields: [
      { path: "couple.primary", label: "Bride name", type: "text", required: true, previewTarget: "couple-names" },
      { path: "couple.secondary", label: "Groom name", type: "text", required: true, previewTarget: "couple-names" },
      { path: "couple.monogram", label: "Monogram", type: "text", previewTarget: "monogram" },
      { path: "typography.coupleNames.size", target: "theme", label: "Couple names size", type: "range", min: 22, max: 52, step: 1, defaultValue: 32, previewTarget: "couple-names" }
    ]
  },
  {
    id: "invitation",
    label: "Invitation",
    previewTarget: "invitation",
    fields: [
      { path: "message", label: "Invitation message", type: "textarea", rows: 4, required: true, previewTarget: "invitation-message" },
      { path: "typography.invitationMessage.size", target: "theme", label: "Message size", type: "range", min: 15, max: 26, step: 1, defaultValue: 18, previewTarget: "invitation-message" }
    ]
  },
  {
    id: "wedding",
    label: "Wedding",
    previewTarget: "wedding",
    fields: [
      { path: "events.0.title", label: "Event title", type: "text", required: true, previewTarget: "event-title" },
      { path: "events.0.note", label: "Event note", type: "textarea", rows: 3, previewTarget: "event-note" },
      { path: "date.day", label: "Date", type: "date", required: true, previewTarget: "date-time" },
      { path: "date.time", label: "Time", type: "time", required: true, previewTarget: "date-time" },
      { path: "typography.eventTitle.size", target: "theme", label: "Event title size", type: "range", min: 24, max: 48, step: 1, defaultValue: 34, previewTarget: "event-title" },
      { path: "typography.dateTime.size", target: "theme", label: "Date and time size", type: "range", min: 13, max: 24, step: 1, defaultValue: 17, previewTarget: "date-time" }
    ]
  },
  {
    id: "family",
    label: "Family",
    previewTarget: "family",
    fields: [
      { path: "couple.primaryRole", label: "Bride's parents", type: "text", placeholder: "Daughter of...", previewTarget: "family-names" },
      { path: "couple.secondaryRole", label: "Groom's parents", type: "text", placeholder: "Son of...", previewTarget: "family-names" },
      { path: "typography.familyNames.size", target: "theme", label: "Family text size", type: "range", min: 13, max: 24, step: 1, defaultValue: 16, previewTarget: "family-names" }
    ]
  },
  {
    id: "venue",
    label: "Venue",
    previewTarget: "venue",
    fields: [
      { path: "venues.0.name", label: "Venue name", type: "text", required: true, previewTarget: "venue-name" },
      { path: "venues.0.address", label: "Venue address", type: "textarea", rows: 3, required: true, previewTarget: "venue-address" },
      { path: "venues.0.mapUrl", label: "Map link", type: "url", previewTarget: "venue" },
      { path: "typography.venueName.size", target: "theme", label: "Venue name size", type: "range", min: 24, max: 56, step: 1, defaultValue: 42, previewTarget: "venue-name" },
      { path: "typography.venueAddress.size", target: "theme", label: "Venue address size", type: "range", min: 13, max: 22, step: 1, defaultValue: 15, previewTarget: "venue-address" }
    ]
  },
  {
    id: "gallery",
    label: "Gallery",
    previewTarget: "gallery",
    fields: [
      { path: "gallery.0", label: "Gallery image one", type: "image", previewTarget: "gallery-0" },
      { path: "gallery.1", label: "Gallery image two", type: "image", previewTarget: "gallery-1" },
      { path: "gallery.2", label: "Gallery image three", type: "image", previewTarget: "gallery-2" }
    ]
  },
  {
    id: "sections",
    label: "Sections",
    previewTarget: "sections",
    fields: [
      { path: "sections.showSchedule", label: "Schedule", type: "checkbox", description: "Show the wedding details", previewTarget: "sections" },
      { path: "sections.showGallery", label: "Gallery", type: "checkbox", description: "Show the photo gallery", previewTarget: "sections" }
    ]
  },
  {
    id: "closing",
    label: "Closing",
    previewTarget: "closing",
    fields: [
      { path: "closingMessage", label: "Closing message", type: "textarea", rows: 3, required: true, previewTarget: "closing-message" },
      { path: "typography.closingMessage.size", target: "theme", label: "Closing text size", type: "range", min: 15, max: 26, step: 1, defaultValue: 18, previewTarget: "closing-message" }
    ]
  }
];

export default editorConfig;
