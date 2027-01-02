import type { Service } from "../../services/baseApi";
import {
  AppWindow, CalendarDays, ChartNoAxesCombined, Clapperboard, Code2,
  Database, Film, Globe2, Image, LayoutPanelTop,
  Megaphone, MessagesSquare, MonitorSmartphone, Palette, PanelsTopLeft, PenTool,
  Plug, Presentation, Radio, Server, Shapes, Smartphone, Speech,
  SwatchBook, Target, Video, WandSparkles, AudioLines, Wrench, type LucideIcon,
} from "lucide-react";

export type Preview = "timeline" | "reel" | "promo" | "motion" | "effects" | "grading" | "audio" | "social";
type Offering = [icon: LucideIcon, description: string, tags: string[], preview?: Preview];

// Match by title so changing the order in the CMS keeps each preview with its service.
export const offerings = new Map<string, Offering>([
  ["Custom Website Development", [Globe2, "Build pages and features around the way customers explore your business.", ["Site structure", "Custom pages"]]],
  ["Responsive Web Design", [MonitorSmartphone, "Adapt menus, images and layouts to fit phones, tablets and desktops.", ["Layout", "Touch controls"]]],
  ["Frontend Development", [Code2, "Turn design files into interactive pages with reusable interface components.", ["Components", "Interactions"]]],
  ["Backend Development", [Server, "Handle requests, validate form entries and run business rules on the server.", ["Server logic", "Validation"]]],
  ["Full-Stack Web Applications", [AppWindow, "Connect screens, server logic and stored data for complete user workflows.", ["User flows", "Data"]]],
  ["API Integration", [Plug, "Connect your website to external tools so information moves between systems.", ["APIs", "Data sync"]]],
  ["Database Development", [Database, "Structure records and relationships so your app can store and retrieve data.", ["Data models", "Queries"]]],
  ["Website Maintenance and Optimization", [Wrench, "Fix broken features, update dependencies and improve page load times.", ["Updates", "Speed"]]],

  ["Social Media Strategy", [Target, "Choose channels, content themes and goals based on who you want to reach.", ["Audience", "Channels"]]],
  ["Content Planning and Calendars", [CalendarDays, "Map topics and formats to publishing dates, launches and seasonal events.", ["Topics", "Schedule"]]],
  ["Social Media Management", [Radio, "Coordinate posts and account updates across your social channels.", ["Publishing", "Profiles"]]],
  ["Creative Post Design", [PanelsTopLeft, "Pair headlines and visuals in posts and carousels sized for each feed.", ["Feed posts", "Carousels"]]],
  ["Campaign Planning", [Megaphone, "Plan a sequence of posts from the first teaser through launch and follow-up.", ["Launches", "Milestones"]]],
  ["Audience Engagement", [MessagesSquare, "Use questions, polls and replies to start conversations with followers.", ["Polls", "Replies"]]],
  ["Brand Communication", [Speech, "Keep captions and responses consistent with the way your brand speaks.", ["Voice", "Messaging"]]],
  ["Performance Monitoring", [ChartNoAxesCombined, "Compare reach and interactions to see which posts deserve a follow-up.", ["Reach", "Engagement"]]],

  ["Brand Identity Design", [SwatchBook, "Define colours, typography and visual rules that work together across formats.", ["Colour", "Type"]]],
  ["Logo Design", [PenTool, "Develop a distinctive mark that stays legible from profile icons to signage.", ["Wordmark", "Symbol"]]],
  ["Social Media Creatives", [Image, "Adapt brand artwork into coordinated feed posts, stories and cover images.", ["Stories", "Covers"]]],
  ["Marketing and Promotional Graphics", [Megaphone, "Use visual hierarchy to draw attention to an offer and its next step.", ["Offers", "Campaigns"]]],
  ["Banner and Poster Design", [LayoutPanelTop, "Balance headlines, imagery and event details for wide and tall displays.", ["Banners", "Posters"]]],
  ["Business Presentations", [Presentation, "Organise ideas and data into slides with a clear reading order.", ["Slide decks", "Charts"]]],
  ["Digital Advertising Creatives", [Target, "Fit product imagery, copy and calls to action into different ad placements.", ["Display ads", "Social ads"]]],
  ["Custom Visual Assets", [Shapes, "Create a matching set of icons, patterns and illustrations for your brand.", ["Icons", "Illustration"]]],

  ["Professional Video Editing", [Film, "Select the strongest takes and trim each scene to keep the story moving.", ["Sequencing", "Pacing"], "timeline"]],
  ["Reels and Short-Form Videos", [Smartphone, "Frame footage vertically and time captions and cuts to the beat.", ["9:16", "Captions"], "reel"]],
  ["Promotional Videos", [Clapperboard, "Cut product close-ups and demonstrations into a short pitch with a clear next step.", ["Product shots", "Launches"], "promo"]],
  ["Motion Graphics", [Shapes, "Animate titles, logos and shapes to guide attention through each scene.", ["Keyframes", "Titles"], "motion"]],
  ["Transitions and Visual Effects", [WandSparkles, "Blend shots with masks, tracked overlays and transitions timed to movement.", ["Masks", "Tracking"], "effects"]],
  ["Color Correction and Grading", [Palette, "Match exposure across shots, then shape the mood with colour and contrast.", ["Exposure", "Contrast"], "grading"]],
  ["Audio Enhancement", [AudioLines, "Reduce background noise and balance dialogue with music and effects.", ["Dialogue", "Mixing"], "audio"]],
  ["Social Media Video Content", [Video, "Reframe each edit for different feeds while keeping captions in view.", ["Feed", "Stories"], "social"]],
]);

