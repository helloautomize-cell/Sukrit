import { PreviewPage } from "@/components/preview-page-server";
import {
  articleSlugs,
  breadcrumbItemsFor,
  spineSlugs,
  sportsSlugs,
  treatmentSlugs,
  type ContentPage,
} from "@/lib/content";
import { site } from "@/lib/site";

function schemaFor(page: ContentPage) {
  const url = `https://${site.domain}${page.route}`;
  const reviewedBy = {
    "@type": "Person",
    name: `${site.team.lead.name}, ${site.team.lead.qualification}`,
    jobTitle: site.team.lead.professionalTitle,
  };
  const faqSchema = page.faqs.length
    ? {
        "@type": "FAQPage",
        mainEntity: page.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      }
    : null;
  const breadcrumbs = breadcrumbItemsFor(page.slug, page.navLabel);
  const breadcrumbSchema = breadcrumbs.length
    ? {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `https://${site.domain}/` },
          ...breadcrumbs.map((item, index) => ({
            "@type": "ListItem",
            position: index + 2,
            name: item.label,
            ...(item.href ? { item: `https://${site.domain}${item.href}` } : {}),
          })),
        ],
      }
    : null;
  const withFaq = (node: Record<string, unknown> | null) => {
    const nodes = [node, breadcrumbSchema, faqSchema].filter(Boolean);
    if (!nodes.length) return null;
    return { "@context": "https://schema.org", "@graph": nodes };
  };
  if (articleSlugs.has(page.slug)) {
    return withFaq({
      "@type": "Article",
      headline: page.h1,
      description: page.metaDescription,
      mainEntityOfPage: url,
      author: reviewedBy,
      reviewedBy,
      publisher: { "@type": "Organization", name: site.name },
      datePublished: "2026-11-27",
      dateModified: "2026-11-27",
    });
  }
  if (spineSlugs.has(page.slug) || sportsSlugs.has(page.slug) || treatmentSlugs.has(page.slug)) {
    const therapy = treatmentSlugs.has(page.slug);
    return withFaq({
      "@type": "MedicalWebPage",
      name: page.h1,
      description: page.metaDescription,
      url,
      about: {
        "@type": therapy ? "MedicalTherapy" : "MedicalCondition",
        name: page.navLabel,
      },
      reviewedBy,
      lastReviewed: "2026-11-27",
    });
  }
  if (["spine-and-joint-care", "sports-physiotherapy", "treatments", "patient-guide"].includes(page.slug)) {
    return withFaq({
      "@type": "CollectionPage",
      "@id": `${url}#webpage`,
      name: page.h1,
      description: page.metaDescription,
      url,
      isPartOf: { "@id": `https://${site.domain}/#website` },
    });
  }
  if (page.slug === "visit") {
    return withFaq({
      "@type": "ContactPage",
      "@id": `${url}#webpage`,
      name: page.h1,
      description: page.metaDescription,
      url,
      about: { "@id": `https://${site.domain}/#clinic` },
    });
  }
  if (page.slug === "team") {
    return withFaq({
      "@type": "Person",
      name: site.team.lead.name,
      jobTitle: site.team.lead.professionalTitle,
      honorificSuffix: site.team.lead.qualification,
      worksFor: { "@type": "MedicalClinic", name: site.name },
    });
  }
  return null;
}

export function ContentPageView({ page }: { page: ContentPage }) {
  const schema = schemaFor(page);
  return (
    <>
      <PreviewPage slug={page.slug} />
      {schema ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} /> : null}
    </>
  );
}
