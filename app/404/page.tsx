import type { Metadata } from "next";
import NotFound from "../not-found";

export const metadata: Metadata = {
  title: { absolute: "Page Not Found | OptraCare" },
  description: "This page could not be found.",
  robots: { index: false, follow: false },
  alternates: { canonical: "https://optracare.com/404/" },
};

export default function ExplicitNotFoundPage() {
  return <NotFound />;
}
