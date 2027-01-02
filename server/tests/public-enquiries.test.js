import assert from "node:assert/strict";
import test from "node:test";
import nodemailer from "nodemailer";
import config from "../config/env.js";
import Enquiry from "../models/Enquiry.js";
import Service from "../models/Service.js";
import Testimonial from "../models/Testimonial.js";
import PortfolioProject from "../models/PortfolioProject.js";
import { submitEnquiry, getEnquiryById } from "../controllers/enquiry.controller.js";
import { validateTestimonialCreate, validateTestimonialUpdate } from "../validators/content.validator.js";
import { getTestimonials } from "../controllers/testimonial.controller.js";
import { validateEnquiryPayload } from "../validators/enquiry.validator.js";

async function invoke(handler, body = {}, params = {}) {
  const res = {
    status(code) { this.code = code; return this; },
    json(result) { this.result = result; },
  };
  await handler({ body, params, query: {} }, res, error => { throw error; });
  return res.result;
}

const legacy = {
  clientName: "Form fixture", email: "form@example.invalid", privacyConsent: true,
  projectDescription: "Review the booking flow", budget: "To discuss", timeline: "Next quarter",
};
const details = {
  projectType: "Web Application", budget: "Not Decided", timeline: "Flexible",
  phone: "+919000000000", preferredContactMethod: "WhatsApp", referenceUrls: ["https://example.invalid/brief"],
};

test("project options, phone preferences and reference links are validated without breaking older requests", () => {
  assert.equal(validateEnquiryPayload(legacy).budget, legacy.budget);
  for (const key of ["projectType", "budget", "timeline", "preferredContactMethod"]) {
    assert.throws(() => validateEnquiryPayload({ ...legacy, ...details, [key]: "unknown" }), /Choose a valid/);
  }
  assert.throws(() => validateEnquiryPayload({ ...legacy, ...details, phone: "" }), /phone number/);
  assert.throws(() => validateEnquiryPayload({ ...legacy, ...details, referenceUrls: ["invalid"] }), /reference link/);
  assert.throws(() => validateEnquiryPayload({ ...legacy, privacyConsent: false }), /consent/);
});

test("submission persists project details, includes them in notifications and returns them on admin read", async t => {
  const original = { ...config.smtp };
  t.after(() => Object.assign(config.smtp, original));
  Object.assign(config.smtp, { host: "mail.example.invalid", port: 587, user: "fixture", pass: "fixture",
    from: "studio@example.invalid", notifyTo: "studio@example.invalid" });
  const messages = [];
  t.mock.method(nodemailer, "createTransport", () => ({
    verify: async () => true, sendMail: async message => messages.push(message.text),
  }));
  let record;
  t.mock.method(Enquiry.collection, "findOne", async query =>
    (query._id ? String(query._id) === String(record?._id) : query.email === record?.email) ? record : null);
  const writes = t.mock.method(Enquiry.collection, "insertOne", async doc => {
    record = doc;
    return { insertedId: doc._id };
  });
  t.mock.method(Service.collection, "find", query => ({ toArray: async () => query._id.$in.map(_id => ({ _id })) }));
  const selectedServices = ["123456789012345678901234"];
  const body = { ...legacy, ...details, selectedServices };
  const saved = await invoke(submitEnquiry, body);
  const { data } = await invoke(getEnquiryById, {}, { id: saved.data.id });
  assert.equal(String(data.selectedServices[0]), selectedServices[0]);
  for (const [key, value] of Object.entries(details)) {
    assert.deepEqual(data.toObject()[key], value);
    assert.ok(messages[0].includes(String(value)));
  }
  assert.equal((await invoke(submitEnquiry, body)).duplicate, true);
  assert.equal(writes.mock.callCount(), 1);
  assert.equal(messages.length, 1);
  await invoke(submitEnquiry, { ...legacy, email: "older@example.invalid" });
  assert.equal(record.budget, legacy.budget);
});

test("public testimonials follow Admin order and only include published project categories", async t => {
  t.mock.method(Testimonial.collection, "find", (query, options) => {
    assert.equal(query.isPublished, true);
    assert.equal(options.sort.order, 1);
    return { toArray: async () => [{ project: "123456789012345678901234", isPublished: true }] };
  });
  t.mock.method(Testimonial.collection, "countDocuments", async () => 1);
  const lookup = t.mock.method(PortfolioProject.collection, "find", (query, options) => {
    assert.equal(query.isPublished, true);
    assert.equal(options.projection.category, 1);
    return { toArray: async () => [{ _id: query._id.$in[0], category: "Web development" }] };
  });
  const { data } = await invoke(getTestimonials);
  assert.equal(lookup.mock.callCount(), 1);
  assert.equal(data[0].project.category, "Web development");
});

test("testimonial ratings require an explicit score and photos accept existing uploads", async () => {
  const input = { name: "Test", content: "Test content" };
  const unrated = new Testimonial(validateTestimonialCreate(input));
  assert.equal(unrated.rating, null);
  assert.equal(unrated.ratingConfirmed, false);
  assert.equal(new Testimonial({ ...input, rating: 5 }).ratingConfirmed, false);
  const photoUrl = "/api/insights/images/aaaaaaaaaaaaaaaaaaaaaaaa";
  const update = validateTestimonialUpdate({ photoUrl, rating: 4 });
  unrated.set(update);
  await unrated.validate();
  assert.equal(unrated.photoUrl, photoUrl);
  assert.equal(unrated.rating, 4);
  assert.equal(unrated.ratingConfirmed, true);
  assert.deepEqual(validateTestimonialUpdate({ photoUrl: "" }), { photoUrl: "" });
  assert.deepEqual(validateTestimonialUpdate({ rating: null }), { rating: null, ratingConfirmed: false });
  for (const rating of [0, 6, 2.5, true]) {
    assert.throws(() => validateTestimonialCreate({ ...input, rating }));
    assert.throws(() => validateTestimonialUpdate({ rating }));
  }
  assert.throws(() => validateTestimonialUpdate({ photoUrl: "/api/insights/images/invalid" }));
});
