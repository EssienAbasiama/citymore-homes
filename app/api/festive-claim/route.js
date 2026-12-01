import { NextResponse } from "next/server";
import { Resend } from "resend";
import { TICKET_CODE } from "@/lib/festive";

const resend = new Resend(process.env.RESEND_API_KEY);

const TO_EMAIL = process.env.CONTACT_TO_EMAIL || "hello@citymorehomes.com";
const FROM_EMAIL =
  process.env.CONTACT_FROM_EMAIL || "CITYMORE Homes <website@citymorehomes.com>";

// NUBAN: every Nigerian bank account number is exactly ten digits.
const ACCOUNT_RE = /^\d{10}$/;

/**
 * Best-effort rate limit: this Map lives in one server instance, so on a
 * serverless host each cold start resets it. It stops casual repeat
 * submissions, not a determined attacker — if this campaign draws abuse,
 * put a real limiter (or a captcha) in front of it.
 */
const RATE = new Map();
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 5;

function rateLimited(ip) {
  const now = Date.now();
  const hits = (RATE.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (hits.length >= MAX_PER_WINDOW) return true;
  hits.push(now);
  RATE.set(ip, hits);
  if (RATE.size > 5000) RATE.clear(); // crude ceiling so this can't grow forever
  return false;
}

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";

  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many submissions. Please try again later." },
      { status: 429 },
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const { bank, accountNumber, beneficiary, code, company } = body || {};

  // Honeypot: a real person never sees this field, so anything in it is a bot.
  // Answer 200 so the bot has no signal that it was caught.
  if (company) return NextResponse.json({ ok: true });

  if (code !== TICKET_CODE) {
    return NextResponse.json({ error: "That ticket code isn't valid." }, { status: 400 });
  }
  if (!bank?.trim() || !beneficiary?.trim() || !accountNumber?.trim()) {
    return NextResponse.json(
      { error: "Please fill in the bank, account number and account name." },
      { status: 400 },
    );
  }
  if (!ACCOUNT_RE.test(accountNumber.trim())) {
    return NextResponse.json(
      { error: "An account number is 10 digits." },
      { status: 400 },
    );
  }

  if (!process.env.RESEND_API_KEY) {
    console.error("RESEND_API_KEY is not set; cannot send festive claim email.");
    return NextResponse.json(
      { error: "This isn't configured yet. Please contact us directly." },
      { status: 503 },
    );
  }

  const when = new Date().toLocaleString("en-GB", { timeZone: "Africa/Lagos" });

  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;color:#0a0a0a;line-height:1.6">
      <h2 style="margin:0 0 4px">Golden ticket claim</h2>
      <p style="margin:0 0 20px;color:#666">Submitted ${escapeHtml(when)} (Lagos)</p>
      <table style="border-collapse:collapse">
        <tr><td style="padding:6px 16px 6px 0;color:#666">Bank</td><td><strong>${escapeHtml(bank.trim())}</strong></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#666">Account number</td><td><strong>${escapeHtml(accountNumber.trim())}</strong></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#666">Account name</td><td><strong>${escapeHtml(beneficiary.trim())}</strong></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#666">Ticket code</td><td>${escapeHtml(code)}</td></tr>
      </table>
      <p style="margin:24px 0 0;color:#666;font-size:13px">
        Confirm the account name with the bank before sending anything, and check
        this code hasn't already been paid out.
      </p>
    </div>`;

  const text = [
    `Golden ticket claim`,
    `Submitted ${when} (Lagos)`,
    ``,
    `Bank: ${bank.trim()}`,
    `Account number: ${accountNumber.trim()}`,
    `Account name: ${beneficiary.trim()}`,
    `Ticket code: ${code}`,
    ``,
    `Confirm the account name with the bank before sending anything, and check this code hasn't already been paid out.`,
  ].join("\n");

  try {
    const { error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [TO_EMAIL],
      subject: `Golden ticket claim — ${beneficiary.trim()}`,
      text,
      html,
    });

    if (error) {
      console.error("Resend send error (festive claim):", error);
      // A rejected key is a misconfiguration, not a blip: telling the visitor
      // to "try again" would have them retry forever against a wall.
      if (error.statusCode === 401 || error.statusCode === 403) {
        return NextResponse.json(
          { error: "We can't take claims right now. Please email hello@citymorehomes.com." },
          { status: 503 },
        );
      }
      return NextResponse.json(
        { error: "Couldn't send your details. Please try again." },
        { status: 502 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Festive claim route error:", err);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }
}
