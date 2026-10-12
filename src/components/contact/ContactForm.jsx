"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ChevronDown } from "lucide-react";

const topics = [
  { value: "general", label: "General question" },
  { value: "custom-design", label: "A custom invitation" },
  { value: "privacy", label: "Privacy or data request" }
];

export default function ContactForm({ initialTopic = "general" }) {
  const [topic, setTopic] = useState(topics.some((item) => item.value === initialTopic) ? initialTopic : "general");
  const [topicOpen, setTopicOpen] = useState(false);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const selectedTopic = topics.find((item) => item.value === topic) || topics[0];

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

  return <form onSubmit={submit} className="contact-form"><label>Name<input name="name" type="text" autoComplete="name" required minLength={2} maxLength={100} placeholder="Your name" /></label><label>Email<input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" /></label><div className="contact-topic-field"><span id="contact-topic-label">What can we help with?</span><input type="hidden" name="topic" value={topic} /><div className="contact-topic-menu"><button type="button" className="contact-topic-trigger" aria-labelledby="contact-topic-label" aria-haspopup="listbox" aria-expanded={topicOpen} onClick={() => setTopicOpen((open) => !open)} onKeyDown={(event) => { if (event.key === "Escape") setTopicOpen(false); }}><span>{selectedTopic.label}</span><ChevronDown size={17} aria-hidden="true" /></button>{topicOpen ? <div className="contact-topic-options" role="listbox" aria-labelledby="contact-topic-label">{topics.map((item) => <button key={item.value} type="button" role="option" aria-selected={topic === item.value} onClick={() => { setTopic(item.value); setTopicOpen(false); }}><span>{item.label}</span>{topic === item.value ? <Check size={15} aria-hidden="true" /> : null}</button>)}</div> : null}</div></div><label>Your message<textarea name="message" required minLength={10} maxLength={3000} rows={6} placeholder={topic === "custom-design" ? "Tell us about your celebration, ideas, and any design feedback…" : "Tell us what you have in mind…"} /></label><div className="contact-honeypot" aria-hidden="true"><label>Website<input name="website" type="text" tabIndex={-1} autoComplete="off" /></label></div><p className="contact-privacy-note">We use these details to respond to your request. See our <Link href="/privacy-policy">privacy policy</Link>.</p>{error ? <p className="contact-error" role="alert">{error}</p> : null}<button type="submit" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send message"}</button></form>;
}
