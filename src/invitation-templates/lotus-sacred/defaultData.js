const defaultData = {
  opening: {
    logo: { src: "/templates/lotus-sacred/ganapathy.svg", alt: "Decorative Ganapathy line artwork" },
    heading: "Wedding Invitation"
  },
  couple: {
    groomName: "Arjun Menon",
    brideName: "Meera Iyer",
    connector: "weds"
  },
  invitation: {
    intro: "Together with their families",
    groomFamily: "Son of Lakshmi & Ravi Menon",
    brideFamily: "Daughter of Saroja & V. Iyer",
    message: "With joyful hearts, we invite you to witness our vows and share the beginning of our forever.",
    hashtag: "#ArjunAndMeera"
  },
  event: {
    date: "2028-12-21",
    time: "18:30"
  },
  venue: {
    name: "The Lotus Courtyard",
    address: "12 Lakeview Road, Alappuzha, Kerala 688001",
    mapUrl: "https://maps.google.com/?q=Alappuzha+Kerala"
  },
  couplePhoto: { src: "/images/invitations/samplePic1.webp", alt: "A couple surrounded by warm floral light" },
  gallery: [
    { src: "/images/invitations/samplePic1.webp", alt: "A quiet beginning" },
    { src: "/images/invitations/samplePic1.webp", alt: "A shared promise" },
    { src: "/images/invitations/samplePic1.webp", alt: "An evening memory" }
  ],
  video: { enabled: false, url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
  sections: { showGallery: true, showVideo: false },
  closing: {
    heading: "With love",
    message: "We can't wait to celebrate with you.",
    finalLine: "Save the evening for us."
  },
  theme: {
    headingFont: "Georgia, 'Times New Roman', serif",
    bodyFont: "Arial, sans-serif"
  }
};

export default defaultData;
