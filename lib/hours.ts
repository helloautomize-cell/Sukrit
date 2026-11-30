import { site } from "@/lib/site";

function minutes(value: string) {
  const [hours, mins] = value.split(":").map(Number);
  return hours * 60 + mins;
}

function formatTime(value: string) {
  const [hourText, minuteText] = value.split(":");
  const hour = Number(hourText);
  const minute = Number(minuteText);
  const suffix = hour >= 12 ? "pm" : "am";
  const twelve = hour % 12 || 12;
  return minute ? `${twelve}:${String(minute).padStart(2, "0")} ${suffix}` : `${twelve} ${suffix}`;
}

export function clinicOpenStatus(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const weekday = parts.find((part) => part.type === "weekday")?.value || "Monday";
  const hour = Number(parts.find((part) => part.type === "hour")?.value || 0);
  const minute = Number(parts.find((part) => part.type === "minute")?.value || 0);
  const current = hour * 60 + minute;
  const today = site.hours.find((day) => day.day === weekday) || site.hours[0];

  if (today.closed || !today.opens || !today.closes) {
    return { open: false, label: "Closed today" };
  }
  if (current < minutes(today.opens)) {
    return { open: false, label: `Opens today at ${formatTime(today.opens)}` };
  }
  if (current >= minutes(today.closes)) {
    return { open: false, label: "Closed now" };
  }
  return { open: true, label: `Open now, until ${formatTime(today.closes)}` };
}
