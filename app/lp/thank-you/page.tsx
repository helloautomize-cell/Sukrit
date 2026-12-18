import type { Metadata } from "next";
import Link from "next/link";
import { PhoneIcon, WhatsAppIcon } from "@/components/icons";
import { ThankYouEvents } from "@/components/thank-you-events";
import { site, telHref, whatsappBaseUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "Thank You | OptraCare" },
  description: "We have your request. A physiotherapist from OptraCare will call you back soon.",
  robots: { index: false, follow: false },
  alternates: { canonical: `https://${site.domain}/lp/thank-you/` },
};

const steps = [
  ["We call you", "A physiotherapist calls you back, usually within 2 hours during clinic time."],
  ["We find a time", "We suggest a slot that suits you. Your first visit takes about 45 minutes."],
  ["You save 25%", "Mention the offer when you book to get 25% off your 1st session."],
] as const;

export default function ThankYouPage() {
  const message = encodeURIComponent(
    "Hello OptraCare, I just requested a call back on your website.",
  );
  return (
    <main id="top">
      <ThankYouEvents />
      <section className="nf ty">
        <svg className="ty-tick" viewBox="0 0 96 96" aria-hidden="true">
          <circle cx="48" cy="48" r="44" />
          <path d="M28 49l13 13 27-29" />
        </svg>
        <h1>
          Thank you. <em className="sf">We have your request.</em>
        </h1>
        <p>
          A physiotherapist from OptraCare will call you back soon, so please keep your phone
          close.
        </p>
        <ol className="ty-steps">
          {steps.map(([title, text], index) => (
            <li key={title}>
              <small>0{index + 1}</small>
              <b>{title}</b>
              <span>{text}</span>
            </li>
          ))}
        </ol>
        <div className="nf-acts">
          <a href={telHref}>
            <PhoneIcon />
            Call now: {site.contact.phoneDisplay}
          </a>
          <a
            className="nf-home"
            href={`${whatsappBaseUrl}?text=${message}`}
            target="_blank"
            rel="noopener"
          >
            <WhatsAppIcon />
            Message us on WhatsApp
          </a>
        </div>
        <p className="ty-addr">
          OptraCare Ortho Sports Clinic, 80 Feet Road, Koramangala, above RBL Bank.{" "}
          <Link prefetch={false} href="/">
            Visit our website
          </Link>
        </p>
      </section>
    </main>
  );
}
