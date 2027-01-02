import assert from "node:assert/strict";
import test from "node:test";
import { generateBrief } from "../controllers/brief.controller.js";

async function invoke(body) {
  let output;
  await generateBrief({ body }, {
    set() { return this; },
    json(value) { output = value.data.draft; },
  }, error => { throw error; });
  return output;
}

test("Gemini requires valid inputs and a server key, and returns only a complete draft", async t => {
  const initial = process.env.GEMINI_API_KEY;
  t.after(() => {
    if (initial === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = initial;
  });
  delete process.env.GEMINI_API_KEY;
  const input = { objective: "Build a website", clientName: "Private client", savedAt: "local" };
  await assert.rejects(invoke({}), /objective is required/);
  await assert.rejects(invoke({ objective: "x".repeat(2001) }), /cannot exceed/);
  await assert.rejects(invoke(input), /not configured/);
  process.env.GEMINI_API_KEY = "test-only";
  let status = 200;
  let finishReason = "STOP";
  const request = t.mock.method(globalThis, "fetch", async () => ({
    status, ok: status === 200,
    json: async () => ({ candidates: [{ finishReason, content: { parts: [
      { thought: true, text: "ignored" }, { text: "Draft" },
    ] } }] }),
  }));
  assert.equal(await invoke(input), "Draft");
  const [url, options] = request.mock.calls[0].arguments;
  assert.equal(url.includes("test-only"), false);
  assert.equal(options.headers["x-goog-api-key"], "test-only");
  assert.deepEqual(JSON.parse(JSON.parse(options.body).contents[0].parts[0].text), { objective: input.objective });
  finishReason = "MAX_TOKENS";
  await assert.rejects(invoke(input), /complete brief/);
  status = 429;
  await assert.rejects(invoke(input), /quota/);
  status = 403;
  await assert.rejects(invoke(input), /model access/);
});
