import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { WhatsAppIcon } from "@/components/icons";
import { whatsappBaseUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "Page Not Found | OptraCare" },
  description: "This page could not be found.",
  alternates: { canonical: "https://optracare.com/404/" },
  robots: { index: false, follow: false },
};

const chips = [
  ["Back pain", "/back-pain/", ""],
  ["Neck pain", "/neck-pain/", ""],
  ["Sciatica, leg pain", "/sciatica/", ""],
  ["Shoulder or knee", "/spine-and-joint-care/", ""],
  ["Sports injury", "/sports-physiotherapy/", "g"],
  ["After surgery", "/post-surgery-rehab/", "g"],
  ["Can't travel", "/home-physiotherapy/", "g"],
] as const;

const tips = [
  [
    "All treatments",
    "Nine ways we help, explained simply",
    "/treatments/",
    "/images/treat-manual-therapy-768.webp",
  ],
  ["Visit the clinic", "80 Feet Road, above RBL Bank", "/visit/", "/images/b2-02.webp"],
  ["Meet the team", "The people who will treat you", "/team/", "/images/team-group.webp"],
] as const;

export default function NotFound() {
  const message = encodeURIComponent(
    "Hello OptraCare, I cannot find a page on your website. Can you help me?",
  );
  return (
    <main id="top">
      <section className="nf">
        <Breadcrumbs items={[{ label: "Page not found" }]} />
        <svg className="nf-art" viewBox="0 0 560 240" role="img" aria-label="404">
          <text x="0" y="200">
            4
          </text>
          <text x="378" y="200">
            4
          </text>
          <ellipse className="nf-sh" cx="280" cy="214" rx="64" ry="9" fill="#000" />
          <g className="nf-ball">
            <circle cx="280" cy="140" r="72" fill="#5FE07A" />
            <path
              d="M212 128c40 14 96 14 136 0M222 172c34-12 82-12 116 0"
              fill="none"
              stroke="#0A2A5E"
              strokeWidth="5"
              strokeLinecap="round"
              opacity=".35"
            />
            <circle cx="256" cy="112" r="14" fill="#fff" opacity=".45" />
          </g>
        </svg>
        <h1>
          This page pulled <em className="sf">a muscle.</em>
        </h1>
        <p>
          The link may be old, or the page has moved. Tell us what hurts and we will take you
          straight to the right place.
        </p>
        <div className="nf-q">
          <b>Where does it hurt?</b>
          <div className="nf-chips">
            {chips.map(([label, href, tone]) => (
              <Link prefetch={false} href={href} key={label}>
                <i className={tone} aria-hidden="true" />
                {label}
              </Link>
            ))}
          </div>
        </div>
        <div className="nf-acts">
          <a href={`${whatsappBaseUrl}?text=${message}`} target="_blank" rel="noopener">
            <WhatsAppIcon />
            Ask us on WhatsApp
          </a>
          <Link prefetch={false} className="nf-home" href="/">
            Back to home
          </Link>
        </div>
      </section>
      <section className="nf-tip" aria-label="Helpful pages">
        {tips.map(([title, text, href, image]) => (
          <Link prefetch={false} href={href} key={href}>
            <Image
              src={image}
              alt=""
              width={420}
              height={260}
              sizes="(max-width: 800px) 100vw, 33vw"
            />
            <b>{title}</b>
            <small>{text}</small>
          </Link>
        ))}
      </section>
    </main>
  );
}
