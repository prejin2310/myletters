/* global URL */
import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/server/firebaseAdmin";
import { createOrderForInvitation } from "@/lib/server/payments/orders";
export async function POST(request) { try { const user = await requireAuthenticatedUser(request); const body = await request.json(); if (!body?.invitationId || body.amount !== undefined || body.price !== undefined) return NextResponse.json({ error: "Invalid payment request." }, { status: 400 }); return NextResponse.json(await createOrderForInvitation({ invitationId: body.invitationId, uid: user.uid, origin: new URL(request.url).origin })); } catch (error) { const status = error.code === "forbidden" ? 403 : error.code === "customer-details-required" ? 422 : error.message === "Missing Firebase bearer token." ? 401 : 400; return NextResponse.json({ error: status >= 500 ? "We couldn't start the payment." : error.message }, { status }); } }
