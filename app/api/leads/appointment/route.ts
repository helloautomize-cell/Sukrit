import { NextResponse } from "next/server";
import { appointmentMessage, parseAppointmentForm, waUrl } from "@/lib/whatsapp";

export async function POST(request: Request) {
  const formData = await request.formData();
  if (String(formData.get("company") || "").trim()) return new NextResponse(null, { status: 204 });
  const parsed = parseAppointmentForm(formData);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check the appointment details and try again." },
      { status: 400 },
    );
  }
  return NextResponse.redirect(waUrl(appointmentMessage(parsed.data)), 303);
}
