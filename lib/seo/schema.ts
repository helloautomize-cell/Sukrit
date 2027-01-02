import type { Graph } from "schema-dts";
import type { ContentImage, ContentPage } from "@/lib/content";
import { articleSlugs, pageKind, spineSlugs, sportsSlugs, treatmentSlugs } from "@/lib/page-groups";
import { leadLanguages, site } from "@/lib/site";
import { absoluteUrl, pageId, SITE_URL } from "@/lib/seo/url";

type SchemaNode = Record<string, unknown>;

export const IDS = {
  website: pageId("/", "website"),
  organization: pageId("/", "organization"),
  clinic: pageId("/", "clinic"),
  physiotherapist: pageId("/", "sukrit-debnath"),
} as const;

const language = "en-IN";
const logoPath = "/brand/optracare-logo-colour.svg";

function ref(id: string) {
  return { "@id": id };
}

function cleanValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    const items = value.map(cleanValue).filter((item) => item !== undefined);
    return items.length ? items : undefined;
  }
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .map(([key, item]) => [key, cleanValue(item)] as const)
      .filter(([, item]) => item !== undefined);
    const object = Object.fromEntries(entries);
    if (!Object.keys(object).length) return undefined;
    return object;
  }
  if (value === "" || value === null || value === undefined) return undefined;
  return value;
}

export function graph(...nodes: (SchemaNode | null | undefined)[]): Graph {
  return cleanValue({
    "@context": "https://schema.org",
    "@graph": nodes.filter(Boolean),
  }) as Graph;
}

function imageObject(image: ContentImage | string, alt = "") {
  const source = typeof image === "string" ? image : image.src;
  const caption = typeof image === "string" ? alt : image.alt;
  const url = source.startsWith("http") ? source : absoluteUrl(source);
  return {
    "@type": "ImageObject",
    url,
    contentUrl: url,
    caption: caption || undefined,
  };
}

function reviewerImage(src: string) {
  return /(?:\/ai\/h-04-square|sukrit-p\.webp)/.test(src);
}

function representativeImage(page: ContentPage) {
  const image = page.images.find((item) => !reviewerImage(item.src)) || page.images[0];
  return image ? imageObject(image) : undefined;
}

function articleImages(page: ContentPage) {
  const primary = representativeImage(page);
  const primaryUrl = primary?.url as string | undefined;
  const rest = page.images
    .filter((image) => !reviewerImage(image.src))
    .map((image) => imageObject(image))
    .filter((image) => image.url !== primaryUrl);
  return primary ? [primary, ...rest] : rest;
}

export function websiteNode(): SchemaNode {
  return {
    "@type": "WebSite",
    "@id": IDS.website,
    url: `${SITE_URL}/`,
    name: site.shortName,
    alternateName: site.name,
    description: site.description,
    inLanguage: language,
    publisher: ref(IDS.organization),
    about: ref(IDS.clinic),
  };
}

function areaServedList(): SchemaNode[] {
  if (!site.serviceArea.length) return [{ "@type": "City", name: site.address.city }];
  return site.serviceArea.map(
    (name) => ({ "@type": name === site.address.city ? "City" : "Place", name }) as SchemaNode,
  );
}

export function organizationNode(): SchemaNode {
  return {
    "@type": "Organization",
    "@id": IDS.organization,
    name: site.name,
    alternateName: site.shortName,
    legalName: site.legalName,
    url: `${SITE_URL}/`,
    description: site.description,
    logo: imageObject(logoPath, `${site.name} logo`),
    telephone: site.contact.phoneE164,
    email: site.contact.email || undefined,
    sameAs: [site.social.instagramUrl, site.maps.googleBusinessUrl],
    founder: ref(IDS.physiotherapist),
    location: ref(IDS.clinic),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "patient appointments",
      telephone: site.contact.phoneE164,
      url: absoluteUrl("/visit/"),
      areaServed: areaServedList(),
      availableLanguage: leadLanguages,
    },
  };
}

