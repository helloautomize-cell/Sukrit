import { NextResponse } from "next/server";
import { buildLead, forwardLead, leadFromForm, leadSchema } from "@/lib/leads";

export const dynamic = "force-dynamic";

// Lead forms that go to the clinic's Google Sheet and inbox (ad landing pages), not WhatsApp.
export async function POST(request: Request) {
  const isJson = (request.headers.get("content-type") || "").includes("application/json");
  let raw: Record<string, unknown> = {};
  try {
    raw = isJson
      ? ((await request.json()) as Record<string, unknown>)
      : leadFromForm(await request.formData());
  } catch {
    return NextResponse.json({ ok: false, error: "Bad request" }, { status: 400 });
  }
  const thanks = new URL("/lp/thank-you/", request.url);
  if (String(raw.company || "").trim()) {
    return isJson ? NextResponse.json({ ok: true }) : NextResponse.redirect(thanks, 303);
  }
  const parsed = leadSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Please add your name and a valid mobile number." },
      { status: 400 },
    );
  }
  const lead = buildLead(parsed.data, request);
  const sent = await forwardLead(lead);
  // The lead is in the server log even if forwarding failed, so the visitor still gets the thank-you page.
  return isJson ? NextResponse.json({ ok: true, sent }) : NextResponse.redirect(thanks, 303);
}
