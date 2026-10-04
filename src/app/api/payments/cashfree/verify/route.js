import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/server/firebaseAdmin";
import { verifyAndProcessOrder } from "@/lib/server/payments/orders";
export async function POST(request) { try { const user = await requireAuthenticatedUser(request); const { orderId } = await request.json(); if (!orderId) return NextResponse.json({ error: "Order is required." }, { status: 400 }); return NextResponse.json(await verifyAndProcessOrder(orderId, user.uid)); } catch (error) { return NextResponse.json({ error: error.code === "forbidden" ? "Order is unavailable." : "We couldn't confirm the payment." }, { status: error.code === "forbidden" ? 403 : 400 }); } }
