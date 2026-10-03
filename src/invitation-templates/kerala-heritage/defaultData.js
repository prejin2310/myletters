const defaultData = {
  hosts: ["The Nair Family", "The Menon Family"],
  couple: {
    primary: "Devika",
    secondary: "Arjun",
    primaryRole: "Daughter of Lakshmi & Ravi Nair",
    secondaryRole: "Son of Meera & Suresh Menon",
    primaryPhoto: "/images/invitations/first-bloom.svg",
    secondaryPhoto: "/images/invitations/moonlit-promise.svg"
  },
  message: "With the blessings of our families, we invite you to share in the joy of our union and the beginning of a beautiful new chapter.",
  date: {
    label: "A celebration of love",
    day: "Sunday, 14 February 2027",
    time: "11:00 AM onwards"
  },
  events: [
    { title: "Sangeeth & Welcome", date: "Saturday, 13 February", time: "6:30 PM", venue: "Nalukettu Courtyard", note: "An evening of music, lamps, and family." },
    { title: "Muhurtham", date: "Sunday, 14 February", time: "11:00 AM", venue: "The Heritage Hall", note: "The sacred ceremony beneath the flower canopy." },
    { title: "Sadya & Celebration", date: "Sunday, 14 February", time: "1:00 PM", venue: "The Banana Grove", note: "A traditional feast shared with our dearest ones." }
  ],
  venues: [
    { name: "The Heritage Hall", address: "Kumarakom Lake Road, Kottayam, Kerala 686563", mapUrl: "https://maps.google.com/?q=Kumarakom+Lake+Road+Kottayam+Kerala" }
  ],
  gallery: [
    { src: "/images/invitations/saffron-vows.svg", alt: "Saffron flowers and wedding lamps" },
    { src: "/images/invitations/moonlit-promise.svg", alt: "Moonlit botanical wedding artwork" },
    { src: "/images/invitations/first-bloom.svg", alt: "Soft floral wedding artwork" }
  ],
  contacts: [
    { name: "Lakshmi Nair", label: "Family contact", phone: "+91 98470 12345" },
    { name: "Suresh Menon", label: "Venue assistance", phone: "+91 98471 23456" }
  ],
  music: null,
  sections: {
    showGallery: true,
    showSchedule: true,
    showContacts: true
  },
  theme: {
    background: "#f6f0df",
    surface: "#fffdf5",
    text: "#173f37",
    muted: "#60766a",
    accent: "#b28a3b",
    border: "#d9cda9",
    headingFont: "Georgia, 'Times New Roman', serif",
    bodyFont: "Arial, sans-serif"
  }
};

export default defaultData;
