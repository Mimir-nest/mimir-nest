import { NextResponse } from "next/server";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
// shortcut: per-instance memory; serverless instances each keep their own counts. Use a shared store for a hard limit.
const hits = new Map();

function tooMany(ip) {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const rec = hits.get(ip);
  if (!rec || now > rec.reset) {
    hits.set(ip, { count: 1, reset: now + WINDOW_MS });
    return false;
  }
  rec.count += 1;
  return rec.count > MAX_PER_WINDOW;
}

const clip = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");

export async function POST(request) {
  try {
    const accessKey = process.env.WEB3FORMS_ACCESS_KEY;
    if (!accessKey) {
      return NextResponse.json({ success: false, message: "Form is not configured." }, { status: 503 });
    }

    const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
    if (tooMany(ip)) {
      return NextResponse.json(
        { success: false, message: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const name = clip(body?.name, 100);
    const email = clip(body?.email, 254).toLowerCase();
    const github = clip(body?.github, 100);
    const note = clip(body?.note, 500);

    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    // The message is built here; callers cannot choose what lands in the inbox.
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: accessKey,
        name: name || "Mimir Candidate",
        email,
        message: `Mimir Interview Early Access Application\nName: ${name || "N/A"}\nEmail: ${email}\nGitHub: ${github || "N/A"}\nTimestamp: ${new Date().toISOString()}`,
      }),
    });

    if (!res.ok) {
      return NextResponse.json({ success: false, message: "Could not submit the form." }, { status: 502 });
    }
    return NextResponse.json({ success: true, message: "Application received." });
  } catch {
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}
