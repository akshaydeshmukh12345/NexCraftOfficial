import { Clapperboard, Code2, Megaphone, Palette } from "lucide-react";

/**
 * @typedef {Object} ServiceCatalogItem
 * @property {string} number
 * @property {string} category
 * @property {string} title
 * @property {string} shortTitle
 * @property {string} description
 * @property {string} overview
 * @property {string[]} details
 * @property {string[]} menu
 * @property {string} suitableFor
 * @property {import("lucide-react").LucideIcon} icon
 * @property {string} visual
 * @property {string} visualLabel
 * @property {string} path
 */

/** @type {ServiceCatalogItem[]} */
export const serviceCatalog = [
  {
    number: "01",
    category: "Web Development",
    title: "Web Development",
    shortTitle: "DIGITAL EXPERIENCES",
    description:
      "Modern, responsive websites and digital experiences shaped around your brand and goals.",
    overview:
      "Websites, UI/UX implementation, landing pages and digital functionality.",
    details: [
      "Responsive websites",
      "UI/UX implementation",
      "Landing pages",
      "Website functionality",
    ],
    menu: [
      "Business Websites",
      "Web Applications",
      "E-commerce Stores",
      "Landing Pages",
      "Dashboards & Portals",
      "UI/UX Implementation",
      "API & CMS Integration",
      "Performance & Maintenance",
    ],
    suitableFor:
      "People and organizations looking to establish or improve a digital presence.",
    icon: Code2,
    visual: "web",
    visualLabel: "CODE / BUILD / LAUNCH",
    path: "/services/web-development",
  },

  {
    number: "02",
    category: "Digital Marketing",
    title: "Social Media & Digital Marketing",
    shortTitle: "BRAND CONNECTIONS",
    description:
      "SEO, Meta Ads, Google Ads and social media strategy to help brands get found, get clicks and grow.",
    overview:
      "SEO, Meta Ads and Google Ads at the core, backed by social media management, content strategy and performance reporting.",
    details: [
      "SEO (Search Engine Optimization)",
      "Meta Ads (Facebook & Instagram)",
      "Google Ads (Search, Display & YouTube)",
      "Social media management",
      "Content strategy & analytics",
    ],
    menu: [
      "SEO (Search Engine Optimization)",
      "Local SEO & Google Business Profile",
      "Meta Ads (Facebook & Instagram)",
      "Google Ads (Search, Display & YouTube)",
      "Social Media Management",
      "Content Strategy & Calendar",
      "Social Media Creatives",
      "Analytics & Performance Reports",
    ],
    suitableFor:
      "Brands looking to rank on Google, run Meta and Google Ads, and build a consistent social presence.",
    icon: Megaphone,
    visual: "marketing",
    visualLabel: "REACH / ENGAGE / CONNECT",
    path: "/services/social-media-marketing",
  },

  {
    number: "03",
    category: "Video Editing",
    title: "Video Editing",
    shortTitle: "MOTION & STORYTELLING",
    description:
      "Visual storytelling through thoughtful edits, motion and polished video content.",
    overview:
      "Short-form edits, promotional videos, post-production and motion graphics.",
    details: [
      "Short-form videos and reels",
      "Promotional videos",
      "Video post-production",
      "Motion graphics",
      "Visual storytelling",
    ],
    menu: [
      "Social Media Reels",
      "YouTube Video Editing",
      "Cinematic Editing",
      "Commercial & Product Ads",
      "Motion Graphics",
      "Sound Design & Audio Sync",
      "Color Grading",
      "Subtitles & Post-production",
    ],
    suitableFor:
      "Teams and creators who have a story or footage they want to shape into video.",
    icon: Clapperboard,
    visual: "video",
    visualLabel: "FRAME / MOTION / STORY",
    path: "/services/video-editing",
  },

  {
    number: "04",
    category: "Graphic Design",
    title: "Graphic Designing",
    shortTitle: "VISUAL IDENTITIES",
    description:
      "Purposeful visual communication, identity systems and creative design.",
    overview:
      "Branding, visual identity, social media designs and marketing creatives.",
    details: [
      "Brand identity",
      "Branding assets",
      "Social media designs",
      "Marketing creatives",
      "Typography and visual design",
    ],
    menu: [
      "Logo & Brand Identity",
      "Brand Guidelines & Visual Systems",
      "Social Media Creatives",
      "Marketing Collateral",
      "Print & Editorial Design",
      "Digital Ad Creatives",
      "Presentations & Stationery",
      "Typography & Layout Design",
    ],
    suitableFor:
      "Brands seeking a clear, consistent visual language across their materials.",
    icon: Palette,
    visual: "design",
    visualLabel: "IMAGINE / DESIGN / DEFINE",
    path: "/services/graphic-designing",
  },
];
