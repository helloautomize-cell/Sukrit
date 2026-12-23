"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRightIcon, CalendarIcon, PhoneIcon } from "@/components/icons";
import { ChevronIcon, MenuIcon, NavLineIcon } from "@/components/nav-icons";
import { clinicOpenStatus } from "@/lib/hours";
import {
  conditionGroups,
  mainLinks,
  treatmentGroupLabels,
  treatments,
  type ConditionNavGroup,
} from "@/lib/nav";
import { site, telHref } from "@/lib/site";

function useIsCurrent(hrefs: string[]) {
  const pathname = usePathname();
  return hrefs.some((href) => pathname === href || pathname.startsWith(href));
}

const fullBookingPages = new Set([
  "/accessibility/",
  "/appointments-cancellations/",
  "/editorial-policy/",
  "/medical-disclaimer/",
  "/patient-rights/",
  "/privacy-policy/",
  "/terms-of-use/",
]);

function bookHref(pathname: string) {
  if (pathname === "/visit/") return "#book";
  return fullBookingPages.has(pathname) ? "/visit/#book" : "#callback";
}

function OpenStatus() {
  const [label, setLabel] = useState("Open hours");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const update = () => {
      const status = clinicOpenStatus();
      setLabel(status.label);
      setOpen(status.open);
    };
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <span className={`open-status${open ? " is-open" : ""}`} aria-live="polite">
      <i aria-hidden="true" />
      <span suppressHydrationWarning>{label}</span>
    </span>
  );
}

function TextSizeSwitch() {
  const [large, setLarge] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const enabled = window.localStorage.getItem("optracare-text-size") === "large";
      setLarge(enabled);
      document.documentElement.classList.toggle("big", enabled);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  function choose(next: boolean) {
    setLarge(next);
    document.documentElement.classList.toggle("big", next);
    window.localStorage.setItem("optracare-text-size", next ? "large" : "normal");
  }

  return (
    <div className="tsize" role="group" aria-label="Text size">
      <button type="button" id="ts-a" aria-pressed={!large} onClick={() => choose(false)}>
        A
      </button>
      <button type="button" id="ts-b" aria-pressed={large} onClick={() => choose(true)}>
        A+
      </button>
    </div>
  );
}

export function UtilityBar() {
  return (
    <div className="utility">
      <div className="in">
        <OpenStatus />
        <span>
          Mon to Sat <b>8 am to 8 pm</b> · Sun <b>10 am to 7 pm</b>
        </span>
        <span className="sp" />
        <span>
          Call{" "}
          <a href={telHref}>
            <b>{site.contact.phoneDisplay}</b>
          </a>
        </span>
        <TextSizeSwitch />
      </div>
    </div>
  );
}

function FeatureLink({
  href,
  image,
  tag,
  title,
  action,
  index,
}: {
  href: string;
  image: string;
  tag: string;
  title: string;
  action: string;
  index: number;
}) {
  return (
    <Link
      prefetch={false}
      className="nd-feat"
      href={href}
      style={{ "--i": index } as React.CSSProperties}
    >
      <Image src={image} alt="" fill sizes="250px" />
      <span className="nd-fx">
        <small>{tag}</small>
        <b>{title}</b>
        <span className="nd-fb">
          {action}
          <ArrowRightIcon />
        </span>
      </span>
    </Link>
  );
}

function ConditionPanel({ group }: { group: ConditionNavGroup }) {
  return (
    <div
      className="nd-p nc-p"
      id={`nd-p-${group.key}`}
      role="region"
      aria-label={`${group.label} conditions`}
    >
      <div className="nd-in">
        <div>
          <p className="nd-gl">
            <i style={{ background: group.dotColor }} />
            Conditions we treat
          </p>
          <div className="nc-grid">
            {group.items.map((item, index) => (
              <Link
                prefetch={false}
                className="nd-i nc-i"
                data-g={group.key}
                href={item.href}
                key={item.href}
                style={{ "--i": index } as React.CSSProperties}
              >
                <span className="nd-ic">
                  <NavLineIcon name={item.icon} />
                </span>
                <span className="nd-tx">
                  <b>{item.title}</b>
                  <small>{item.description}</small>
                </span>
                <ArrowRightIcon className="nd-go" />
              </Link>
            ))}
          </div>
        </div>
        <FeatureLink
          href={group.hubHref}
          image={group.featureImage}
          tag={group.featureTag}
          title={group.featureTitle}
          action={`Open the ${group.label} page`}
          index={group.items.length}
        />
      </div>
      <div className="nd-foot">
        <span>Not sure what it is? We will work it out at your first visit.</span>
        <Link prefetch={false} href={group.hubHref}>
          All {group.label} conditions
          <ArrowRightIcon />
        </Link>
      </div>
    </div>
  );
}

