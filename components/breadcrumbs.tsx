import Link from "next/link";
import { site } from "@/lib/site";

export type BreadcrumbItem = {
  label: string;
  href?: string;
};

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  const allItems: BreadcrumbItem[] = [{ label: "Home", href: "/" }, ...items];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: allItems.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      ...(item.href ? { item: `https://${site.domain}${item.href}` } : {}),
    })),
  };

  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb">
        <ol>
          {allItems.map((item, index) => {
            const last = index === allItems.length - 1;
            return (
              <li key={`${item.label}-${index}`}>
                {item.href && !last ? (
                  <Link href={item.href}>{item.label}</Link>
                ) : (
                  <span aria-current={last ? "page" : undefined}>{item.label}</span>
                )}
                {!last ? (
                  <span className="crumb-sep" aria-hidden="true">
                    /
                  </span>
                ) : null}
              </li>
            );
          })}
        </ol>
      </nav>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
