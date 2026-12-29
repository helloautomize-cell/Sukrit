import { answerFaqs, answerQuick, answerRefs, type AnswerMeta } from "@/lib/answers";
import {
  clinicNode,
  graph,
  IDS,
  organizationNode,
  physiotherapistNode,
  websiteNode,
} from "@/lib/seo/schema";
import { absoluteUrl, pageId } from "@/lib/seo/url";

const language = "en-IN";

function ref(id: string) {
  return { "@id": id };
}

export function answerSchemaGraph(answer: AnswerMeta) {
  const route = `/answers/${answer.slug}/`;
  const url = absoluteUrl(route);
  return graph(
    websiteNode(),
    organizationNode(),
    clinicNode(),
    physiotherapistNode(),
    {
      "@type": "MedicalWebPage",
      "@id": pageId(route, "webpage"),
      url,
      name: answer.title,
      headline: answer.h1,
      description: answer.description,
      inLanguage: language,
      datePublished: answer.date,
      dateModified: answer.date,
      lastReviewed: answer.date,
      isPartOf: ref(IDS.website),
      author: ref(IDS.physiotherapist),
      reviewedBy: ref(IDS.physiotherapist),
      publisher: ref(IDS.clinic),
      about: { "@type": "Thing", name: answer.keyword },
      breadcrumb: ref(pageId(route, "breadcrumb")),
      mainEntity: ref(pageId(route, "faq")),
      citation: answerRefs(answer.slug).map((source) => ({
        "@type": "CreativeWork",
        name: source.name,
        url: source.url,
      })),
    },
    {
      "@type": "FAQPage",
      "@id": pageId(route, "faq"),
      url,
      name: `${answer.h1} FAQs`,
      inLanguage: language,
      isPartOf: ref(pageId(route, "webpage")),
      mainEntity: [
        {
          "@type": "Question",
          name: answer.h1,
          acceptedAnswer: { "@type": "Answer", text: answerQuick(answer.slug) },
        },
        ...answerFaqs(answer.slug).map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      ],
    },
    {
      "@type": "BreadcrumbList",
      "@id": pageId(route, "breadcrumb"),
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "Answers", item: absoluteUrl("/answers/") },
        { "@type": "ListItem", position: 3, name: answer.h1, item: url },
      ],
    },
  );
}

export function answersIndexSchemaGraph(items: AnswerMeta[]) {
  const route = "/answers/";
  return graph(
    websiteNode(),
    organizationNode(),
    clinicNode(),
    physiotherapistNode(),
    {
      "@type": "CollectionPage",
      "@id": pageId(route, "webpage"),
      url: absoluteUrl(route),
      name: "Physiotherapy answers from OptraCare, Koramangala",
      inLanguage: language,
      isPartOf: ref(IDS.website),
      publisher: ref(IDS.clinic),
      mainEntity: {
        "@type": "ItemList",
        itemListElement: items.map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: absoluteUrl(`/answers/${item.slug}/`),
          name: item.h1,
        })),
      },
    },
    {
      "@type": "BreadcrumbList",
      "@id": pageId(route, "breadcrumb"),
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "Answers", item: absoluteUrl(route) },
      ],
    },
  );
}