export function clinicNode(): SchemaNode {
  return {
    "@type": ["MedicalClinic", "Physiotherapy"],
    "@id": IDS.clinic,
    name: site.name,
    alternateName: site.shortName,
    description: site.description,
    url: `${SITE_URL}/`,
    image: imageObject(
      "/images/b2-02.webp",
      "The red building front with the OptraCare sign above RBL Bank",
    ),
    logo: imageObject(logoPath, `${site.name} logo`),
    telephone: site.contact.phoneE164,
    email: site.contact.email || undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: `${site.address.line1}, ${site.address.landmark}, ${site.address.area}`,
      addressLocality: site.address.city,
      addressRegion: "Karnataka",
      postalCode: site.address.postalCode,
      addressCountry: "IN",
    },
    geo:
      site.geo.latitude === null || site.geo.longitude === null
        ? undefined
        : {
            "@type": "GeoCoordinates",
            latitude: site.geo.latitude,
            longitude: site.geo.longitude,
          },
    hasMap: site.maps.googleBusinessUrl,
    sameAs: [site.social.instagramUrl, site.maps.googleBusinessUrl],
    openingHoursSpecification: site.hours
      .filter((day) => !day.closed)
      .map((day) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: day.day,
        opens: day.opens,
        closes: day.closes,
      })),
    medicalSpecialty: "https://schema.org/Physiotherapy",
    areaServed: areaServedList(),
    availableService: treatmentSlugs.map((slug) => ({
      "@type": treatmentSchemaType(slug),
      "@id": treatmentEntityId(slug),
      name: treatmentNames[slug],
      url: absoluteUrl(`/${slug}/`),
    })),
    isAcceptingNewPatients: true,
    employee: ref(IDS.physiotherapist),
    founder: ref(IDS.physiotherapist),
    parentOrganization: ref(IDS.organization),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "patient appointments",
      telephone: site.contact.phoneE164,
      url: absoluteUrl("/visit/"),
      areaServed: areaServedList(),
      availableLanguage: leadLanguages,
    },
  };
}

export function physiotherapistNode(): SchemaNode {
  return {
    "@type": "Person",
    "@id": IDS.physiotherapist,
    name: "Sukrit Debnath",
    honorificPrefix: "Dr.",
    givenName: "Sukrit",
    familyName: "Debnath",
    honorificSuffix: site.team.lead.qualification,
    jobTitle: site.team.lead.role,
    description: `${site.team.lead.name}, ${site.team.lead.qualification}, is ${site.team.lead.role} at ${site.name} in ${site.address.city}.`,
    url: absoluteUrl("/team/"),
    image: {
      ...imageObject(
        site.team.lead.photo,
        `${site.team.lead.name}, ${site.team.lead.qualification}, ${site.team.lead.role}`,
      ),
      width: 1200,
      height: 1500,
    },
    identifier: site.team.lead.registration
      ? {
          "@type": "PropertyValue",
          propertyID: "NCAHP",
          name: "NCAHP ID",
          value: site.team.lead.registration,
        }
      : undefined,
    worksFor: ref(IDS.clinic),
    hasOccupation: {
      "@type": "Occupation",
      name: site.team.lead.professionalTitle,
      occupationLocation: { "@type": "City", name: site.address.city },
    },
    hasCredential: [
      {
        "@type": "EducationalOccupationalCredential",
        credentialCategory: "degree",
        name: site.team.lead.qualification,
      },
      site.team.lead.registration
        ? {
            "@type": "EducationalOccupationalCredential",
            credentialCategory: "professional registration",
            name: "NCAHP physiotherapist registration",
            identifier: site.team.lead.registration,
            recognizedBy: {
              "@type": "Organization",
              name: site.team.lead.registrationAuthority,
            },
            validIn: { "@type": "Country", name: "India" },
          }
        : undefined,
    ],
    knowsLanguage: leadLanguages,
    knowsAbout: [
      "Physiotherapy",
      "Sports injury rehabilitation",
      "Spine and joint rehabilitation",
      "Manual therapy",
      "Exercise therapy",
      "Post-surgical rehabilitation",
    ],
  };
}

// The other physiotherapists, with only the role and degree their profile on the team page shows.
function teamMemberNodes(): SchemaNode[] {
  return site.team.others.map((member) => ({
    "@type": "Person",
    "@id": pageId(
      "/team/",
      member.name
        .replace(/^Dr\.\s+/, "")
        .toLowerCase()
        .replace(/\s+/g, "-"),
    ),
    name: member.name.replace(/^Dr\.\s+/, ""),
    honorificPrefix: "Dr.",
    jobTitle: member.role,
    url: absoluteUrl("/team/"),
    image: imageObject(member.image, `${member.name}, ${member.role}`),
    worksFor: ref(IDS.clinic),
    hasCredential: member.degree
      ? {
          "@type": "EducationalOccupationalCredential",
          credentialCategory: "degree",
          name: member.degree,
        }
      : undefined,
  }));
}

export function conditionEntityId(slug: string) {
  return pageId(`/${slug}/`, "condition");
}

export function treatmentEntityId(slug: string) {
  return pageId(`/${slug}/`, "therapy");
}

