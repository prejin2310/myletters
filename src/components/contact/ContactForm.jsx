"use client";

import { useState } from "react";
import Link from "next/link";

export default function ContactForm({ initialTopic = "general" }) {
  const [topic, setTopic] = useState(["general", "custom-design", "privacy"].includes(initialTopic) ? initialTopic : "general");
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setStatus("sending");
    setError("");
    const form = new globalThis.FormData(formElement);
    try {
      const response = await globalThis.fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(Object.fromEntries(form.entries())) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to send your message.");
      setStatus("sent");
      formElement.reset();
    } catch (requestError) {
      setError(requestError.message || "Unable to send your message.");
      setStatus("idle");
    }
  }

  if (status === "sent") return <div className="contact-success" role="status"><span>Message received</span><h2>Thanks for getting in touch.</h2><p>We have your message and will review it. You can send another whenever you like.</p><button type="button" onClick={() => setStatus("idle")}>Send another message</button></div>;

  return <form onSubmit={submit} className="contact-form"><label>Name<input name="name" type="text" autoComplete="name" required minLength={2} maxLength={100} placeholder="Your name" /></label><label>Email<input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" /></label><label>What can we help with?<select name="topic" value={topic} onChange={(event) => setTopic(event.target.value)}><option value="general">General question</option><option value="custom-design">A custom invitation</option><option value="privacy">Privacy or data request</option></select></label><label>Your message<textarea name="message" required minLength={10} maxLength={3000} rows={6} placeholder={topic === "custom-design" ? "Tell us about your celebration, ideas, and any design feedback…" : "Tell us what you have in mind…"} /></label><div className="contact-honeypot" aria-hidden="true"><label>Website<input name="website" type="text" tabIndex={-1} autoComplete="off" /></label></div><p className="contact-privacy-note">We use these details to respond to your request. See our <Link href="/privacy-policy">privacy policy</Link>.</p>{error ? <p className="contact-error" role="alert">{error}</p> : null}<button type="submit" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send message"}</button></form>;
}
