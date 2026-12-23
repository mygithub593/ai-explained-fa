import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { composeEmail, type Email, type FeedbackPayload } from "@/lib/feedback-email";

const POSTMARK_ENDPOINT = "https://api.postmarkapp.com/email";
const RESEND_ENDPOINT = "https://api.resend.com/emails";

// EMAIL_PROVIDER chooses "resend" (default) or "postmark".
// Each sender returns null when its env vars (including FEEDBACK_RECIPIENT) aren't configured.
async function sendWithResend(email: Email, recipient: string): Promise<Response | null> {
  const token = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM;
  if (!token || !from) return null;

  return fetch(RESEND_ENDPOINT, {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [recipient],
      cc: [email.replyTo],
      reply_to: [email.replyTo],
      subject: email.subject,
      text: email.text,
    }),
  });
}

async function sendWithPostmark(email: Email, recipient: string): Promise<Response | null> {
  const token = process.env.POSTMARK_TOKEN;
  const from = process.env.POSTMARK_FROM;
  if (!token || !from) return null;

  return fetch(POSTMARK_ENDPOINT, {
    method: "POST",
    headers: {
      "X-Postmark-Server-Token": token,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      From: from,
      To: recipient,
      Cc: email.replyTo,
      ReplyTo: email.replyTo,
      Subject: email.subject,
      TextBody: email.text,
      MessageStream: "outbound",
    }),
  });
}

export async function POST(request: Request) {
  const recipient = process.env.FEEDBACK_RECIPIENT?.trim();
  const provider =
    process.env.EMAIL_PROVIDER === "postmark" ? "postmark" : "resend";

  let body: FeedbackPayload;
  try {
    body = (await request.json()) as FeedbackPayload;
  } catch {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 400 });
  }

  if (body.hp_referrer && body.hp_referrer.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  const referer = (await headers()).get("referer") ?? "(unknown page)";
  const composed = composeEmail(body, referer);
  if ("error" in composed) {
    return NextResponse.json({ error: composed.error }, { status: 400 });
  }

  if (!recipient) {
    return NextResponse.json(
      { error: "بخش ارسال پیام موقتاً در دسترس نیست. لطفاً بعداً دوباره تلاش کنید." },
      { status: 503 },
    );
  }

  const outgoing = composed.email;
  const sendRes =
    provider === "postmark"
      ? await sendWithPostmark(outgoing, recipient)
      : await sendWithResend(outgoing, recipient);

  if (!sendRes) {
    return NextResponse.json(
      { error: "بخش ارسال پیام موقتاً در دسترس نیست. لطفاً بعداً دوباره تلاش کنید." },
      { status: 503 },
    );
  }

  if (!sendRes.ok) {
    const detail = await sendRes.text();
    console.error(`${provider} error`, sendRes.status, detail);
    return NextResponse.json(
      { error: "ارسال پیام انجام نشد. لطفاً دوباره تلاش کنید." },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
