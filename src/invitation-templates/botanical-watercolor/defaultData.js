const defaultData = {
  couple: {
    primary: "Akanksha",
    secondary: "Kaustubh",
    monogram: "A&K",
    primaryRole: "Daughter of Anjali & Ramesh Sharma",
    secondaryRole: "Son of Meera & Sanjay Rao"
  },
  message: "Together with our families, we invite you to celebrate the beginning of our forever.",
  date: {
    label: "A celebration of love",
    day: "Wednesday, 07 January 2027",
    time: "6:30 PM onwards"
  },
  events: [
    {
      title: "Wedding Ceremony",
      date: "Wednesday, 07 January 2027",
      time: "6:30 PM onwards",
      venue: "The Garden Courtyard",
      note: "A joyful evening of vows, music, and blessings."
    }
  ],
  venues: [
    {
      name: "The Garden Courtyard",
      address: "17 Ashoka Grove, Alibaug, Maharashtra 402201",
      mapUrl: "https://maps.google.com/?q=Alibaug+Maharashtra"
    }
  ],
  gallery: [
    { src: "/images/invitations/first-bloom.svg", alt: "Watercolor floral wedding artwork" },
    { src: "/images/invitations/saffron-vows.svg", alt: "Warm botanical wedding artwork" },
    { src: "/images/invitations/moonlit-promise.svg", alt: "Romantic evening wedding artwork" }
  ],
  closingMessage: "We can't wait to celebrate with you.",
  theme: {
    background: "#f5f0df",
    surface: "#fbf8ec",
    text: "#2d3b2b",
    muted: "#68705b",
    accent: "#b94f3d",
    border: "#c6c5a7",
    headingFont: "Georgia, 'Times New Roman', serif",
    bodyFont: "Arial, sans-serif",
    typography: {
      coupleNames: { size: 32 },
      invitationMessage: { size: 18 },
      eventTitle: { size: 34 },
      dateTime: { size: 17 },
      familyNames: { size: 16 },
      venueName: { size: 42 },
      venueAddress: { size: 15 },
      closingMessage: { size: 18 }
    }
  },
  sections: { showGallery: true, showSchedule: true, showContacts: false }
};

export default defaultData;
