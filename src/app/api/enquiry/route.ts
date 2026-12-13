import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export const runtime = "nodejs";

// --- helpers -----------------------------------------------------------

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// Simple per-IP rate limit (5 briefs / 10 min). Resets when the server restarts;
// swap for Upstash/Redis if you need it to be shared across instances.
const hits = new Map<string, number[]>();
function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

const SERVICES = ["Websites & apps", "AI & automation", "Custom software"];

// --- handler -----------------------------------------------------------

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json({ error: "Too many requests. Please try again in a few minutes." }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: bots fill hidden fields. Pretend success, send nothing.
  if (clean(body.company, 200)) return NextResponse.json({ ok: true });

  const name = clean(body.name, 80) || "Not given";
  const contact = clean(body.contact, 120);
  const idea = clean(body.idea, 2000) || "No details yet — wants a call.";
  const service = SERVICES.includes(String(body.service)) ? String(body.service) : "Not sure yet";

  if (!contact) {
    return NextResponse.json({ error: "Please add an email or WhatsApp number." }, { status: 400 });
  }
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
  const digits = contact.replace(/\D/g, "");
  if (!isEmail && digits.length < 8) {
    return NextResponse.json({ error: "That doesn't look like an email or phone number." }, { status: 400 });
  }

  const { SMTP_USER, SMTP_PASS, NOTIFY_EMAIL } = process.env;
  if (!SMTP_USER || !SMTP_PASS) {
    console.error("Enquiry API: SMTP_USER / SMTP_PASS are not set.");
    return NextResponse.json({ error: "Our form is offline right now." }, { status: 503 });
  }

  const h = {
    name: escapeHtml(name),
    contact: escapeHtml(contact),
    idea: escapeHtml(idea),
    service: escapeHtml(service),
  };
  const replyLink = isEmail
    ? `mailto:${encodeURIComponent(contact)}`
    : `https://wa.me/${digits}`;

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: SMTP_USER, pass: SMTP_PASS.replace(/\s+/g, "") },
      connectionTimeout: 8000,
      socketTimeout: 8000,
    });

    await transporter.sendMail({
      from: `"StackBros Website" <${SMTP_USER}>`,
      to: NOTIFY_EMAIL || SMTP_USER,
      replyTo: isEmail ? contact : undefined,
      subject: `New project brief: ${name.replace(/[\r\n]/g, " ")} — ${service}`,
      text: `Name: ${name}\nContact: ${contact}\nService: ${service}\n\n${idea}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;background:#031A2C;color:#F5EBDF;border-radius:12px;padding:28px">
          <p style="margin:0;color:#C19E7B;font-size:12px;letter-spacing:.2em;text-transform:uppercase">New project brief</p>
          <h1 style="margin:8px 0 20px;font-size:24px">${h.name}</h1>
          <div style="background:#F5EBDF;color:#031A2C;border-radius:8px;padding:20px">
            <p style="margin:0 0 8px"><b>Contact:</b> ${h.contact}</p>
            <p style="margin:0 0 8px"><b>Service:</b> ${h.service}</p>
            <p style="margin:16px 0 0;white-space:pre-wrap;line-height:1.6">${h.idea}</p>
          </div>
          <p style="margin-top:20px"><a href="${replyLink}" style="background:#C19E7B;color:#031A2C;padding:12px 20px;border-radius:6px;text-decoration:none;font-weight:bold">Reply to ${h.name}</a></p>
        </div>`,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Enquiry API: email failed", err);
    return NextResponse.json({ error: "We couldn't send your brief just now." }, { status: 502 });
  }
}
