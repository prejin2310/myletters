const editorConfig = [
  { id: "opening", label: "Opening", previewTarget: "opening", fields: [
    { path: "opening.logo", label: "Opening symbol", type: "image", previewTarget: "opening-symbol" },
    { path: "opening.heading", label: "Opening heading", type: "text", maxLength: 50, previewTarget: "opening-heading" },
    { path: "event.date", label: "Event date", type: "text", maxLength: 50, previewTarget: "event-date" }
  ] },
  { id: "couple", label: "Couple", previewTarget: "couple", fields: [
    { path: "couple.groomName", label: "Groom name", type: "text", required: true, maxLength: 40, previewTarget: "couple-names" },
    { path: "couple.brideName", label: "Bride name", type: "text", required: true, maxLength: 40, previewTarget: "couple-names" },
    { path: "couple.connector", label: "Connector text", type: "text", maxLength: 20, previewTarget: "couple-names" },
    { path: "event.date", label: "Date", type: "text", maxLength: 50, previewTarget: "event-date" },
    { path: "venue.name", label: "Venue short name", type: "text", maxLength: 90, previewTarget: "venue-name" }
  ] },
  { id: "invitation", label: "Formal invitation", previewTarget: "invitation", fields: [
    { path: "invitation.intro", label: "Intro text", type: "text", maxLength: 80, previewTarget: "invitation-intro" },
    { path: "invitation.groomFamily", label: "Groom family", type: "text", maxLength: 120, previewTarget: "families" },
    { path: "couple.groomName", label: "Groom name", type: "text", maxLength: 40, previewTarget: "formal-names" },
    { path: "invitation.brideFamily", label: "Bride family", type: "text", maxLength: 120, previewTarget: "families" },
    { path: "couple.brideName", label: "Bride name", type: "text", maxLength: 40, previewTarget: "formal-names" },
    { path: "invitation.message", label: "Invitation message", type: "textarea", rows: 4, maxLength: 500, previewTarget: "invitation-message" },
    { path: "event.date", label: "Date", type: "text", maxLength: 50, previewTarget: "event-date" },
    { path: "event.time", label: "Time", type: "text", maxLength: 30, previewTarget: "event-time" },
    { path: "venue.name", label: "Venue", type: "text", maxLength: 120, previewTarget: "venue-name" },
    { path: "venue.address", label: "Address", type: "textarea", rows: 3, maxLength: 240, previewTarget: "venue-address" },
    { path: "invitation.hashtag", label: "Hashtag", type: "text", maxLength: 50, previewTarget: "hashtag" }
  ] },
  { id: "couplePhoto", label: "Couple photo", previewTarget: "couple-photo", fields: [
    { path: "couplePhoto", label: "Couple photo", type: "image", previewTarget: "couple-photo" }
  ] },
  { id: "venue", label: "When & where", previewTarget: "venue", fields: [
    { path: "venue.name", label: "Venue name", type: "text", maxLength: 120, previewTarget: "venue-name" },
    { path: "venue.address", label: "Address", type: "textarea", rows: 3, maxLength: 240, previewTarget: "venue-address" },
    { path: "venue.mapUrl", label: "Map URL", type: "url", previewTarget: "venue-map" },
    { path: "event.date", label: "Date", type: "text", maxLength: 50, previewTarget: "event-date" },
    { path: "event.time", label: "Time", type: "text", maxLength: 30, previewTarget: "event-time" }
  ] },
  { id: "gallery", label: "Gallery", previewTarget: "gallery", fields: [
    { path: "gallery.0", label: "Gallery image one", type: "image", previewTarget: "gallery" },
    { path: "gallery.1", label: "Gallery image two", type: "image", previewTarget: "gallery" },
    { path: "gallery.2", label: "Gallery image three", type: "image", previewTarget: "gallery" }
  ] },
  { id: "video", label: "Save the date video", previewTarget: "video", fields: [
    { path: "video.enabled", label: "Show video", type: "checkbox", description: "Show the save-the-date video", previewTarget: "video" },
    { path: "video.url", label: "YouTube URL", type: "url", maxLength: 240, previewTarget: "video" }
  ] },
  { id: "closing", label: "Closing", previewTarget: "closing", fields: [
    { path: "closing.heading", label: "Closing heading", type: "text", maxLength: 60, previewTarget: "closing" },
    { path: "closing.message", label: "Closing message", type: "textarea", rows: 3, maxLength: 240, previewTarget: "closing" },
    { path: "closing.finalLine", label: "Final line", type: "text", maxLength: 120, previewTarget: "closing" }
  ] },
  { id: "sections", label: "Sections", previewTarget: "sections", fields: [
    { path: "sections.showGallery", label: "Gallery", type: "checkbox", description: "Show the gallery", previewTarget: "sections" },
    { path: "sections.showVideo", label: "Video", type: "checkbox", description: "Show the save-the-date video", previewTarget: "sections" }
  ] }
];

export default editorConfig;
