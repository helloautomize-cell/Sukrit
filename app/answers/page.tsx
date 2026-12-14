import type { Metadata } from "next";
import { AnswerPageView } from "@/components/answer-page";
import { JsonLd } from "@/components/JsonLd";
import { answers, answersListingHtml } from "@/lib/answers";
import { answersIndexSchemaGraph } from "@/lib/seo/answers-schema";
import { leadRegistrationDisplay, site } from "@/lib/site";

const url = `https://${site.domain}/answers/`;
const description = `Clear answers on pain, sports injuries, desk work, surgery and treatments, reviewed by ${site.team.lead.name}, ${site.team.lead.qualification}${leadRegistrationDisplay ? ` (${leadRegistrationDisplay})` : ""}.`;

export const metadata: Metadata = {
  title: { absolute: "Physiotherapy Answers | OptraCare Koramangala" },
  description,
  alternates: {
    canonical: url,
    languages: { "en-IN": url, "x-default": url },
  },
};

export default function AnswersIndex() {
  const ordered = [...answers].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <AnswerPageView html={answersListingHtml()} runtimeSlug="answers" />
      <JsonLd data={answersIndexSchemaGraph(ordered)} />
    </>
  );
}
