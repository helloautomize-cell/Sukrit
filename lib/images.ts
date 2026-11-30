export type ImageSlot = {
  slot: string;
  placeholder: string;
  finalFile: string;
  alt: string;
  xy?: string;
  status: "final" | "placeholder";
};

export const imageSlots = {
  homeHeroDesktop: {
    slot: "home-hero-desktop",
    placeholder: "/images/hero-a.webp",
    finalFile: "h-01.webp",
    alt: "A physiotherapist assessing a patient in the OptraCare treatment room",
    status: "placeholder",
  },
  homeHeroMobile: {
    slot: "home-hero-mobile",
    placeholder: "/images/hero-a-m.webp",
    finalFile: "h-02.webp",
    alt: "A physiotherapist assessing a patient in the OptraCare treatment room",
    status: "placeholder",
  },
  homeFounderPortrait: {
    slot: "home-founder-portrait",
    placeholder: "/images/b1-13.webp",
    finalFile: "h-03.webp",
    alt: "Sukrit Debnath working with a patient at OptraCare",
    status: "placeholder",
  },
  reviewerHeadshot: {
    slot: "reviewer-headshot",
    placeholder: "/images/sukrit-p.webp",
    finalFile: "h-04.webp",
    alt: "Sukrit Debnath, MPT, Physiotherapist",
    status: "placeholder",
  },
  gateSpine: {
    slot: "gate-spine",
    placeholder: "/images/gate-spine.webp",
    finalFile: "h-05.webp",
    alt: "A physiotherapist checking a seated patient's neck and upper back",
    status: "placeholder",
  },
  gateSports: {
    slot: "gate-sports",
    placeholder: "/images/gate-sports.webp",
    finalFile: "h-06.webp",
    alt: "A physiotherapist guiding a wall squat with an exercise ball",
    status: "placeholder",
  },
  callbackPhoto: {
    slot: "callback-photo",
    placeholder: "/images/sukrit-1.webp",
    finalFile: "h-07.webp",
    alt: "Sukrit Debnath in the OptraCare clinic",
    status: "placeholder",
  },
} satisfies Record<string, ImageSlot>;

export const firstVisitDialImages = ["h-08a.webp", "h-08b.webp", "h-08c.webp", "h-08d.webp"];

export type ConditionImage = ImageSlot & { xy: string };

const backPainAlts = [
  "A man at his desk pressing a hand into his lower back",
  "A woman sitting stiffly on the edge of her bed holding her lower back",
  "A man holding his lower back and the back of his thigh",
  "A woman bent over a box, holding her lower back",
];
const backPainXy = ["67% 76%", "70% 58%", "39% 50%", "74% 48%"];

export const conditionHeroImages: Record<string, ConditionImage[]> = {
  backPain: backPainAlts.map((alt, index) => ({
    slot: `back-pain-${index + 1}`,
    placeholder: `/images/bp-${index + 1}.webp`,
    finalFile: `bp-${index + 1}.webp`,
    alt,
    xy: backPainXy[index],
    status: "final",
  })),
  neckPain: [
    {
      slot: "neck-pain-1",
      placeholder: "/images/neck-1.webp",
      finalFile: "neck-1.webp",
      alt: "A person holding the side of a stiff neck",
      xy: "70% 36%",
      status: "final",
    },
  ],
};

const conditionCodes = [
  "neck",
  "sciatica",
  "disc",
  "shoulder",
  "knee",
  "rsi",
  "acl",
  "sshoulder",
  "ankle",
  "run",
  "gym",
];

export const pendingAiImageSlots = [
  "h-01.webp",
  "h-02.webp",
  "h-03.webp",
  "h-04.webp",
  "h-05.webp",
  "h-06.webp",
  "h-07.webp",
  ...firstVisitDialImages,
  ...Array.from({ length: 23 }, (_, index) => `sk-${String(index + 2).padStart(2, "0")}.webp`),
  ...conditionCodes.flatMap((code) =>
    [1, 2, 3, 4]
      .map((n) => `${code}-${n}.webp`)
      .filter((file) => file !== "neck-1.webp"),
  ),
];
