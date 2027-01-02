import assert from "node:assert/strict";
import test from "node:test";
import { terms, privacy } from "../controllers/privacyPolicy.controller.js";
import PrivacyPolicy from "../models/PrivacyPolicy.js";

async function invoke(handler, body = {}, role = "superadmin") {
  const res = {
    status(code) { this.code = code; return this; },
    json(value) { this.data = value.data; },
  };
  await handler({ body, admin: { role } }, res, error => { throw error; });
  return res;
}

test("Terms drafts, publishing permissions, unpublishing and privacy isolation", async t => {
  const documents = new Map();
  t.mock.method(PrivacyPolicy, "findOne", ({ key }) => ({
    select() { return this; },
    lean: async () => documents.get(key),
  }));
  t.mock.method(PrivacyPolicy, "findOneAndUpdate", ({ key }, update) => ({
    lean: async () => {
      const doc = new PrivacyPolicy({ key, ...update.$set });
      await doc.validate();
      documents.set(key, doc.toObject());
      return documents.get(key);
    },
  }));
  const body = { key: "privacy", title: "Terms", sections: [{ heading: "Scope", body: "Test" }] };
  const publish = { ...body, isPublished: true };
  assert.equal((await invoke(terms.getAdmin)).data.exists, false);
  await invoke(terms.updateAdmin, body);
  assert.equal((await invoke(terms.getAdmin)).data.key, "terms");
  assert.deepEqual((await invoke(terms.getPublic)).data, { published: false });
  assert.equal((await invoke(terms.updateAdmin, publish, "team_member")).code, 403);
  await assert.rejects(invoke(terms.updateAdmin, { ...publish, sections: [] }), /at least one/);
  await invoke(terms.updateAdmin, publish);
  assert.deepEqual((await invoke(terms.getPublic)).data.sections, body.sections);
  assert.equal((await invoke(terms.updateAdmin, body, "team_member")).code, 403);
  assert.equal((await invoke(privacy.getAdmin)).data.exists, false);
  await invoke(terms.updateAdmin, body);
  assert.deepEqual((await invoke(terms.getPublic)).data, { published: false });
});