const conditionNames: Record<string, string> = {
  "back-pain": "Back pain",
  "neck-pain": "Neck pain",
  sciatica: "Sciatica",
  "slipped-disc": "Slipped disc",
  "frozen-shoulder": "Frozen shoulder",
  "knee-pain": "Knee pain",
  "repetitive-strain-injury": "Repetitive strain injury",
  "acl-knee-injuries": "ACL and knee injuries",
  "shoulder-injuries": "Shoulder injuries",
  "ankle-sprain": "Ankle sprain",
  "running-injuries": "Running injuries",
  "gym-injuries": "Gym injuries",
};

const treatmentNames: Record<string, string> = {
  "manual-therapy": "Manual therapy",
  "exercise-therapy": "Exercise therapy",
  "dry-needling": "Dry needling",
  "shockwave-therapy": "Shockwave therapy",
  "cold-laser-therapy": "Cold laser therapy",
  "strength-and-conditioning": "Strength and conditioning",
  "post-surgery-rehab": "Post-surgery rehabilitation",
  "custom-insoles": "Custom insoles",
  "home-physiotherapy": "Home physiotherapy",
};

function treatmentSchemaType(slug: string) {
  return slug === "custom-insoles" ? "MedicalTherapy" : "PhysicalTherapy";
}

function slugFromPath(path: string) {
  return path.replace(/^\/+|\/+$/g, "") || "index";
}

function linkedSlugs(page: ContentPage, candidates: readonly string[]) {
  const linked = new Set(page.internalLinks.map(slugFromPath));
  return candidates.filter((slug) => linked.has(slug));
}

function conditionNode(page: ContentPage): SchemaNode {
  const linkedTreatments = linkedSlugs(page, treatmentSlugs);
  return {
    "@type": "MedicalCondition",
    "@id": conditionEntityId(page.slug),
    name: conditionNames[page.slug] || page.navLabel,
    alternateName:
      conditionNames[page.slug] && conditionNames[page.slug] !== page.navLabel
        ? page.navLabel
        : undefined,
    url: absoluteUrl(page.route),
    description: page.metaDescription,
    possibleTreatment: linkedTreatments.map(treatmentEntityId).map(ref),
  };
}

function treatmentNode(page: ContentPage): SchemaNode {
  return {
    "@type": treatmentSchemaType(page.slug),
    "@id": treatmentEntityId(page.slug),
    name: treatmentNames[page.slug] || page.navLabel,
    alternateName:
      treatmentNames[page.slug] && treatmentNames[page.slug] !== page.navLabel
        ? page.navLabel
        : undefined,
    url: absoluteUrl(page.route),
    description: page.metaDescription,
    relevantSpecialty: "https://schema.org/Physiotherapy",
  };
}

function editorialFields(page: ContentPage) {
  return {
    author: ref(IDS.organization),
    datePublished: page.datePublished,
    dateModified: page.dateModified,
    lastReviewed: page.lastReviewed,
    reviewedBy: page.medicallyReviewed ? ref(IDS.physiotherapist) : undefined,
  };
}

function webpageNode(
  page: ContentPage,
  options: {
    type?: string;
    about?: SchemaNode | null;
    mainEntity?: SchemaNode;
    medicalAudience?: boolean;
  } = {},
): SchemaNode {
  const image = representativeImage(page);
  return {
    "@type": options.type || "WebPage",
    "@id": pageId(page.route, "webpage"),
    url: absoluteUrl(page.route),
    name: page.h1,
    description: page.metaDescription,
    inLanguage: language,
    isPartOf: ref(IDS.website),
    about: options.about === null ? undefined : options.about || ref(IDS.clinic),
    mainEntity: options.mainEntity,
    primaryImageOfPage: image,
    image: image ? [image] : undefined,
    breadcrumb: page.slug === "index" ? undefined : ref(pageId(page.route, "breadcrumb")),
    publisher: ref(IDS.organization),
    isAccessibleForFree: true,
    medicalAudience: options.medicalAudience ? { "@type": "Patient" } : undefined,
    specialty: options.medicalAudience ? "https://schema.org/Physiotherapy" : undefined,
    publishingPrinciples: options.medicalAudience ? absoluteUrl("/editorial-policy/") : undefined,
    ...editorialFields(page),
  };
}

export function breadcrumbItemsFor(page: ContentPage) {
  if (page.slug === "index") return [];
  return page.breadcrumbs.map((item) => ({
    name: item.label,
    url: item.href ? absoluteUrl(item.href) : undefined,
  }));
}

