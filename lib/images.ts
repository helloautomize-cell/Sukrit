import aiManifestJson from "../public/images/ai/manifest.json";

export type ImageCrop = {
  src: string;
  width: number;
  height: number;
  spot: string | null;
};

export type AiManifestEntry = {
  slot: string;
  spot: string | null;
  crops: Record<string, ImageCrop>;
};

export const aiManifest = aiManifestJson as unknown as Record<string, AiManifestEntry>;

export function aiCrop(code: string, cropName: string): ImageCrop {
  const crop = aiManifest[code]?.crops[cropName];
  if (!crop) throw new Error(`Missing AI image crop: ${code} ${cropName}`);
  return crop;
}

export type ImageSlot = {
  slot: string;
  placeholder: string;
  finalFile: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  xy?: string;
  status: "final" | "placeholder";
};

function slot(
  code: string,
  cropName: string,
  slotName: string,
  placeholder: string,
  alt: string,
): ImageSlot {
  const crop = aiCrop(code, cropName);
  return {
    slot: slotName,
    placeholder,
    finalFile: `${code}-${cropName}.jpg`,
    src: crop.src,
    width: crop.width,
    height: crop.height,
    alt,
    status: "final",
  };
}

function webpSlot(
  code: string,
  cropName: string,
  slotName: string,
  placeholder: string,
  alt: string,
): ImageSlot {
  const image = slot(code, cropName, slotName, placeholder, alt);
  return {
    ...image,
    finalFile: image.finalFile.replace(/\.jpg$/, ".webp"),
    src: image.src.replace(/\.jpg$/, ".webp"),
  };
}

function picker(code: string, slotName: string, placeholder: string, alt: string): ImageSlot {
  const image = slot(code, "picker-4x5", slotName, placeholder, alt);
  const xy = aiCrop(code, "picker-4x5").spot;
  return xy ? { ...image, xy } : image;
}

export const imageSlots = {
  homeHeroDesktop: slot(
    "h-01",
    "hero-desktop",
    "home-hero-desktop",
    "/images/hero-a.webp",
    "Dr. Sukrit Debnath standing in the OptraCare treatment room",
  ),
  homeHeroMobile: slot(
    "h-02",
    "hero-mobile",
    "home-hero-mobile",
    "/images/hero-a-m.webp",
    "Dr. Sukrit Debnath standing in the OptraCare treatment room",
  ),
  homeFounderPortrait: slot(
    "h-03",
    "square",
    "home-founder-portrait",
    "/images/b1-13.webp",
    "Dr. Sukrit Debnath seated in the OptraCare clinic",
  ),
  reviewerHeadshot: slot(
    "h-04",
    "square",
    "reviewer-headshot",
    "/images/sukrit-p.webp",
    "Dr. Sukrit Debnath, MPT, physiotherapist",
  ),
  gateSpine: slot(
    "h-05",
    "4x3",
    "gate-spine",
    "/images/gate-spine.webp",
    "A physiotherapist assessing a seated patient’s neck and upper back",
  ),
  gateSports: slot(
    "h-06",
    "3x2",
    "gate-sports",
    "/images/gate-sports.webp",
    "A physiotherapist coaching a patient through a sports balance drill",
  ),
  callbackPhoto: slot(
    "h-07",
    "3x4",
    "callback-photo",
    "/images/sukrit-1.webp",
    "Dr. Sukrit Debnath writing notes at a clinic desk",
  ),
} satisfies Record<string, ImageSlot>;

export const firstVisitDialImages = [
  slot(
    "h-08a",
    "round",
    "first-visit-listen",
    "/images/b1-05.webp",
    "Dr. Sukrit Debnath listening to a patient during a consultation",
  ),
  slot(
    "h-08b",
    "round",
    "first-visit-assess",
    "/images/b1-10.webp",
    "Dr. Sukrit Debnath assessing a patient’s movement",
  ),
  {
    slot: "first-visit-treat",
    placeholder: "/images/b2-09.webp",
    finalFile: "h-08c.jpg",
    src: "/images/b2-09.webp",
    width: 0,
    height: 0,
    alt: "A physiotherapist treating a patient",
    status: "placeholder",
  } satisfies ImageSlot,
  slot(
    "h-08d",
    "round",
    "first-visit-plan",
    "/images/b2-06.webp",
    "Dr. Sukrit Debnath showing a treatment plan to a patient",
  ),
] satisfies ImageSlot[];

