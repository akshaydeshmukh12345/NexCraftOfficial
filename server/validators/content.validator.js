import ApiError from "../utils/ApiError.js";
import {
  email,
  numberInRange,
  objectId,
  objectIdArray,
  oneOf,
  slugify,
  stringArray,
  text,
} from "./helpers.js";

export const SERVICE_CATEGORIES = [
  "web-development",
  "digital-marketing",
  "video-editing",
  "graphic-design",
];

function has(source, key) {
  return Object.prototype.hasOwnProperty.call(source, key);
}

function ensureNotEmpty(payload, message) {
  if (Object.keys(payload).length === 0) {
    throw ApiError.badRequest(message);
  }
  return payload;
}

// ---------------------------------------------------------------- portfolio

const PORTFOLIO_TEXT_FIELDS = [
  ["category", 100],
  ["client", 200],
  ["tagline", 300],
  ["liveUrl", 2048],
  ["description", 5000],
  ["targetAudience", 300],
  ["timeline", 100],
  ["budget", 100],
  ["caseStudy", 20000],
  ["heroImage", 500],
  ["metaTitle", 160],
  ["metaDescription", 320],
];

function validatePortfolioUrls(payload) {
  const { liveUrl } = payload;
  if (liveUrl && (!/^https?:\/\/[^/?#@\\\s]+(?:[/?#][^\\\s]*)?$/i.test(liveUrl) || !URL.canParse(liveUrl))) {
    throw ApiError.badRequest("Enter a valid HTTP or HTTPS live project URL.");
  }

  for (const url of [payload.heroImage, ...(payload.processImages || [])]) {
    if (!url) continue;
    if (/^\/(?![\/\\])/.test(url)) continue;
    if (!/^https?:\/\//i.test(url) || !URL.canParse(url)) {
      throw ApiError.badRequest("Use an HTTP, HTTPS or site-relative image URL.");
    }
  }
  return payload;
}

export function validatePortfolioCreate(body = {}) {
  const title = text(body.title, {
    field: "Project title",
    required: true,
    max: 200,
  });

  const payload = {
    title,
    slug: slugify(body.slug || title),
    goals: stringArray(body.goals, { field: "Goals", maxItems: 30 }) || [],
    technologies:
      stringArray(body.technologies, { field: "Technologies", maxItems: 50 }) ||
      [],
    services: objectIdArray(body.services, { field: "Services" }) || [],
    processImages:
      stringArray(body.processImages, {
        field: "Process images",
        maxItems: 20,
        maxLength: 1000,
      }) || [],
    order: numberInRange(body.order, {
      field: "Order",
      min: 0,
      max: 100000,
      fallback: 0,
    }),
  };

  for (const [field, max] of PORTFOLIO_TEXT_FIELDS) {
    payload[field] = text(body[field], { field, max });
  }

  return validatePortfolioUrls(payload);
}

export function validatePortfolioUpdate(body = {}) {
  const payload = {};

  if (has(body, "title")) {
    payload.title = text(body.title, {
      field: "Project title",
      required: true,
      max: 200,
    });
  }

  if (has(body, "slug")) {
    payload.slug = slugify(body.slug);
  }

  for (const [field, max] of PORTFOLIO_TEXT_FIELDS) {
    if (has(body, field)) {
      payload[field] = text(body[field], { field, max });
    }
  }

  if (has(body, "goals")) {
    payload.goals =
      stringArray(body.goals, { field: "Goals", maxItems: 30 }) || [];
  }

  if (has(body, "technologies")) {
    payload.technologies =
      stringArray(body.technologies, {
        field: "Technologies",
        maxItems: 50,
      }) || [];
  }

  if (has(body, "services")) {
    payload.services = objectIdArray(body.services, { field: "Services" }) || [];
  }

  if (has(body, "processImages")) {
    payload.processImages =
      stringArray(body.processImages, {
        field: "Process images",
        maxItems: 20,
        maxLength: 1000,
      }) || [];
  }

  if (has(body, "order")) {
    payload.order = numberInRange(body.order, {
      field: "Order",
      min: 0,
      max: 100000,
      fallback: 0,
    });
  }

  return validatePortfolioUrls(ensureNotEmpty(payload, "No valid portfolio fields were provided"));
}

// -------------------------------------------------------------- testimonial

function testimonialPhoto(value) {
  const url = text(value, { field: "Client photo URL", max: 2048 });
  if (!url || /^\/api\/insights\/images\/[a-f0-9]{24}$/.test(url)) return url;
  if (!url.startsWith("https://") || !URL.canParse(url) || new URL(url).username || new URL(url).password) {
    throw ApiError.badRequest("Use a public HTTPS URL for the client photo");
  }
  return url;
}

function testimonialRating(value) {
  if (value == null || value === "") return { rating: null, ratingConfirmed: false };
  if (![1, 2, 3, 4, 5, "1", "2", "3", "4", "5"].includes(value)) {
    throw ApiError.badRequest("Choose a whole rating from 1 to 5");
  }
  return { rating: Number(value), ratingConfirmed: true };
}

export function validateTestimonialCreate(body = {}) {
  return {
    name: text(body.name, { field: "Name", required: true, max: 200 }),
    title: text(body.title, { field: "Role", max: 200 }),
    photoUrl: testimonialPhoto(body.photoUrl),
    company: text(body.company, { field: "Company", max: 200 }),
    content: text(body.content, {
      field: "Content",
      required: true,
      max: 5000,
    }),
    ...testimonialRating(body.rating),
    project: objectId(body.project, { field: "Project" }),
    order: numberInRange(body.order, {
      field: "Order",
      min: 0,
      max: 100000,
      fallback: 0,
    }),
  };
}

export function validateTestimonialUpdate(body = {}) {
  const payload = {};

  if (has(body, "name")) {
    payload.name = text(body.name, {
      field: "Name",
      required: true,
      max: 200,
    });
  }

  if (has(body, "title")) {
    payload.title = text(body.title, { field: "Role", max: 200 });
  }

  if (has(body, "photoUrl")) payload.photoUrl = testimonialPhoto(body.photoUrl);
  if (has(body, "company")) {
    payload.company = text(body.company, { field: "Company", max: 200 });
  }

  if (has(body, "content")) {
    payload.content = text(body.content, {
      field: "Content",
      required: true,
      max: 5000,
    });
  }

  if (has(body, "rating")) {
    Object.assign(payload, testimonialRating(body.rating));
  }

  if (has(body, "project")) {
    payload.project = objectId(body.project, { field: "Project" });
  }

  if (has(body, "order")) {
    payload.order = numberInRange(body.order, {
      field: "Order",
      min: 0,
      max: 100000,
      fallback: 0,
    });
  }

  return ensureNotEmpty(payload, "No valid testimonial fields were provided");
}

// ---------------------------------------------------------------------- faq

export function validateFaqCreate(body = {}) {
  return {
    question: text(body.question, {
      field: "Question",
      required: true,
      max: 500,
    }),
    answer: text(body.answer, {
      field: "Answer",
      required: true,
      max: 5000,
    }),
    category: text(body.category, { field: "Category", max: 100 }),
    order: numberInRange(body.order, {
      field: "Order",
      min: 0,
      max: 100000,
      fallback: 0,
    }),
  };
}

export function validateFaqUpdate(body = {}) {
  const payload = {};

  if (has(body, "question")) {
    payload.question = text(body.question, {
      field: "Question",
      required: true,
      max: 500,
    });
  }

  if (has(body, "answer")) {
    payload.answer = text(body.answer, {
      field: "Answer",
      required: true,
      max: 5000,
    });
  }

  if (has(body, "category")) {
    payload.category = text(body.category, { field: "Category", max: 100 });
  }

  if (has(body, "order")) {
    payload.order = numberInRange(body.order, {
      field: "Order",
      min: 0,
      max: 100000,
      fallback: 0,
    });
  }

  return ensureNotEmpty(payload, "No valid FAQ fields were provided");
}

// ------------------------------------------------------------------ service

export function validateServiceCreate(body = {}) {
  const title = text(body.title, {
    field: "Service title",
    required: true,
    max: 200,
  });
  const category = oneOf(body.category, SERVICE_CATEGORIES, {
    field: "Category",
  });

  if (!category) {
    throw ApiError.badRequest("Category is required");
  }

  return {
    title,
    slug: slugify(body.slug || title),
    category,
    shortTitle: text(body.shortTitle, { field: "Short title", max: 100 }),
    description: text(body.description, {
      field: "Description",
      required: true,
      max: 5000,
    }),
    overview: text(body.overview, { field: "Overview", max: 5000 }),
    details: stringArray(body.details, { field: "Details", maxItems: 30 }) || [],
    suitableFor:
      stringArray(body.suitableFor, { field: "Suitable for", maxItems: 30 }) ||
      [],
    icon: text(body.icon, { field: "Icon", max: 100 }),
    visual: text(body.visual, { field: "Visual", max: 100 }) || "design",
    visualLabel: text(body.visualLabel, { field: "Visual label", max: 200 }),
    order: numberInRange(body.order, {
      field: "Order",
      min: 0,
      max: 100000,
      fallback: 0,
    }),
    metaTitle: text(body.metaTitle, { field: "Meta title", max: 160 }),
    metaDescription: text(body.metaDescription, {
      field: "Meta description",
      max: 320,
    }),
  };
}

// ------------------------------------------------------------ privacy policy

const MAX_PRIVACY_SECTIONS = 30;

function validatePrivacySections(value) {
  if (value === undefined || value === null) {
    return [];
  }

  if (!Array.isArray(value)) {
    throw ApiError.badRequest("Sections must be a list");
  }

  if (value.length > MAX_PRIVACY_SECTIONS) {
    throw ApiError.badRequest(
      `A legal page can contain at most ${MAX_PRIVACY_SECTIONS} sections`,
    );
  }

  return value.map((section, index) => {
    if (!section || typeof section !== "object" || Array.isArray(section)) {
      throw ApiError.badRequest(`Section ${index + 1} must be an object`);
    }

    const label = `Section ${index + 1}`;
    const heading = text(section.heading, {
      field: `${label} heading`,
      required: true,
      max: 180,
    });
    const body = text(section.body, {
      field: `${label} body`,
      required: true,
      max: 20000,
    });

    return { heading, body };
  });
}

export function validatePrivacyPolicyUpdate(body = {}) {
  const title = text(body.title, {
    field: "Page title",
    required: true,
    max: 160,
  });
  const kicker = text(body.kicker, {
    field: "Kicker",
    max: 80,
  });
  const intro = text(body.intro, {
    field: "Intro",
    max: 8000,
  });
  const lastUpdated = text(body.lastUpdated, {
    field: "Last updated label",
    max: 80,
  });
  const sections = validatePrivacySections(body.sections);
  const contactTitle = text(body.contactTitle, {
    field: "Contact heading",
    max: 160,
  });
  const contactBody = text(body.contactBody, {
    field: "Contact details",
    max: 8000,
  });
  const contactEmail = email(body.contactEmail, {
    field: "Contact email",
    required: false,
  });
  const isPublished = body.isPublished === true || body.isPublished === "true";

  if (isPublished && sections.length === 0) {
    throw ApiError.badRequest("Add at least one policy section before publishing");
  }

  return {
    kicker: kicker || "NEXCRAFT STUDIO / LEGAL",
    title,
    intro,
    lastUpdated,
    sections,
    contactTitle,
    contactBody,
    contactEmail,
    isPublished,
  };
}

export function validateServiceUpdate(body = {}) {
  const payload = {};

  if (has(body, "title")) {
    payload.title = text(body.title, {
      field: "Service title",
      required: true,
      max: 200,
    });
  }

  if (has(body, "slug")) {
    payload.slug = slugify(body.slug);
  }

  if (has(body, "category")) {
    payload.category = oneOf(body.category, SERVICE_CATEGORIES, {
      field: "Category",
    });
  }

  const simpleFields = [
    ["shortTitle", 100],
    ["description", 5000],
    ["overview", 5000],
    ["icon", 100],
    ["visual", 100],
    ["visualLabel", 200],
    ["metaTitle", 160],
    ["metaDescription", 320],
  ];

  for (const [field, max] of simpleFields) {
    if (has(body, field)) {
      payload[field] = text(body[field], { field, max });
    }
  }

  if (has(body, "details")) {
    payload.details =
      stringArray(body.details, { field: "Details", maxItems: 30 }) || [];
  }

  if (has(body, "suitableFor")) {
    payload.suitableFor =
      stringArray(body.suitableFor, { field: "Suitable for", maxItems: 30 }) ||
      [];
  }

  if (has(body, "order")) {
    payload.order = numberInRange(body.order, {
      field: "Order",
      min: 0,
      max: 100000,
      fallback: 0,
    });
  }

  return ensureNotEmpty(payload, "No valid service fields were provided");
}
