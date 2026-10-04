const editorConfig = [
  { id: "opening", label: "Opening", previewTarget: "opening", fields: [
    { path: "opening.symbol.type", label: "Ceremonial symbol", type: "select", options: [
      { value: "ganapathy", label: "Ganapathy" }, { value: "cross", label: "Cross" },
      { value: "crescent", label: "Crescent" }, { value: "custom", label: "Custom" }, { value: "none", label: "None" }
    ], previewTarget: "opening-symbol" },
    { path: "opening.symbol.customMedia", label: "Custom symbol", type: "image", previewTarget: "opening-symbol" },
    { path: "opening.line", label: "Opening line", type: "text", maxLength: 60, previewTarget: "opening-line" }
  ] },
  { id: "wedding", label: "Wedding", previewTarget: "wedding", fields: [
    { path: "couple.groomName", label: "Groom name", type: "text", required: true, maxLength: 40, previewTarget: "groom-name" },
    { path: "couple.brideName", label: "Bride name", type: "text", required: true, maxLength: 40, previewTarget: "bride-name" },
    { path: "couple.connector", label: "Connector text", type: "text", maxLength: 20, previewTarget: "connector" },
    { path: "event.date", label: "Date", type: "date", previewTarget: "event-date" },
    { path: "venue.name", label: "Venue short name", type: "text", maxLength: 90, previewTarget: "venue-name" }
  ] },
  { id: "families", label: "Families", previewTarget: "families", fields: [
    { path: "invitation.intro", label: "Intro", type: "text", maxLength: 100, previewTarget: "families" },
    { path: "invitation.groomFamily", label: "Groom family", type: "text", maxLength: 140, previewTarget: "families" },
    { path: "invitation.brideFamily", label: "Bride family", type: "text", maxLength: 140, previewTarget: "families" },
    { path: "invitation.message", label: "Invitation message", type: "textarea", rows: 3, maxLength: 260, previewTarget: "invitation-message" }
  ] },
  { id: "couplePhoto", label: "Couple photo", previewTarget: "couple-photo", fields: [{ path: "couplePhoto", label: "Couple photo", type: "image", previewTarget: "couple-photo" }] },
  { id: "venue", label: "Venue", previewTarget: "venue", fields: [
    { path: "event.date", label: "Date", type: "date", previewTarget: "event-date" }, { path: "event.time", label: "Time", type: "text", maxLength: 20, previewTarget: "event-time" },
    { path: "venue.name", label: "Venue", type: "text", maxLength: 120, previewTarget: "venue-name" }, { path: "venue.address", label: "Address", type: "textarea", rows: 3, maxLength: 240, previewTarget: "venue-address" },
    { path: "venue.mapUrl", label: "Map URL", type: "url", previewTarget: "venue-map" }
  ] },
  { id: "countdown", label: "Countdown", previewTarget: "countdown", fields: [] },
  { id: "gallery", label: "Gallery", previewTarget: "gallery", fields: [0, 1, 2].map((index) => ({ path: `gallery.${index}`, label: `Gallery image ${index + 1}`, type: "image", previewTarget: "gallery" })) },
  { id: "video", label: "Video", previewTarget: "video", fields: [{ path: "video.enabled", label: "Show video", type: "checkbox", previewTarget: "video" }, { path: "video.url", label: "YouTube URL", type: "url", maxLength: 240, previewTarget: "video" }] },
  { id: "closing", label: "Closing", previewTarget: "closing", fields: [{ path: "closing.message", label: "Closing message", type: "textarea", rows: 3, maxLength: 240, previewTarget: "closing" }] },
  { id: "music", label: "Music / Settings", previewTarget: "music", fields: [{ path: "music.enabled", label: "Music enabled", type: "checkbox", previewTarget: "music" }, { path: "music.url", label: "Music URL", type: "url", maxLength: 500, previewTarget: "music" }] }
];

export default editorConfig;