export const audienceCopy: Record<Service["category"], Record<string, string>> = {
  "web-development": {
    "Startups and Entrepreneurs": "Launch a site that explains your idea and collects early sign-ups.",
    "Small and Medium Businesses": "Help customers find your services, hours and booking options.",
    "Established Companies": "Update your website and connect it to the tools your teams use.",
    "Personal Brands and Professionals": "Showcase your work and give clients a clear way to get in touch.",
    "Businesses Building Digital Products": "Take users from sign-up to their first task in a custom web app.",
  },
  "digital-marketing": {
    "Startups and Small Businesses": "Introduce your business with a consistent schedule of posts.",
    "Personal Brands": "Turn your expertise into posts that sound like you.",
    "Growing Companies": "Plan campaigns around new products and track audience response.",
    "Creators and Entrepreneurs": "Build a content calendar around your ideas and launches.",
    "Businesses Building Online Visibility": "Reach new audiences with posts tailored to each platform.",
  },
  "video-editing": {
    "Content Creators": "Shape raw footage into tightly paced videos and short clips.",
    "Influencers and Personal Brands": "Keep your style consistent across reels and collaborations.",
    "Businesses and Startups": "Show your product in action with demos and launch videos.",
    "Marketing Teams": "Adapt a campaign video into cuts for different channels.",
    "Brands Requiring Promotional Content": "Combine product shots, titles and sound into a short ad.",
  },
  "graphic-design": {
    "Startups and Entrepreneurs": "Start with a logo, colour palette and type that work together.",
    "Small and Medium Businesses": "Give your menus, flyers and social posts a consistent look.",
    "Established Brands": "Extend your brand guidelines to new campaigns and formats.",
    "Content Creators": "Make your series recognisable with custom covers and thumbnails.",
    "Marketing and Creative Teams": "Turn a campaign brief into matching ads, banners and slides.",
  },
};

export function topicSlug(title: string) {
  return title.trim().toLowerCase().replaceAll("&", "and").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
}

export const expertiseByCategory = {
  "web-development": [
    {
      title: "Frontend Development",
      description:
        "Building responsive and interactive interfaces with attention to usability, performance and visual consistency.",
      skills: ["React", "JavaScript", "Responsive UI"],
    },
    {
      title: "Backend Development",
      description:
        "Developing application logic and server-side functionality to support reliable digital experiences.",
      skills: ["Node.js", "Express", "REST APIs"],
    },
    {
      title: "Database Integration",
      description:
        "Structuring and integrating application data to support business functionality and information management.",
      skills: ["MongoDB", "Data Modelling", "Integration"],
    },
    {
      title: "Performance & Experience",
      description:
        "Improving accessibility, responsiveness and the overall experience across different devices.",
      skills: ["Optimisation", "Accessibility", "Cross-device UI"],
    },
  ],
  "digital-marketing": [
    {
      title: "Social Media Strategy",
      description:
        "Developing a structured direction for your brand's social media presence, communication and content.",
      skills: ["Platform Planning", "Content Calendar", "Brand Positioning"],
    },
    {
      title: "Audience Research",
      description:
        "Understanding your audience and identifying relevant opportunities to improve reach and engagement.",
      skills: ["Audience Analysis", "Market Research", "Competitor Insights"],
    },
    {
      title: "Creative Content",
      description:
        "Creating platform-focused content that communicates your message with consistency and clarity.",
      skills: ["Creative Planning", "Visual Content", "Copywriting"],
    },
    {
      title: "Campaign Performance",
      description:
        "Monitoring campaign activity and using performance information to guide ongoing improvements.",
      skills: ["Campaign Tracking", "Analytics", "Performance Reports"],
    },
  ],
  "video-editing": [
    {
      title: "Video Storytelling",
      description:
        "Structuring footage into a clear narrative with attention to pacing, sequence and audience experience.",
      skills: ["Story Structure", "Scene Selection", "Visual Flow"],
    },
    {
      title: "Creative Editing",
      description:
        "Combining footage, transitions and visual elements to create a cohesive final video.",
      skills: ["Video Cuts", "Transitions", "Editing Flow"],
    },
    {
      title: "Motion & Visuals",
      description:
        "Adding motion elements and visual treatments to support the message and presentation.",
      skills: ["Motion Graphics", "Visual Effects", "Titles"],
    },
    {
      title: "Audio & Colour",
      description:
        "Refining the sound and visual appearance to bring consistency to the final output.",
      skills: ["Sound Design", "Audio Editing", "Colour Grading"],
    },
  ],
  "graphic-design": [
    {
      title: "Visual Identity",
      description:
        "Creating a consistent visual direction that helps communicate your brand's character and values.",
      skills: ["Logo Design", "Brand Elements", "Visual Systems"],
    },
    {
      title: "Creative Composition",
      description:
        "Combining visual elements with a clear design structure and purposeful creative direction.",
      skills: ["Layout Design", "Composition", "Visual Balance"],
    },
    {
      title: "Typography Systems",
      description:
        "Using typography and hierarchy to make information clear, readable and visually consistent.",
      skills: ["Font Selection", "Typography", "Text Hierarchy"],
    },
    {
      title: "Digital & Print Design",
      description:
        "Developing visual assets suited to digital communication and print-based brand materials.",
      skills: ["Digital Creatives", "Print Design", "Marketing Graphics"],
    },
  ],
} satisfies Record<Service["category"], { title: string; description: string; skills: string[]; }[]>;

