import { test } from "node:test";
import assert from "node:assert/strict";
import { deadlineInfo, dueSoon } from "../src/lib/scholarshipDeadline.ts";

const today = "2028-02-29";

test("a same-day award stays visible and keeps its calendar date across time zones", () => {
  assert.deepEqual(deadlineInfo(today, today), {
    days: 0, date: "Feb 29, 2028", label: "Due today", urgent: true,
  });
  assert.equal(deadlineInfo("2028-03-01", today).label, "1 day left");
  assert.equal(deadlineInfo("2028-02-28", today).label, "Past deadline");
  assert.equal(deadlineInfo("2028-03-07", today).urgent, true);
  assert.equal(deadlineInfo("2028-03-08", today).urgent, false);
});

test("due soon includes today through day 30 and excludes unknown or invalid dates", () => {
  for (const d of [today, "2028-03-01", "2028-03-30"]) assert.equal(dueSoon(d, today), true);
  for (const d of ["2028-02-28", "2028-03-31"]) assert.equal(dueSoon(d, today), false);
  for (const d of [null, "", "2028-02-30", "unknown"]) {
    assert.equal(dueSoon(d, today), false);
    assert.equal(deadlineInfo(d, today).label, "Check provider");
  }
});
