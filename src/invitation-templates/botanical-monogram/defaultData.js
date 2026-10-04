const defaultData = {
  opening: { blessing: { type: "text", text: "With grateful hearts", customMedia: null }, initialOrder: "primary-first" },
  couple: { primary: "Eliana Rose", secondary: "Theo James", connector: "&" },
  invitation: {
    message: "With great joy and grateful hearts, together with our families, we invite you to share in the celebration of our love as we unite in marriage.",
    primaryFamily: "Daughter of Mara & Julian Vale", secondaryFamily: "Son of Celeste & Rowan Hart", subtitle: "We have the honour of inviting you to our wedding"
  },
  event: { date: "2028-05-19", time: "16:30", endTime: "18:00", label: "Wedding ceremony", showCountdown: true },
  venue: { name: "Willowmere House", address: "24 Garden Lane, Fernbrook, Kerala 682301", mapUrl: "https://maps.google.com/?q=Kerala", mapMode: "button", showCalendar: true },
  couplePhoto: { src: "/images/invitations/img3.webp", alt: "The couple beneath soft garden light", position: { x: 0, y: 0, zoom: 1 } },
  memoryPhoto: { src: "/images/invitations/img1.webp", alt: "A shared wedding-day moment", position: { x: 0, y: 0, zoom: 1 } },
  gallery: [{ src: "/images/invitations/img3.webp", alt: "A quiet beginning" }, { src: "/images/invitations/img2.webp", alt: "A shared promise" }, { src: "/images/invitations/img1.webp", alt: "An evening memory" }],
  video: { enabled: false, url: "" },
  music: { enabled: false, url: "" },
  sections: { showGallery: true },
  closing: { message: "Thank you for being part of our beginning.", hashtag: "#ElianaAndTheo" }
};

export default defaultData;
