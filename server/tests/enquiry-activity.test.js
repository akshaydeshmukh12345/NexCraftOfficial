import assert from "node:assert/strict";
import test from "node:test";
import Enquiry from "../models/Enquiry.js";
import { updateEnquiry } from "../controllers/enquiry.controller.js";

const id = "123456789012345678901234";

async function update(body) {
  await updateEnquiry({ params: { id }, body }, {
    json(response) { assert.equal(response.success, true); },
  }, error => { throw error; });
}

test("working notes and follow-ups append without replacing existing enquiry history", async t => {
  const writes = [];
  t.mock.method(Enquiry.collection, "findOneAndUpdate", async (filter, changes) => {
    writes.push({ filter, changes });
    return { _id: id };
  });
  const scope = "Project scope\n" + "a".repeat(1200);
  await update({ note: scope });
  assert.equal(writes[0].changes.$push.notesLog.body, scope);
  await update({ followUp: { date: "2028-02-29", title: "Review the scope" } });
  const reminder = writes[1].changes.$push.followUps;
  assert.equal(reminder.done, false);
  for (const done of [true, false]) {
    await update({ completeFollowUp: { id: String(reminder._id), done } });
    const { filter, changes } = writes.at(-1);
    assert.equal(String(filter._id), id);
    assert.equal(String(filter["followUps._id"]), String(reminder._id));
    assert.equal(changes.$set["followUps.$.done"], done);
  }
});

test("invalid notes and reminders are rejected before writing", async () => {
  await assert.rejects(update({ note: " " }), /required/);
  await assert.rejects(update({ note: "x".repeat(3001) }), /cannot exceed/);
  await assert.rejects(update({ followUp: { date: "2027-02-29", title: "Review" } }), /valid due date/);
  await assert.rejects(update({ completeFollowUp: { id, done: "false" } }), /completion status/);
});
