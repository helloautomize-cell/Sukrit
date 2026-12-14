export const spineSlugs = [
  "back-pain",
  "neck-pain",
  "sciatica",
  "slipped-disc",
  "frozen-shoulder",
  "knee-pain",
  "repetitive-strain-injury",
] as const;

export const sportsSlugs = [
  "acl-knee-injuries",
  "shoulder-injuries",
  "ankle-sprain",
  "running-injuries",
  "gym-injuries",
] as const;

export const treatmentSlugs = [
  "manual-therapy",
  "exercise-therapy",
  "dry-needling",
  "shockwave-therapy",
  "cold-laser-therapy",
  "strength-and-conditioning",
  "post-surgery-rehab",
  "custom-insoles",
  "home-physiotherapy",
] as const;

export const articleSlugs = [
  "identifying-and-treating-pain-from-nerve-tension",
  "myth-physical-therapy-is-only-for-injuries-and-accidents",
  "therapy-found-effective-for-carpal-tunnel-syndrome",
  "desk-job-pain-back-neck-wrist-guide",
  "work-from-home-setup-back-pain",
  "thoracic-spine-stiffness-desk-workers",
  "desk-stretches-micro-breaks",
  "standing-desk-vs-chair-posture-pain",
  "bengaluru-commute-back-pain",
  "living-with-disc-problem-flare-up-care",
  "mri-report-disc-bulge-protrusion-extrusion",
  "sleeping-positions-sciatica-disc-pain",
  "leg-numbness-weakness-nerve-pain-urgent",
  "mckenzie-method-disc-pain",
  "gym-after-slipped-disc",
] as const;

export const legalSlugs = [
  "privacy-policy",
  "terms-of-use",
  "medical-disclaimer",
  "editorial-policy",
  "patient-rights",
  "appointments-cancellations",
  "accessibility",
] as const;

export const collectionSlugs = [
  "spine-and-joint-care",
  "sports-physiotherapy",
  "treatments",
  "patient-guide",
] as const;

export const contentPageOrder: string[] = [
  "index",
  "spine-and-joint-care",
  ...spineSlugs,
  "sports-physiotherapy",
  ...sportsSlugs,
  "treatments",
  ...treatmentSlugs,
  "patient-guide",
  ...articleSlugs,
  "visit",
  "team",
  ...legalSlugs,
];

export type PageKind =
  | "home"
  | "condition"
  | "treatment"
  | "article"
  | "collection"
  | "contact"
  | "profile"
  | "legal"
  | "standard";

export function pageKind(slug: string): PageKind {
  if (slug === "index") return "home";
  if (slug === "visit") return "contact";
  if (slug === "team") return "profile";
  if (spineSlugs.includes(slug as (typeof spineSlugs)[number])) return "condition";
  if (sportsSlugs.includes(slug as (typeof sportsSlugs)[number])) return "condition";
  if (treatmentSlugs.includes(slug as (typeof treatmentSlugs)[number])) return "treatment";
  if (articleSlugs.includes(slug as (typeof articleSlugs)[number])) return "article";
  if (collectionSlugs.includes(slug as (typeof collectionSlugs)[number])) return "collection";
  if (legalSlugs.includes(slug as (typeof legalSlugs)[number])) return "legal";
  return "standard";
}
