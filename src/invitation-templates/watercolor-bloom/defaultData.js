const defaultData = {
  opening: { logo: null, heading: "You are warmly invited", smallText: "TO CELEBRATE THE WEDDING OF" },
  couple: { groomName: "Aarav", brideName: "Anaya", connector: "and" },
  invitation: { intro: "Together with their families", groomFamily: "Son of Radha & Nikhil Rao", brideFamily: "Daughter of Meera & Arvind Nair", message: "request the pleasure of your company as they begin their forever.", hashtag: "#AaravAndAnaya" },
  event: { date: "2028-11-18", time: "17:30", reception: "Reception · 7:30 PM" },
  venue: { name: "The Rosewood Estate", address: "18 Garden Lane, Kochi, Kerala 682001", mapUrl: "https://maps.google.com/?q=Kochi+Kerala", ceremonyLabel: "Ceremony" },
  couplePhoto: { src: "/images/invitations/samplePic1.webp", alt: "The couple" },
  secondPhoto: { src: "/images/invitations/img1.webp", alt: "A shared moment" },
  gallery: [{ src: "/images/invitations/samplePic1.webp", alt: "A promise" }, { src: "/images/invitations/img1.webp", alt: "A memory" }, { src: "/images/invitations/img2.webp", alt: "A beginning" }],
  video: { enabled: false, url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
  sections: { showGallery: true, showVideo: false },
  closing: { heading: "With love", message: "Your presence will make our celebration complete.", finalLine: "18 November 2028" },
  theme: { headingFont: "Georgia, 'Times New Roman', serif", bodyFont: "Arial, sans-serif" }
};
export default defaultData;