export function breadcrumbNode(page: ContentPage): SchemaNode | null {
  const items = breadcrumbItemsFor(page);
  if (!items.length) return null;
  return {
    "@type": "BreadcrumbList",
    "@id": pageId(page.route, "breadcrumb"),
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function faqNode(page: ContentPage): SchemaNode | null {
  if (!page.faqs.length) return null;
  return {
    "@type": "FAQPage",
    "@id": pageId(page.route, "faq"),
    url: absoluteUrl(page.route),
    name: `${page.h1} FAQs`,
    inLanguage: language,
    isPartOf: ref(pageId(page.route, "webpage")),
    mainEntity: page.faqs.map((faq, index) => ({
      "@type": "Question",
      "@id": pageId(page.route, `faq-question-${index + 1}`),
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

function articleNode(page: ContentPage): SchemaNode {
  return {
    "@type": "Article",
    "@id": pageId(page.route, "article"),
    headline: page.h1,
    description: page.metaDescription,
    url: absoluteUrl(page.route),
    image: articleImages(page),
    inLanguage: language,
    articleSection: "Patient guide",
    wordCount: page.wordsInPreview,
    isAccessibleForFree: true,
    mainEntityOfPage: ref(pageId(page.route, "webpage")),
    publisher: ref(IDS.organization),
    publishingPrinciples: absoluteUrl("/editorial-policy/"),
    ...editorialFields(page),
  };
}

function itemListNode(page: ContentPage, childPages: ContentPage[]): SchemaNode {
  return {
    "@type": "ItemList",
    "@id": pageId(page.route, "itemlist"),
    name: page.h1,
    numberOfItems: childPages.length,
    itemListElement: childPages.map((child, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: absoluteUrl(child.route),
      name: child.navLabel,
    })),
  };
}

function collectionChildren(page: ContentPage, allPages: ContentPage[]) {
  const wanted =
    page.slug === "spine-and-joint-care"
      ? spineSlugs
      : page.slug === "sports-physiotherapy"
        ? sportsSlugs
        : page.slug === "treatments"
          ? treatmentSlugs
          : page.slug === "patient-guide"
            ? articleSlugs
            : [];
  const bySlug = new Map(allPages.map((item) => [item.slug, item]));
  return wanted
    .map((slug) => bySlug.get(slug))
    .filter((item): item is ContentPage => Boolean(item));
}

export function pageSchemaGraph(page: ContentPage, allPages: ContentPage[] = [page]) {
  const kind = pageKind(page.slug);
  const nodes: (SchemaNode | null)[] = [];

  if (kind === "condition") {
    const entity = conditionNode(page);
    nodes.push(
      webpageNode(page, {
        type: "MedicalWebPage",
        about: ref(entity["@id"] as string),
        mainEntity: ref(entity["@id"] as string),
        medicalAudience: true,
      }),
      entity,
    );
  } else if (kind === "treatment") {
    const entity = treatmentNode(page);
    nodes.push(
      webpageNode(page, {
        type: "MedicalWebPage",
        about: ref(entity["@id"] as string),
        mainEntity: ref(entity["@id"] as string),
        medicalAudience: true,
      }),
      entity,
    );
  } else if (kind === "article") {
    const articleId = pageId(page.route, "article");
    nodes.push(
      webpageNode(page, {
        type: "MedicalWebPage",
        about: null,
        mainEntity: ref(articleId),
        medicalAudience: true,
      }),
      articleNode(page),
    );
  } else if (kind === "collection") {
    const listId = pageId(page.route, "itemlist");
    nodes.push(
      webpageNode(page, {
        type: "CollectionPage",
        mainEntity: ref(listId),
      }),
      itemListNode(page, collectionChildren(page, allPages)),
    );
  } else if (kind === "contact") {
    nodes.push(
      webpageNode(page, {
        type: "ContactPage",
        about: ref(IDS.clinic),
        mainEntity: ref(IDS.clinic),
      }),
    );
  } else if (kind === "profile") {
    nodes.push(
      webpageNode(page, {
        type: "ProfilePage",
        about: ref(IDS.physiotherapist),
        mainEntity: ref(IDS.physiotherapist),
      }),
      ...teamMemberNodes(),
    );
  } else if (kind === "home") {
    nodes.push(
      webpageNode(page, {
        about: ref(IDS.clinic),
        mainEntity: ref(IDS.clinic),
      }),
    );
  } else {
    nodes.push(webpageNode(page));
  }

  nodes.push(breadcrumbNode(page), faqNode(page));
  return graph(websiteNode(), organizationNode(), clinicNode(), physiotherapistNode(), ...nodes);
}
