export type ConditionNavItem = {
  icon: string;
  title: string;
  description: string;
  href: string;
};

export type ConditionNavGroup = {
  key: "spine" | "sports";
  label: string;
  shortLabel: string;
  dotColor: string;
  hubHref: string;
  featureImage: string;
  featureTag: string;
  featureTitle: string;
  items: ConditionNavItem[];
};

export type TreatmentNavItem = {
  icon: string;
  title: string;
  description: string;
  href: string;
  group: "hands" | "move" | "tech" | "home";
};

export const conditionGroups: ConditionNavGroup[] = [
  {
    key: "spine",
    label: "Spine & Joint Care",
    shortLabel: "Spine & Joint",
    dotColor: "var(--blue)",
    hubHref: "/spine-and-joint-care/",
    featureImage: "/images/stage-1-desk-768.webp",
    featureTag: "Desk pain, stiff joints and nerve pain",
    featureTitle: "Explore Spine & Joint Care",
    items: [
      {
        icon: "back",
        title: "Back pain",
        description: "Low back ache, stiffness, flare-ups",
        href: "/back-pain/",
      },
      {
        icon: "neck",
        title: "Neck pain",
        description: "Desk neck, headaches, stiffness",
        href: "/neck-pain/",
      },
      {
        icon: "sciatica",
        title: "Sciatica",
        description: "Pain running down the leg",
        href: "/sciatica/",
      },
      {
        icon: "disc",
        title: "Slipped disc",
        description: "Disc bulges and nerve irritation",
        href: "/slipped-disc/",
      },
      {
        icon: "shoulder",
        title: "Frozen shoulder",
        description: "Stiff, painful shoulder",
        href: "/frozen-shoulder/",
      },
      {
        icon: "knee",
        title: "Knee pain",
        description: "Arthritis and everyday knee pain",
        href: "/knee-pain/",
      },
      {
        icon: "rsi",
        title: "Repetitive strain",
        description: "Wrist, elbow and hand overuse",
        href: "/repetitive-strain-injury/",
      },
    ],
  },
  {
    key: "sports",
    label: "Sports Physio",
    shortLabel: "Sports",
    dotColor: "var(--green-logo)",
    hubHref: "/sports-physiotherapy/",
    featureImage: "/images/stage-3-field-768.webp",
    featureTag: "Injuries, rehab and return to sport",
    featureTitle: "Explore Sports Physio",
    items: [
      {
        icon: "knee",
        title: "ACL and knee injuries",
        description: "Ligament tears, surgery and return",
        href: "/acl-knee-injuries/",
      },
      {
        icon: "shoulder",
        title: "Shoulder injuries",
        description: "Dislocation, rotator cuff, impingement",
        href: "/shoulder-injuries/",
      },
      {
        icon: "ankle",
        title: "Ankle sprain",
        description: "Rolled ankles that keep giving way",
        href: "/ankle-sprain/",
      },
      {
        icon: "run",
        title: "Running injuries",
        description: "Shin, knee and heel pain",
        href: "/running-injuries/",
      },
      {
        icon: "gym",
        title: "Gym injuries",
        description: "Lifting strains and tweaks",
        href: "/gym-injuries/",
      },
    ],
  },
];

export const treatments: TreatmentNavItem[] = [
  {
    icon: "manual",
    title: "Manual therapy",
    description: "Frees stiff joints and tight tissue",
    href: "/manual-therapy/",
    group: "hands",
  },
  {
    icon: "needling",
    title: "Dry needling",
    description: "Releases tight, painful knots",
    href: "/dry-needling/",
    group: "hands",
  },
  {
    icon: "exercise",
    title: "Exercise therapy",
    description: "Builds the strength that keeps pain away",
    href: "/exercise-therapy/",
    group: "move",
  },
  {
    icon: "sc",
    title: "Strength & conditioning",
    description: "Makes you more robust for the long run",
    href: "/strength-and-conditioning/",
    group: "move",
  },
  {
    icon: "postop",
    title: "Post-surgery rehab",
    description: "Follows your surgeon's plan, week by week",
    href: "/post-surgery-rehab/",
    group: "move",
  },
  {
    icon: "laser",
    title: "Cold laser",
    description: "Eases pain and swelling without touching",
    href: "/cold-laser-therapy/",
    group: "tech",
  },
  {
    icon: "shock",
    title: "Shockwave therapy",
    description: "Wakes up slow-healing tendons",
    href: "/shockwave-therapy/",
    group: "tech",
  },
  {
    icon: "insoles",
    title: "Custom 3D-printed insoles",
    description: "Changes how load travels up your legs",
    href: "/custom-insoles/",
    group: "tech",
  },
  {
    icon: "home",
    title: "Home physiotherapy",
    description: "Care at home when travel is hard",
    href: "/home-physiotherapy/",
    group: "home",
  },
];

export const treatmentGroupLabels = {
  hands: "Hands-on",
  move: "Movement",
  tech: "Technology",
  home: "At home",
} as const;

export const mainLinks = [
  { label: "Team", href: "/team/" },
  { label: "Guide", href: "/patient-guide/" },
  { label: "FAQs", href: "/answers/" },
  { label: "Visit us", href: "/visit/" },
] as const;