function TreatmentsPanel() {
  const columns: Array<Array<keyof typeof treatmentGroupLabels>> = [
    ["hands", "home"],
    ["move"],
    ["tech"],
  ];
  let index = 0;
  return (
    <div className="nd-p" id="nd-p" role="region" aria-label="Treatments">
      <div className="nd-in">
        <div className="nd-grid">
          {columns.map((groups) => (
            <div className="nd-col" key={groups.join("-")}>
              {groups.map((group) => (
                <div className="nd-grp" data-g={group} key={group}>
                  <p className="nd-gl">
                    <i />
                    {treatmentGroupLabels[group]}
                  </p>
                  {treatments
                    .filter((item) => item.group === group)
                    .map((item) => {
                      const itemIndex = index++;
                      return (
                        <Link
                          prefetch={false}
                          className="nd-i"
                          data-g={group}
                          href={item.href}
                          key={item.href}
                          style={{ "--i": itemIndex } as React.CSSProperties}
                        >
                          <span className="nd-ic">
                            <NavLineIcon name={item.icon} />
                          </span>
                          <span className="nd-tx">
                            <b>{item.title}</b>
                            <small>{item.description}</small>
                          </span>
                          <ArrowRightIcon className="nd-go" />
                        </Link>
                      );
                    })}
                </div>
              ))}
            </div>
          ))}
        </div>
        <FeatureLink
          href="/treatments/#finder"
          image="/images/treat-manual-therapy-768.webp"
          tag="Not sure which one?"
          title="Find the right treatment in two taps"
          action="Open the treatment finder"
          index={9}
        />
      </div>
      <div className="nd-foot">
        <span>9 treatments, one plan built around you</span>
        <Link prefetch={false} href="/treatments/">
          See all treatments
          <ArrowRightIcon />
        </Link>
      </div>
    </div>
  );
}

function DesktopDropdown({
  id,
  label,
  href,
  dotColor,
  active,
  open,
  onOpenChange,
  children,
}: {
  id: string;
  label: string;
  href: string;
  dotColor?: string;
  active: boolean;
  open: string | null;
  onOpenChange: (id: string | null) => void;
  children: React.ReactNode;
}) {
  const timeout = useRef<number | null>(null);
  const isOpen = open === id;

  function set(next: boolean) {
    if (timeout.current) window.clearTimeout(timeout.current);
    onOpenChange(next ? id : null);
  }

  function delayed(next: boolean, ms: number) {
    if (timeout.current) window.clearTimeout(timeout.current);
    timeout.current = window.setTimeout(() => onOpenChange(next ? id : null), ms);
  }

  return (
    <div
      className={`nd${isOpen ? " open" : ""}${active ? " cur" : ""}`}
      id={`nd-${id}`}
      onMouseEnter={() => delayed(true, 70)}
      onMouseLeave={() => delayed(false, 220)}
      onFocus={(event) => {
        if (event.currentTarget.contains(event.target)) onOpenChange(id);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) onOpenChange(null);
      }}
    >
      <div className="nd-tw">
        <Link prefetch={false} className="nd-t" href={href}>
          {dotColor ? <span className="d" style={{ background: dotColor }} /> : null}
          {label}
        </Link>
        <button
          className="nd-tb"
          type="button"
          aria-expanded={isOpen}
          aria-controls={id === "treatments" ? "nd-p" : `nd-p-${id}`}
          aria-label={`Show ${label} menu`}
          onClick={(event) => {
            event.stopPropagation();
            set(!isOpen);
          }}
        >
          <ChevronIcon />
        </button>
      </div>
      {children}
    </div>
  );
}

