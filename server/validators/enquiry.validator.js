import ApiError from "../utils/ApiError.js";
import {
  boolean,
  email,
  stringArray,
  text,
} from "./helpers.js";

export const ENQUIRY_STATUSES = [
  "new",
  "contacted",
  "qualified",
  "proposal",
  "won",
  "lost",
];

const PHONE_PATTERN = /^\+?[0-9]{10,15}$/;

const choices = {
  projectType: ["New Website", "Website Redesign", "Web Application", "Mobile Application", "Digital Marketing", "Branding & Design", "Other"],
  budget: ["Under ₹25,000", "₹25,000–₹50,000", "₹50,000–₹1,00,000", "₹1,00,000–₹3,00,000", "Above ₹3,00,000", "Not Decided"],
  timeline: ["ASAP", "Within 2–4 Weeks", "Within 1–2 Months", "Within 3 Months", "Flexible"],
  preferredContactMethod: ["Email", "Phone", "WhatsApp"],
};

function choice(body, key, label) {
  const value = text(body[key], { field: label, max: 100 });
  if (value && !choices[key].includes(value)) {
    throw ApiError.badRequest("Choose a valid " + label.toLowerCase() + ".");
  }
  return value;
}

export function validateEnquiryPayload(body = {}) {
  const clientName = text(body.clientName, {
    field: "Client name",
    required: true,
    max: 100,
  });
  const emailAddress = email(body.email);
  const projectDescription = text(body.projectDescription, {
    field: "Project description",
    required: true,
    max: 2000,
  });
  const privacyConsent = boolean(body.privacyConsent);

  if (!privacyConsent) {
    throw ApiError.badRequest("Privacy consent is required");
  }

  const phone = text(body.phone, { field: "Phone", max: 20 });

  if (phone && !PHONE_PATTERN.test(phone)) {
    throw ApiError.badRequest(
      "Phone must contain 10 to 15 digits, with an optional leading +",
    );
  }

  const projectType = choice(body, "projectType", "Project type");
  const preferredContactMethod = choice(body, "preferredContactMethod", "Preferred contact method");
  if (["Phone", "WhatsApp"].includes(preferredContactMethod) && !phone) {
    throw ApiError.badRequest("A phone number is required for this contact method.");
  }

  // Existing clients submit free-text budgets and timelines.
  const usesOptions = body.projectType !== undefined || body.preferredContactMethod !== undefined;
  const referenceUrls = stringArray(body.referenceUrls, {
    field: "Reference URLs",
    maxItems: 10,
    maxLength: 1000,
  });

  for (const reference of referenceUrls || []) {
    if (!URL.canParse(reference) || !/^https?:\/\//i.test(reference)) {
      throw ApiError.badRequest("Enter a valid http:// or https:// reference link.");
    }
  }

  return {
    projectType,
    preferredContactMethod,
    clientName,
    email: emailAddress,
    phone,
    company: text(body.company, { field: "Company", max: 150 }),
    selectedServices: stringArray(body.selectedServices, {
      field: "Selected services",
      maxItems: 20,
      maxLength: 100,
    }),
    projectDescription,
    projectGoals: text(body.projectGoals, {
      field: "Project goals",
      max: 2000,
    }),
    targetAudience: text(body.targetAudience, {
      field: "Target audience",
      max: 200,
    }),
    budget: usesOptions ? choice(body, "budget", "Budget") : text(body.budget, { field: "Budget", max: 100 }),
    timeline: usesOptions ? choice(body, "timeline", "Timeline") : text(body.timeline, { field: "Timeline", max: 100 }),
    referenceUrls: referenceUrls || [],
    additionalNotes: text(body.additionalNotes, {
      field: "Additional notes",
      max: 1000,
    }),
    privacyConsent,
  };
}

export function validateEnquiryStatus(body = {}) {
  return {
    status: text(body.status, { field: "Status", required: true, max: 20 }),
  };
}

export function validateEnquiryNotes(body = {}) {
  if (typeof body.notes !== "string") {
    throw ApiError.badRequest("Notes must be text");
  }

  return {
    notes: text(body.notes, { field: "Notes", max: 1000 }),
  };
}

export function isEnquiryStatus(value) {
  return ENQUIRY_STATUSES.includes(value);
}

export function validateEnquiryEdit(body = {}) {
  const fields = {
    clientName: 100, company: 150, phone: 20, budget: 100, timeline: 100,
    targetAudience: 200, projectDescription: 2000, projectGoals: 2000, additionalNotes: 1000,
  };
  const patch = {};
  if (body.email !== undefined) patch.email = email(body.email);
  for (const [field, max] of Object.entries(fields)) {
    if (body[field] === undefined) continue;
    patch[field] = text(body[field], { field, max, required: field === "clientName" || field === "projectDescription" });
  }
  if (patch.phone && !PHONE_PATTERN.test(patch.phone)) throw ApiError.badRequest("Invalid phone number");
  if (!Object.keys(patch).length) throw ApiError.badRequest("No editable fields supplied");
  return patch;
}
