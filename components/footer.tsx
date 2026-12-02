import Image from "next/image";
import Link from "next/link";
import { site, telHref } from "@/lib/site";

const spineLinks = [
  ["Back pain", "/back-pain/"],
  ["Neck pain", "/neck-pain/"],
  ["Sciatica", "/sciatica/"],
  ["Slipped disc", "/slipped-disc/"],
  ["Frozen shoulder", "/frozen-shoulder/"],
] as const;

const sportsLinks = [
  ["Knee and ACL rehab", "/acl-knee-injuries/"],
  ["Shoulder injuries", "/shoulder-injuries/"],
  ["Running injuries", "/running-injuries/"],
  ["Ankle sprain", "/ankle-sprain/"],
  ["Strength and conditioning", "/strength-and-conditioning/"],
] as const;

const patientLinks = [
  ["Book a visit", "/visit/"],
  ["Home physiotherapy", "/home-physiotherapy/"],
  ["Patient guide", "/patient-guide/"],
  ["Patient answers", "/answers/"],
  ["Treatments", "/treatments/"],
  ["Cookie settings", "#cookie-settings"],
] as const;

const legalLinks = [
  ["Privacy", "/privacy-policy/"],
  ["Terms", "/terms-of-use/"],
  ["Medical disclaimer", "/medical-disclaimer/"],
  ["Editorial policy", "/editorial-policy/"],
  ["Patient rights", "/patient-rights/"],
  ["Cancellations", "/appointments-cancellations/"],
  ["Accessibility", "/accessibility/"],
] as const;

export function Footer() {
  return (
    <footer className="site">
      <div className="in">
        <div className="f-word" data-word="OptraCare" aria-hidden="true" />
        <div className="f-grid">
          <div className="f-brand">
            <Image
              src="/brand/optracare-logo-white.svg"
              alt="OptraCare Ortho Sports Clinic"
              width={2560}
              height={897}
            />
            <p style={{ fontSize: ".95rem" }}>
              {site.address.full}.{" "}
              <a href={site.maps.googleBusinessUrl} target="_blank" rel="noopener">
                Open in Google Maps
              </a>
            </p>
            <p style={{ fontSize: ".95rem" }}>{site.hoursDisplay}</p>
            <p style={{ fontSize: ".95rem" }}>
              <a href={telHref}>{site.contact.phoneDisplay}</a>
            </p>
          </div>
          <div>
            <p className="f-h">Spine &amp; Joint</p>
            <ul>
              {spineLinks.map(([label, href]) => (
                <li key={href}>
                  <Link prefetch={false} href={href}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="f-h">Sports</p>
            <ul>
              {sportsLinks.map(([label, href]) => (
                <li key={href}>
                  <Link prefetch={false} href={href}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="f-h">Patients</p>
            <ul>
              {patientLinks.map(([label, href]) => (
                <li key={href}>
                  <Link
                    prefetch={false}
                    href={href}
                    {...(label === "Cookie settings" ? { "data-cookie-settings": true } : {})}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <nav className="f-legal" aria-label="Legal">
          {legalLinks.map(([label, href]) => (
            <Link prefetch={false} key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="f-bottom">
          <span>
            © 2026 OptraCare Ortho Sports Clinic. Information on this site is for education and does
            not replace an examination.
          </span>
          <span>
            {site.agencyCredit.beforeLink}
            <a href={site.agencyCredit.href} target="_blank" rel="noopener">
              {site.agencyCredit.name}
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
