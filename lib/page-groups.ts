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
  "knee-pain-active-adults-causes",
  "knee-pain-after-sitting",
  "jumpers-knee-badminton-basketball",
  "early-knee-osteoarthritis-40s-exercise",
  "it-band-syndrome-outer-knee-pain",
  "knee-brace-taping-when-they-help",
  "acl-rehab-roadmap-return-to-sport",
  "acl-tear-without-surgery",
  "prehab-before-acl-surgery",
  "quadriceps-weakness-after-acl-surgery",
  "fear-of-reinjury-after-acl-surgery",
  "preventing-acl-injuries-warm-up",
  "shoulder-pain-gym-overhead-athletes",
  "shoulder-pain-bench-overhead-press",
  "rotator-cuff-tendinopathy-arm-pain",
  "swimmers-shoulder-cricket-bowling-shoulder-pain",
  "shoulder-pain-at-night-side-sleeping",
  "shoulder-dislocation-rehab",
  "runners-injury-guide-shin-heel-knee-hip",
  "shin-splints-vs-stress-fracture",
  "plantar-fasciitis-runners-heel-pain",
  "10k-half-marathon-injury-free-checklist",
  "gait-analysis-running-assessment",
  "achilles-tendinopathy-runners",
  "common-gym-injuries-prevention",
  "lower-back-pain-after-deadlifts-squats",
  "groin-strain-hip-flexor-pain",
  "elbow-pain-pull-ups-curls",
  "overtraining-syndrome-gym",
  "mobility-vs-flexibility-lifters",
  "what-happens-in-physiotherapy-session",
  "kinesio-taping-does-it-work",
  "blood-flow-restriction-training-rehab",
  "cupping-iastm-soft-tissue-tools",
  "trigger-points-muscle-knots",
  "passive-vs-active-physiotherapy-treatment",
  "physiotherapy-after-orthopaedic-surgery",
  "knee-replacement-rehab-at-home",
  "stiffness-after-plaster-cast",
  "rehab-after-shoulder-arthroscopy-rotator-cuff-repair",
  "physiotherapy-after-spine-surgery",
  "hip-fracture-recovery-seniors",
  "foot-ankle-wrist-elbow-overuse-pain",
  "chronic-ankle-instability",
  "mortons-neuroma-ball-of-foot-pain",
  "trigger-finger-locking-treatment",
  "de-quervains-thumb-pain",
  "tennis-elbow-without-tennis",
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
