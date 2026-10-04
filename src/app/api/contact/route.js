import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getFirebaseAdminFirestore } from "@/lib/server/firebaseAdmin";

const topics = new Set(["general", "custom-design", "privacy"]);

export async function POST(request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new globalThis.URL(request.url).origin) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });

  try {
    const raw = await request.text();
    if (raw.length > 10000) return NextResponse.json({ error: "Message is too long." }, { status: 413 });
    const body = JSON.parse(raw);
    if (body.website) return NextResponse.json({ ok: true }, { status: 201 });

    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const message = String(body.message || "").trim();
    const topic = String(body.topic || "general");
    if (name.length < 2 || name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || message.length < 10 || message.length > 3000 || !topics.has(topic)) {
      return NextResponse.json({ error: "Please check your name, email, and message." }, { status: 400 });
    }

    await getFirebaseAdminFirestore().collection("contactRequests").add({ name, email, topic, message, status: "new", createdAt: FieldValue.serverTimestamp() });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "We couldn't send your message. Please try again." }, { status: 500 });
  }
}