function MobileItems({ close }: { close: () => void }) {
  const pathname = usePathname();
  const initial =
    conditionGroups.find(
      (group) => pathname === group.hubHref || group.items.some((item) => item.href === pathname),
    )?.key || (treatments.some((item) => item.href === pathname) ? "treatments" : "");
  const [open, setOpen] = useState(initial);

  function toggle(key: string) {
    setOpen((current) => (current === key ? "" : key));
  }

  return (
    <nav className="mm-nav" aria-label="Mobile">
      {conditionGroups.map((group) => (
        <div key={group.key}>
          <button
            className="mm-l mm-acc"
            type="button"
            aria-expanded={open === group.key}
            onClick={() => toggle(group.key)}
          >
            <span className="d" style={{ background: group.dotColor }} />
            {group.label}
            <ChevronIcon />
          </button>
          <div className="mm-tr">
            <div>
              {group.items.map((item) => (
                <Link
                  prefetch={false}
                  className="mm-i"
                  data-g={group.key}
                  href={item.href}
                  key={item.href}
                  onClick={close}
                >
                  <span className="nd-ic">
                    <NavLineIcon name={item.icon} />
                  </span>
                  <span>
                    <b>{item.title}</b>
                    <small>Read now</small>
                  </span>
                </Link>
              ))}
              <Link prefetch={false} className="mm-all" href={group.hubHref} onClick={close}>
                Open the {group.label} page
              </Link>
            </div>
          </div>
        </div>
      ))}
      <div>
        <button
          className="mm-l mm-acc"
          type="button"
          aria-expanded={open === "treatments"}
          onClick={() => toggle("treatments")}
        >
          Treatments
          <ChevronIcon />
        </button>
        <div className="mm-tr">
          <div>
            {treatments.map((item) => (
              <Link
                prefetch={false}
                className="mm-i"
                data-g={item.group}
                href={item.href}
                key={item.href}
                onClick={close}
              >
                <span className="nd-ic">
                  <NavLineIcon name={item.icon} />
                </span>
                <span>
                  <b>{item.title}</b>
                  <small>{treatmentGroupLabels[item.group]}</small>
                </span>
              </Link>
            ))}
            <Link prefetch={false} className="mm-all" href="/treatments/" onClick={close}>
              See all treatments
            </Link>
          </div>
        </div>
      </div>
      {mainLinks.map((link) => (
        <Link prefetch={false} className="mm-l" href={link.href} key={link.href} onClick={close}>
          {link.label === "Guide"
            ? "Patient guide"
            : link.label === "FAQs"
              ? "Patient FAQs"
              : link.label}
        </Link>
      ))}
    </nav>
  );
}