const backPainAlts = [
  "A man at his desk pressing a hand into his lower back",
  "A woman sitting stiffly on the edge of her bed holding her lower back",
  "A man holding his lower back and the back of his thigh",
  "A woman bent over a box, holding her lower back",
];
const backPainXy = ["67% 76%", "70% 58%", "39% 50%", "74% 48%"];

const conditionAlts: Record<string, string[]> = {
  neckPain: [
    "A person holding the side of a stiff neck",
    "A man sitting in bed and holding the side of his neck",
    "A woman holding the back of her neck and head",
    "Pain travelling from the neck into the arm",
  ],
  sciatica: [
    "A man getting out of a car and holding his lower back and buttock",
    "Shooting pain down the back of the leg",
    "A woman sitting and holding her tingling foot",
    "A man standing bent to one side and holding his lower back",
  ],
  slippedDisc: [
    "A man bent down to tie his shoe and holding his lower back",
    "A woman sneezing while holding her lower back",
    "An older man rising from a sofa and holding his lower back",
    "A woman holding an MRI scan and her lower back",
  ],
  frozenShoulder: [
    "A person reaching overhead toward a shelf",
    "A man reaching behind his back with shoulder discomfort",
    "A woman lying in bed and holding her painful shoulder",
    "A woman combing her hair with shoulder discomfort",
  ],
  kneePain: [
    "A man climbing stairs and holding his knee",
    "A woman kneeling on the floor and holding her knee",
    "A person with morning knee stiffness",
    "A woman sitting outdoors and holding her knee",
  ],
  repetitiveStrainInjury: [
    "A woman typing at a desk and holding her wrist",
    "A person with outer elbow pain while gripping",
    "A man holding his thumb while using a phone",
    "A woman looking at her tingling fingers",
  ],
  aclKneeInjuries: [
    "A footballer twisting during play and holding his knee",
    "A woman holding her knee while standing on stairs",
    "A man sitting on a sofa and holding his knee after surgery",
    "A player landing from a jump",
  ],
  shoulderInjuries: [
    "A cricket bowler holding his shoulder",
    "A person pressing a weight overhead",
    "A badminton player holding her shoulder",
    "A man sitting with his arm supported in a sling",
  ],
  ankleSprain: [
    "A woman crouching on a footpath and holding her ankle",
    "A man sitting on a sofa with an ice pack on his ankle",
    "A badminton player crouching on court and holding her ankle",
    "A woman sitting outdoors and adjusting tape around her ankle",
  ],
  runningInjuries: [
    "A runner bent forward and holding the front of his knee",
    "A runner crouching and holding her shin",
    "A man sitting on a bed and holding his heel",
    "A runner crouching and holding the back of her ankle",
  ],
  gymInjuries: [
    "A man in a gym holding his lower back near a barbell",
    "A man sitting in a gym and holding his shoulder",
    "A man squatting in a gym and holding his knee",
    "A man in a gym holding his elbow",
  ],
};

const conditionPrefixes: Record<string, string> = {
  neckPain: "neck",
  sciatica: "sciatica",
  slippedDisc: "disc",
  frozenShoulder: "shoulder",
  kneePain: "knee",
  repetitiveStrainInjury: "rsi",
  aclKneeInjuries: "acl",
  shoulderInjuries: "sshoulder",
  ankleSprain: "ankle",
  runningInjuries: "run",
  gymInjuries: "gym",
};

export type ConditionImage = ImageSlot & { xy: string };

export const conditionHeroImages: Record<string, ConditionImage[]> = {
  backPain: backPainAlts.map((alt, index) => ({
    slot: `back-pain-${index + 1}`,
    placeholder: `/images/bp-${index + 1}.webp`,
    finalFile: `bp-${index + 1}.webp`,
    src: `/images/bp-${index + 1}.webp`,
    width: 0,
    height: 0,
    alt,
    xy: backPainXy[index],
    status: "final",
  })),
  ...Object.fromEntries(
    Object.entries(conditionPrefixes).map(([key, prefix]) => [
      key,
      [1, 2, 3, 4].map((n) => {
        const code = `${prefix}-${n}`;
        if (aiManifest[code]) {
          return picker(
            code,
            `${key}-${n}`,
            `/images/${code}.webp`,
            conditionAlts[key][n - 1],
          ) as ConditionImage;
        }
        return {
          slot: `${key}-${n}`,
          placeholder: `/images/${code}.webp`,
          finalFile: `${code}.jpg`,
          src: `/images/${code}.webp`,
          width: 0,
          height: 0,
          alt: conditionAlts[key][n - 1],
          xy: "none",
          status: "placeholder",
        } satisfies ConditionImage;
      }),
    ]),
  ),
};

