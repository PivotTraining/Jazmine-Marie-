export const SITE_NAME = "Jazmine Marie";
export const SITE_TAGLINE = "Host. Speaker. Healing Advocate.";
export const SITE_DESCRIPTION =
  "Jazmine Marie is a host, speaker, and women's wellness voice helping women heal, grow, and step into wholeness through transformative spaces and the OvercomeHER Circle community.";
export const SITE_URL = "https://jazminemarie.com";

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Speaking", href: "/speaking" },
  { label: "OvercomeHER", href: "/overcomeher" },
  { label: "Resources", href: "/resources" },
  { label: "Contact", href: "/contact" },
] as const;

/**
 * There is one membership at one monthly price, and it opens everything in the
 * Circle. Change the price here and in Stripe together: stripePriceId is what
 * a member is actually charged.
 */
export const MEMBERSHIP = {
  name: "OvercomeHER Circle",
  tagline: "One membership, and every room is open to you",
  description:
    "Each month we walk through one healing theme together, with journal prompts, live sessions, and women who will check on you.",
  priceMonthly: 19.97,
  stripePriceId: "price_1TGfZBERWdPcDJ1ZZZHaFMpa",
  trialDays: 7,
  features: [
    "A new healing theme every month",
    "Weekly journal prompts + accountability check-ins",
    "Every community room, open to you from day one",
    "Monthly live community sessions",
    "Monthly virtual group gathering",
    "Guided group reflection + intentional conversation",
    "Guided challenges for building habits",
    "The ReadHER Book Club",
    "Integration activities + practice space",
    "Priority access to events",
  ],
  perfectFor: [
    "You're just getting started, or you've been doing the work and you're ready for more",
    "You learn best in community and honest conversation",
    "You want structure and consistency without pressure",
    "You want women around you who will help you stay accountable to your own growth",
  ],
  cta: "Join the Circle",
} as const;

export const COMMUNITY_ROOMS = [
  {
    name: "Welcome Room",
    slug: "welcome",
    description: "Introduce yourself and get welcomed into the community.",
    type: "discussion",
    icon: "Heart",
  },
  {
    name: "Monthly Theme",
    slug: "monthly-theme",
    description: "Each month we explore a new healing or growth theme together.",
    type: "discussion",
    icon: "Sparkles",
  },
  {
    name: "Prayer & Encouragement",
    slug: "prayer-encouragement",
    description: "A sacred space to share prayer requests and uplift one another.",
    type: "discussion",
    icon: "HandHeart",
  },
  {
    name: "ReadHER Book Club",
    slug: "book-club",
    description: "Monthly reads and devotional studies for soul-deep growth. Currently reading: The Let Them Theory by Mel Robbins.",
    type: "discussion",
    icon: "BookMarked",
  },
  {
    name: "Journaling & Reflection",
    slug: "journaling",
    description: "Guided prompts and space for deep personal reflection. Your journal is your mirror.",
    type: "discussion",
    icon: "BookOpen",
  },
  {
    name: "Healing Conversations",
    slug: "healing-conversations",
    description: "Real talk about real healing: shame, guilt, identity, and becoming.",
    type: "discussion",
    icon: "MessageCircle",
  },
  {
    name: "Teaching Replays",
    slug: "replays",
    description: "Full library of past workshops, teachings, and live session recordings.",
    type: "library",
    icon: "Play",
  },
  {
    name: "Moms, Marriage & Womanhood",
    slug: "moms-marriage-womanhood",
    description: "For the woman navigating motherhood, marriage, and identity.",
    type: "discussion",
    icon: "Users",
  },
  {
    name: "Announcements",
    slug: "announcements",
    description: "Community news, upcoming events, and important updates.",
    type: "announcement",
    icon: "Megaphone",
  },
  {
    name: "Events & Live Sessions",
    slug: "events",
    description: "Upcoming live gatherings, workshops, and special events.",
    type: "events",
    icon: "Calendar",
  },
] as const;

export const SIGNATURE_TOPICS = [
  "Overcoming Shame & Guilt",
  "Healing After Hardship",
  "The Power of Vulnerability",
  "Wholeness for High-Capacity Women",
  "Motherhood & Identity",
  "Self-Trust & Emotional Health",
  "Building Healing Communities",
  "Faith, Growth & Becoming",
] as const;

export const SOCIAL_LINKS = {
  instagram: "https://instagram.com/MRSJazmineMarie",
  facebook: "https://facebook.com/jazminemarie",
  youtube: "https://youtube.com/@jazminemarie",
  tiktok: "https://tiktok.com/@jazminemarie",
  overcomeher_ig: "https://instagram.com/IAMANOVERCOMEHER",
} as const;

// All images below are full-resolution. Low-res Canva thumbnails have been
// removed — if a new photo is added, keep it at 1200px wide or larger.
export const IMAGES = {
  // Logo (vector — scales cleanly at any size)
  overcomeherLogo: "/images/overcomeher-logo-pink.svg",
  overcomeherLogoAlt: "/images/overcomeher-logo-pink.svg",
  pinkBrushLogo: "/images/overcomeher-logo-pink.svg",

  // Jazmine portraits
  jazmineHero: "/images/jazmine-hero-new.jpg", // 1566x2008 — homepage hero
  jazmineAboutHero: "/images/jazmine-about-hero.jpg", // 896x1195 — about hero
  jazmineSpeakerCta: "/images/jazmine-speaker-cta.jpg", // 1620x1080 — hot pink, mic

  // Speaking & event photos
  speakingEvent1: "/images/speaking-event-1.jpg", // 2304x1536
  speakingEvent2: "/images/speaking-event-2.jpg", // 1620x1080
  speakingEvent3: "/images/speaking-event-3.jpg", // 3000x2000
  speakingEvent4: "/images/speaking-event-4.jpg", // 5184x3456
  speakingEvent5: "/images/speaking-event-5.jpg", // 4016x6016 (portrait)
  speakingEvent6: "/images/speaking-event-6.jpg", // 2624x3936 (portrait)

  // Community
  communityCelebration: "/images/community-3.jpg", // 1000x661
  communitySisterhood: "/images/community-4.jpg", // 388x257 — TODO: needs higher-res original
} as const;
