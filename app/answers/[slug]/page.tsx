import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AnswerPageView } from "@/components/answer-page";
import { JsonLd } from "@/components/JsonLd";
import { answerHtml, answers, getAnswer } from "@/lib/answers";
import { answerSchemaGraph } from "@/lib/seo/answers-schema";
import { site } from "@/lib/site";

export function generateStaticParams() {
  return answers.map((answer) => ({ slug: answer.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const answer = getAnswer(slug);
  if (!answer) return {};
  const url = `https://${site.domain}/answers/${answer.slug}/`;
  return {
    title: { absolute: answer.title },
    description: answer.description,
    alternates: {
      canonical: url,
      languages: { "en-IN": url, "x-default": url },
    },
  };
}

export default async function AnswerRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const answer = getAnswer(slug);
  if (!answer) notFound();
  return (
    <>
      <AnswerPageView html={answerHtml(answer.slug)} runtimeSlug={`answers/${answer.slug}`} />
      <JsonLd data={answerSchemaGraph(answer)} />
    </>
  );
}
