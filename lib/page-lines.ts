// One "Related treatment" line for guides and answers that do not link to a treatment in their own text.
const treatmentLabels = {
  "manual-therapy": "Manual therapy for stiff, painful joints",
  "exercise-therapy": "Exercise therapy for pain and injury",
  "dry-needling": "Dry needling for tight muscle knots",
  "cold-laser-therapy": "Cold laser therapy for pain and swelling",
  "strength-and-conditioning": "Strength and conditioning for sport and daily life",
  "post-surgery-rehab": "Post-surgery rehab, week by week",
} as const;

type Treatment = keyof typeof treatmentLabels;

const relatedTreatment: Record<string, Treatment> = {
  "bengaluru-commute-back-pain": "manual-therapy",
  "leg-numbness-weakness-nerve-pain-urgent": "exercise-therapy",
  "mri-report-disc-bulge-protrusion-extrusion": "exercise-therapy",
  "shoulder-pain-at-night-side-sleeping": "manual-therapy",
  "sleeping-positions-sciatica-disc-pain": "exercise-therapy",
  "standing-desk-vs-chair-posture-pain": "exercise-therapy",
  "work-from-home-setup-back-pain": "manual-therapy",
  "answers/ankle-sprain-badminton-physiotherapy": "strength-and-conditioning",
  "answers/back-pain-after-sitting-at-desk": "manual-therapy",
  "answers/cervical-radiculopathy-arm-tingling": "manual-therapy",
  "answers/dry-needling-shock-wave-cold-laser-compared": "dry-needling",
  "answers/gym-pain-stop-exercising": "strength-and-conditioning",
  "answers/laptop-neck-pain-posture": "manual-therapy",
  "answers/lower-back-pain-physiotherapy-koramangala": "manual-therapy",
  "answers/lumbar-strain-physiotherapist-or-orthopaedic": "exercise-therapy",
  "answers/neck-pain-stiffness-physiotherapy": "manual-therapy",
  "answers/pulled-muscle-running-recovery": "exercise-therapy",
  "answers/recurring-sports-injury-rehabilitation": "strength-and-conditioning",
  "answers/repetitive-strain-injury-treatment": "exercise-therapy",
  "answers/return-to-sport-after-injury": "strength-and-conditioning",
  "answers/sciatica-physiotherapy-treatment": "exercise-therapy",
  "answers/slipped-disc-physiotherapy-without-surgery": "exercise-therapy",
  "answers/spine-surgery-advised-physiotherapy-assessment-first": "post-surgery-rehab",
  "answers/sports-injury-physiotherapy-bangalore": "strength-and-conditioning",
  "answers/tension-headache-neck-physiotherapy": "manual-therapy",
  "answers/wrist-forearm-pain-typing": "exercise-therapy",
};

export function withRelatedTreatment(html: string, page: string) {
  const slug = relatedTreatment[page];
  if (!slug) return html;
  return html.replace(
    "</article>",
    () =>
      `<p class="ar-rel"><b>Related treatment:</b> <a href="/${slug}/">${treatmentLabels[slug]}</a></p></article>`,
  );
}

const consentLine = "I agree to be contacted by OptraCare about this request.";

// Adds the privacy policy link to the consent line of every call-back form.
export function withPrivacyLink(html: string) {
  return html.replaceAll(
    consentLine,
    `${consentLine} See our <a href="/privacy-policy/">privacy policy</a>.`,
  );
}
