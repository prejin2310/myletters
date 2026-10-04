const defaultData = {
  opening: {
    line: "A celebration awaits",
    symbol: { type: "ganapathy", customMedia: null }
  },
  couple: {
    groomName: "Aarav Menon",
    brideName: "Ananya Iyer",
    connector: "weds"
  },
  invitation: {
    intro: "Together with their families",
    groomFamily: "Son of Lakshmi & Ravi Menon",
    brideFamily: "Daughter of Saroja & V. Iyer",
    message: "request the pleasure of your company as they begin their forever."
  },
  event: { date: "2028-12-21", time: "18:30" },
  venue: {
    name: "The Heritage Courtyard",
    address: "12 Lakeview Road, Alappuzha, Kerala 688001",
    mapUrl: "https://maps.google.com/?q=Alappuzha+Kerala"
  },
  couplePhoto: { src: "/images/invitations/first-bloom.svg", alt: "A couple surrounded by warm floral light" },
  gallery: [
    { src: "/images/invitations/first-bloom.svg", alt: "A quiet beginning" },
    { src: "/images/invitations/saffron-vows.svg", alt: "A shared promise" },
    { src: "/images/invitations/moonlit-promise.svg", alt: "An evening memory" }
  ],
  video: { enabled: false, url: "" },
  closing: { message: "We can't wait to celebrate with you." },
  music: { enabled: false, url: "" }
};

export default defaultData;
