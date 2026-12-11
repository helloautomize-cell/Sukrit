import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type KrayaLead = {
  lead_id?: string | number;
  name?: string;
  phone?: string;
  email?: string;
  notes?: string;
  stage?: string;
  pipeline?: string;
  event_type?: string;
  [key: string]: unknown;
};

function digest(value: string) {
  return createHash("sha256").update(value).digest();
}

function secretMatches(received: string | null) {
  const expected = process.env.KRAYA_WEBHOOK_SECRET;
  if (!expected || !received) return false;
  return timingSafeEqual(digest(received.trim()), digest(expected));
}

async function forward(lead: KrayaLead) {
  const target = process.env.KRAYA_LEAD_FORWARD_URL;
  if (!target) return;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15_000);
  try {
    await fetch(target, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ source: "kraya", received_at: new Date().toISOString(), ...lead }),
      signal: controller.signal,
    });
  } catch (error) {
    console.error("kraya-webhook: forward failed", error instanceof Error ? error.message : error);
  } finally {
    clearTimeout(timer);
  }
}

export async function POST(request: Request) {
  if (!process.env.KRAYA_WEBHOOK_SECRET) {
    console.error("kraya-webhook: KRAYA_WEBHOOK_SECRET is not set");
    return NextResponse.json({ ok: false, error: "Webhook is not configured." }, { status: 503 });
  }
  if (!secretMatches(request.headers.get("x-kraya-webhook-secret"))) {
    return NextResponse.json({ ok: false, error: "Invalid webhook secret." }, { status: 401 });
  }

  let lead: KrayaLead;
  try {
    const body = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("not an object");
    lead = body as KrayaLead;
  } catch {
    return NextResponse.json({ ok: false, error: "Body must be a JSON object." }, { status: 400 });
  }

  const eventType = lead.event_type === "update" ? "update" : "create";
  console.info(
    "kraya-webhook:",
    JSON.stringify({
      lead_id: lead.lead_id ?? null,
      event_type: eventType,
      stage: lead.stage ?? null,
      pipeline: lead.pipeline ?? null,
    }),
  );

  await forward(lead);

  return NextResponse.json({ ok: true, lead_id: lead.lead_id ?? null, event_type: eventType });
}

export function GET() {
  return NextResponse.json({ ok: true, service: "kraya-webhook" });
}
