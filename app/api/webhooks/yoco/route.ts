import { NextResponse } from "next/server";
import { sendSignupPaidEmail } from "@/lib/signups/email";
import { getSignup, updateSignup } from "@/lib/signups/storage";
import { verifyYocoWebhook } from "@/lib/yoco/webhook";

interface YocoEvent {
  type?: string;
  payload?: {
    amount?: number;
    currency?: string;
    metadata?: { source?: string; signupId?: string };
  };
}

/** The only place a signup becomes paid. */
export async function POST(request: Request) {
  const raw = await request.text();
  if (!verifyYocoWebhook(raw, request.headers)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const event = JSON.parse(raw) as YocoEvent;
  const { amount, currency, metadata } = event.payload ?? {};
  // The Yoco account is shared with other sites.
  if (event.type !== "payment.succeeded" || metadata?.source !== "umculo.app" || !metadata.signupId) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const signup = await getSignup(metadata.signupId);
  if (!signup || signup.status === "paid") {
    return NextResponse.json({ ok: true });
  }
  if (amount !== signup.amountCents || currency !== "ZAR") {
    console.error("Yoco amount does not match the signup", signup.id);
    return NextResponse.json({ ok: true, ignored: true });
  }

  const updated = await updateSignup(signup.id, { status: "paid" });
  if (updated) {
    const email = await sendSignupPaidEmail(updated);
    if (!email.ok) console.error("Paid signup email failed:", email.error, { signupId: updated.id });
  }
  return NextResponse.json({ ok: true });
}