export const deliverablesByCategory = {
  "web-development": [
    {
      title: "Responsive Website Interface",
      description:
        "Layouts that adapt cleanly across desktop, tablet and mobile screens.",
    },
    {
      title: "Custom Website Functionality",
      description:
        "Purpose-built features shaped around your business workflow and goals.",
    },
    {
      title: "User-friendly Navigation",
      description:
        "A clear structure that helps visitors find information quickly and easily.",
    },
    {
      title: "Frontend Development",
      description:
        "Interactive, accessible interfaces built with modern web practices.",
    },
    {
      title: "Backend Integration",
      description:
        "APIs, databases and server logic connected to support the experience.",
    },
    {
      title: "Testing & Refinement",
      description:
        "Quality checks, fixes and final polish completed before launch.",
    },
  ],
  "digital-marketing": [
    {
      title: "Social Media Strategy",
      description:
        "A clear direction for platforms, content and brand communication.",
    },
    {
      title: "Content Planning",
      description:
        "Structured calendars that keep publishing consistent and purposeful.",
    },
    {
      title: "Creative Content",
      description:
        "Platform-ready posts that reflect your brand voice and message.",
    },
    {
      title: "Campaign Management",
      description:
        "Coordinated campaigns designed around your business goals.",
    },
    {
      title: "Audience Research",
      description:
        "Insights into who you speak to and where they spend their time.",
    },
    {
      title: "Performance Reporting",
      description:
        "Simple reports that connect activity to meaningful results.",
    },
  ],
  "video-editing": [
    {
      title: "Edited Video Content",
      description:
        "Clean, engaging edits shaped for your audience, message and platform.",
    },
    {
      title: "Social Media Reels",
      description:
        "Short-form vertical videos built to capture attention and keep it.",
    },
    {
      title: "YouTube Videos",
      description:
        "Structured long-form edits with pacing that keeps viewers watching.",
    },
    {
      title: "Cinematic Edits",
      description:
        "Story-driven sequences with thoughtful transitions and visual rhythm.",
    },
    {
      title: "Motion & Sound Design",
      description:
        "Graphics, effects and audio treatments that elevate the story.",
    },
    {
      title: "Colour Grading",
      description:
        "Consistent colour and mood that strengthen the overall visual tone.",
    },
  ],
  "graphic-design": [
    {
      title: "Logo & Brand Identity",
      description:
        "A distinct visual mark that reflects your brand's personality and values.",
    },
    {
      title: "Brand Visual Elements",
      description:
        "Colour, typography and graphic elements that create a consistent look.",
    },
    {
      title: "Social Media Creatives",
      description:
        "Scroll-stopping visuals designed for each social media platform.",
    },
    {
      title: "Marketing Collateral",
      description:
        "Brochures, decks and campaign materials that stay consistently on-brand.",
    },
    {
      title: "Typography & Layout",
      description:
        "Clear hierarchy and composition that make information easy to read.",
    },
    {
      title: "Digital Graphics",
      description:
        "Campaign and web graphics prepared for digital channels and formats.",
    },
  ],
} satisfies Record<Service["category"], { title: string; description: string; }[]>;

export type Topic = { title: string; intro: string; audience: boolean; tags: string[] };

export function getTopics(service: Service) {
  const { category } = service;
  const topics = new Map<string, Topic>();
  for (const [lines, audience] of [[service.details, false], [service.suitableFor, true]] as const) {
    for (const line of lines) {
      const [title, description, tags] = line.split(" | ").map(part => part.trim());
      const fallback = audience ? audienceCopy[category][title] : offerings.get(title)?.[1];
      topics.set(topicSlug(title), {
        title, audience, intro: description || fallback || service.description,
        tags: tags?.split(",").map(tag => tag.trim()).filter(Boolean) ?? [],
      });
    }
  }
  for (const item of [...expertiseByCategory[category], ...deliverablesByCategory[category]]) {
    const slug = topicSlug(item.title);
    if (!topics.has(slug)) topics.set(slug, { title: item.title, intro: item.description, audience: false, tags: [] });
  }
  return topics;
}