export const sukritSceneImages = {
  team: slot(
    "sk-02",
    "4x5",
    "team-founder-portrait",
    "/images/b1-13.webp",
    "Dr. Sukrit Debnath seated in the OptraCare clinic",
  ),
  visitReception: slot(
    "sk-04",
    "wide",
    "visit-reception",
    "/images/b2-05.webp",
    "Dr. Sukrit Debnath at the OptraCare reception counter",
  ),
  backPain: slot(
    "sk-06",
    "4x5",
    "back-pain-plan",
    "/images/b1-05.webp",
    "A physiotherapist treating a patient’s lower back on a treatment table",
  ),
  neckPain: slot(
    "sk-07",
    "4x5",
    "neck-pain-plan",
    "/images/b1-04.webp",
    "A physiotherapist assessing a seated patient’s neck",
  ),
  sciatica: slot(
    "sk-08",
    "4x5",
    "sciatica-plan",
    "/images/b1-05.webp",
    "A physiotherapist performing a straight leg raise test",
  ),
  frozenShoulder: slot(
    "sk-09",
    "4x5",
    "frozen-shoulder-plan",
    "/images/b1-05.webp",
    "A physiotherapist guiding a patient’s arm lift",
  ),
  kneePain: slot(
    "sk-10",
    "4x5",
    "knee-pain-plan",
    "/images/b1-10.webp",
    "A physiotherapist coaching a seated knee exercise",
  ),
  acl: slot(
    "sk-12",
    "4x5",
    "acl-plan",
    "/images/b1-10.webp",
    "A physiotherapist coaching a single-leg squat",
  ),
  returnToSport: slot(
    "sk-13",
    "wide",
    "return-to-sport",
    "/images/rehab-gym-1.webp",
    "A patient performing lateral hops during return-to-sport training",
  ),
  running: slot(
    "sk-14",
    "4x5",
    "running-plan",
    "/images/b1-10.webp",
    "A physiotherapist reviewing treadmill running with a patient",
  ),
  gym: slot(
    "sk-15",
    "4x5",
    "gym-plan",
    "/images/b2-07.webp",
    "A physiotherapist coaching a goblet squat in the rehab gym",
  ),
  shoulderInjuries: slot(
    "sk-16",
    "4x5",
    "shoulder-injuries-plan",
    "/images/b1-05.webp",
    "A physiotherapist guiding a cricket player’s shoulder movement",
  ),
  ankle: slot(
    "sk-17",
    "4x5",
    "ankle-plan",
    "/images/b1-10.webp",
    "A physiotherapist applying tape to a patient’s ankle",
  ),
  explaining: slot(
    "sk-19",
    "wide",
    "explaining",
    "/images/b1-02.webp",
    "A physiotherapist explaining a spine model to a patient",
  ),
  mriReview: slot(
    "sk-20",
    "4x5",
    "mri-review",
    "/images/b1-10.webp",
    "A physiotherapist reviewing an MRI scan with a patient",
  ),
  visitWelcome: webpSlot(
    "sk-22",
    "wide",
    "visit-welcome",
    "/images/b2-02.webp",
    "Dr. Sukrit Debnath welcoming patients at the OptraCare reception",
  ),
  successMoment: slot(
    "sk-23",
    "wide",
    "success-moment",
    "/images/b2-03.webp",
    "A physiotherapist and patient high-fiving in the rehab gym",
  ),
  planHandover: slot(
    "sk-24",
    "wide",
    "plan-handover",
    "/images/b1-07.webp",
    "A physiotherapist showing a phone-based treatment plan to a patient",
  ),
} satisfies Record<string, ImageSlot>;

export const pendingAiImageSlots = [
  "h-08c",
  "sk-05",
  "sk-11",
  "sk-18",
  "neck-4",
  "sciatica-2",
  "shoulder-1",
  "knee-3",
  "rsi-2",
  "acl-4",
  "sshoulder-2",
];