function MobileMenu({ open, close }: { open: boolean; close: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    document.documentElement.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
        return;
      }
      if (event.key !== "Tab") return;
      const sheet = document.querySelector<HTMLElement>(".mm-sh");
      if (!sheet) return;
      const focusable = [
        ...sheet.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
      ].filter((element) => element.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  if (!open) return null;

  return (
    <div
      className="mm on"
      id="mm"
      onClick={(event) => event.target === event.currentTarget && close()}
    >
      <div className="mm-sh" role="dialog" aria-modal="true" aria-label="Menu">
        <div className="mm-top">
          <Image src="/brand/optracare-logo-colour.svg" alt="OptraCare" width={2560} height={897} />
          <button
            className="mm-x"
            type="button"
            aria-label="Close menu"
            onClick={close}
            ref={closeRef}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M6 6l12 12M18 6 6 18"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
        <MobileItems close={close} />
        <div className="mm-hours">Mon to Sat, 8 am to 8 pm · Sun, 10 am to 7 pm</div>
        <div className="mm-cta">
          <a className="btn btn-ghost" href={telHref}>
            <PhoneIcon className="ico" />
            Call
          </a>
          <Link prefetch={false} className="btn btn-primary" href="/#callback" onClick={close}>
            <span>Book a visit</span>
            <ArrowRightIcon className="ico" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [shrunk, setShrunk] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);
  const spineActive = useIsCurrent([
    conditionGroups[0].hubHref,
    ...conditionGroups[0].items.map((item) => item.href),
  ]);
  const sportsActive = useIsCurrent([
    conditionGroups[1].hubHref,
    ...conditionGroups[1].items.map((item) => item.href),
  ]);
  const treatmentsActive = useIsCurrent(["/treatments/", ...treatments.map((item) => item.href)]);
  // Google Ads pages (/lp/...): the header stays mounted for tracking, but its menu is hidden in CSS (header.top.is-ad) and the logo does not link away.
  const adPage = pathname.startsWith("/lp/");
  // After the form is sent there is nothing left to book, so the thank-you page keeps only Call.
  const thankYouPage = pathname === "/lp/thank-you/";

  if (lastPathname !== pathname) {
    setLastPathname(pathname);
    setOpen(null);
    setMenuOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setShrunk(window.scrollY > 30);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (!(event.target as Element).closest("nav.main")) setOpen(null);
    };
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(null);
    };
    document.addEventListener("click", close);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", key);
    };
  }, []);

  return (
    <>
      <header className={`top${shrunk ? " shrunk" : ""}${adPage ? " is-ad" : ""}`} id="hdr">
        <div className="hbar">
          {adPage ? (
            <span className="logo">
              <Image
                src="/brand/optracare-logo-colour.svg"
                alt="OptraCare Ortho Sports Clinic"
                width={2560}
                height={897}
                priority
              />
            </span>
          ) : (
            <Link
              prefetch={false}
              className="logo"
              href="/"
              aria-label="OptraCare Ortho Sports Clinic, home"
            >
              <Image
                src="/brand/optracare-logo-colour.svg"
                alt="OptraCare Ortho Sports Clinic"
                width={2560}
                height={897}
                priority
              />
            </Link>
          )}
          <nav className="main" aria-label="Main">
            <DesktopDropdown
              id="spine"
              label="Spine & Joint Care"
              href={conditionGroups[0].hubHref}
              dotColor="var(--blue)"
              active={spineActive}
              open={open}
              onOpenChange={setOpen}
            >
              <ConditionPanel group={conditionGroups[0]} />
            </DesktopDropdown>
            <DesktopDropdown
              id="sports"
              label="Sports Physio"
              href={conditionGroups[1].hubHref}
              dotColor="var(--green-logo)"
              active={sportsActive}
              open={open}
              onOpenChange={setOpen}
            >
              <ConditionPanel group={conditionGroups[1]} />
            </DesktopDropdown>
            <DesktopDropdown
              id="treatments"
              label="Treatments"
              href="/treatments/"
              active={treatmentsActive}
              open={open}
              onOpenChange={setOpen}
            >
              <TreatmentsPanel />
            </DesktopDropdown>
            {mainLinks.map((link) => (
              <Link
                prefetch={false}
                key={link.href}
                href={link.href}
                className={pathname === link.href ? "cur" : undefined}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="hdr-book">
            <a className="btn btn-ghost" href={telHref}>
              <PhoneIcon className="ico" />
              Call
            </a>
            {thankYouPage ? null : (
              <a className="btn btn-primary" href={bookHref(pathname)}>
                <span>Book a visit</span>
                <ArrowRightIcon className="ico" />
              </a>
            )}
          </div>
          <button
            className="btn btn-ghost menu-btn"
            type="button"
            aria-label="Open menu"
            onClick={() => setMenuOpen(true)}
          >
            <MenuIcon />
            Menu
          </button>
        </div>
      </header>
      <MobileMenu open={menuOpen} close={() => setMenuOpen(false)} />
    </>
  );
}

export function MobileActionBar() {
  const pathname = usePathname();
  // The ad thank-you page comes after the form is sent, so it shows only Call and WhatsApp.
  const showBook = pathname !== "/lp/thank-you/";
  const [hidden, setHidden] = useState(false);
  const [waHref, setWaHref] = useState(`https://wa.me/${site.contact.whatsappDigits}`);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const message = `Hello OptraCare, I would like to book a visit. Page: ${document.title}`;
      setWaHref(`https://wa.me/${site.contact.whatsappDigits}?text=${encodeURIComponent(message)}`);
    });
    const focusIn = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      setHidden(Boolean(target.closest("input, textarea, select, [contenteditable='true']")));
    };
    const focusOut = () => window.setTimeout(() => setHidden(false), 80);
    document.addEventListener("focusin", focusIn);
    document.addEventListener("focusout", focusOut);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("focusin", focusIn);
      document.removeEventListener("focusout", focusOut);
    };
  }, [pathname]);

  return (
    <nav
      className={`mbar-fixed${hidden ? " is-hidden" : ""}${showBook ? "" : " no-book"}`}
      aria-label="Quick actions"
    >
      {showBook ? (
        <a className="mb-book" href={bookHref(pathname)}>
          <CalendarIcon />
          Book
        </a>
      ) : null}
      <a className="mb-call" href={telHref}>
        <PhoneIcon />
        Call
      </a>
      <a className="mb-wa" href={waHref} target="_blank" rel="noopener" aria-label="WhatsApp">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"
          />
        </svg>
        WhatsApp
      </a>
    </nav>
  );
}
