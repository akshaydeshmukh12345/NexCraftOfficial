import assert from "node:assert/strict";
import test from "node:test";
import Insight from "../models/Insight.js";
import {
  createInsight, getInsightBySlug, getInsights, toggleInsightPublish, updateInsight,
} from "../controllers/insight.controller.js";

async function invoke(handler, { params = {}, query = {}, body = {} } = {}) {
  const response = {
    status(code) { this.code = code; return this; },
    json(result) { this.result = result; },
  };
  await handler({ params, query, body, admin: { role: "superadmin", status: "active" } },
    response, error => { throw error; });
  return response.result;
}

test("homepage uses a limited publication-date query, while the listing keeps featured priority", async t => {
  const requests = [];
  t.mock.method(Insight.collection, "find", (filter, options) => {
    requests.push({ filter, options });
    return { toArray: async () => [] };
  });
  t.mock.method(Insight.collection, "findOne", async filter => {
    assert.equal(filter.isPublished, true);
    assert.equal(filter.featured, true);
    return null;
  });
  t.mock.method(Insight.collection, "countDocuments", async () => 0);
  t.mock.method(Insight.collection, "distinct", async (_, filter) => {
    assert.equal(filter.isPublished, true);
    return [];
  });

  await invoke(getInsights, { query: { sort: "latest", limit: "3" } });
  await invoke(getInsights, { query: { category: "Design", search: "color" } });
  const [home, listing] = requests;
  assert.deepEqual(home.filter, { isPublished: true });
  assert.equal(home.options.limit, 3);
  assert.deepEqual(home.options.sort, { publishedAt: -1, createdAt: -1, _id: -1 });
  assert.equal(listing.filter.isPublished, true);
  assert.equal(listing.options.sort.featured, -1);
  assert.ok(listing.filter.category.test("design"));
  assert.ok(listing.filter.$or.some(term => term.tags?.test("Color")));
});

test("draft, edit, publish and unpublish round-trip through the slug controller", async t => {
  let article;
  t.mock.method(Insight, "create", async fields => {
    article = new Insight(fields);
    await article.validate();
    return article;
  });
  t.mock.method(Insight, "findById", async () => article);
  t.mock.method(Insight.collection, "findOne", async filter =>
    article?.slug === filter.slug && article.isPublished === filter.isPublished ? article.toObject() : null);
  const body = {
    title: "Color theory", category: "Design", excerpt: "Mix colors",
    content: "<p>Start with blue.</p>", tags: ["Color"], featured: true,
    image: "https://example.org/cover.png", readTime: 4,
  };
  await invoke(createInsight, { body });
  t.mock.method(article, "save", () => article.validate());
  const params = { id: article.id };
  const read = () => invoke(getInsightBySlug, { params: { slug: "color-theory" } });
  assert.equal(article.isPublished, false);
  await assert.rejects(read, /not found/i);
  await invoke(updateInsight, { params, body: { excerpt: "Mix two colors" } });
  await invoke(toggleInsightPublish, { params, body: { isPublished: true } });
  const { data } = await read();
  for (const [key, value] of Object.entries({ ...body, excerpt: "Mix two colors" })) {
    assert.deepEqual(data[key], value);
  }
  assert.ok(data.publishedAt);
  await invoke(toggleInsightPublish, { params, body: { isPublished: false } });
  await assert.rejects(read, /not found/i);
});


test("newsletter rejects invalid addresses and handles duplicate subscriptions", async t => {
  const { default: express } = await import("express");
  const { default: router } = await import("../routes/newsletter.routes.js");
  const { default: Subscriber } = await import("../models/NewsletterSubscriber.js");
  const { default: nodemailer } = await import("nodemailer");
  const { errorHandler } = await import("../middleware/error.middleware.js");
  const addresses = new Set();
  t.mock.method(nodemailer, "createTransport", () => ({
    verify: async () => true, sendMail: async () => ({}), close() {},
  }));
  t.mock.method(Subscriber, "create", async ({ email }) => {
    if (addresses.has(email)) throw Object.assign(new Error("Duplicate"), { code: 11000 });
    addresses.add(email);
  });
  const app = express();
  app.use(express.json(), router, errorHandler);
  const server = app.listen(0, "127.0.0.1");
  t.after(() => server.close());
  await new Promise(resolve => server.once("listening", resolve));
  const subscribe = email => fetch("http://127.0.0.1:" + server.address().port + "/subscribe", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }),
  });
  assert.equal((await subscribe("invalid")).status, 400);
  assert.equal((await subscribe("Reader@example.org")).status, 201);
  const duplicate = await subscribe("reader@example.org");
  assert.equal(duplicate.status, 200);
  assert.match((await duplicate.json()).message, /already subscribed/);
  assert.equal(addresses.size, 1);
});
