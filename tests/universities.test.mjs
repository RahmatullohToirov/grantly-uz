import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parsePage, parseDate, refresh } from "../scripts/universities.mjs";
import { officialLink, universities, validBatch } from "../src/lib/universities.ts";

const baseline = JSON.parse(readFileSync("public/university-listings.json", "utf8"));
const swan = date => `<a class="card text-card" href="/postgraduate/scholarships/research/example.php">
  <h2 class="card-title">Research in physics</h2><h3 class="card-subtitle">Physics</h3>
  <p class="card-text">Closing date: ${date}.<br>Open to: International applicants</p>
  </a>`;

test("bundled snapshot has distinct valid links pointing only to configured university sites", () => {
  for (const id of universities) {
    const batch = baseline[id];
    assert.ok(validBatch(id, batch));
    assert.equal(new Set(batch.awards.map(a => a.link)).size, batch.awards.length);
  }
});

test("ignore untrusted or unrelated links and keep provider links free of tracking", () => {
  for (const link of ["https://example.org/scholarship/test", "//example.org/scholarship/test",
    "javascript:void(0)", "https://scholarships.uq.edu.au/elsewhere", "/scholarship/../news"]) {
    assert.equal(officialLink("uq", link), null);
  }
  assert.equal(officialLink("uq", "/scholarship/test?src=ref#top"), "https://scholarships.uq.edu.au/scholarship/test");
});

test("exact closing dates are retained without guessing day, year or grading rules", () => {
  assert.equal(parseDate("March 2028"), null);
  assert.equal(parseDate("29 February 2027"), null);
  const [award] = parsePage("swan", swan("29 February 2028"));
  assert.equal(award.deadline, "2028-02-29");
  assert.equal(award.audience, "International applicants");
});

test("Queensland includes only explicitly open listings and preserves Australian currency", () => {
  const card = state => `<div class="card--scholarship"><a href="/scholarship/arts" class="card__link">Arts</a>
    <div class="card__status--${state}"></div><h3 class="card__title">Design scholarship</h3>
    <div class="field-scholarship-value-text">$5,000</div></div>`;
  const rows = parsePage("uq", card("closed") + card("open"));
  assert.equal(rows.length, 1);
  assert.equal(rows[0].value, "A$5,000");
  assert.equal(rows[0].deadline, null);
});

test("combine duplicate awards across study levels without inventing new requirements", () => {
  const batch = refresh("soton", () => `<main><ul class="copy"><li>
    <a href="/study/fees-funding/scholarships/example">Design Scholarship</a> - International
    </li></ul></main>`, undefined, "2026-12-28");
  assert.equal(batch.awards.length, 1);
  assert.equal(batch.awards[0].subject, "Undergraduate and postgraduate");
});

test("an empty page keeps the last good batch and its time, a recovery replaces it", t => {
  // Capture the expected annotation so the simulated outage never flags a production run.
  const warning = t.mock.method(console, "warn", () => {});
  const old = baseline.swan;
  assert.equal(refresh("swan", () => "<p>Maintenance</p>", old, "2030-01-01"), old);
  assert.equal(warning.mock.callCount(), 1);
  assert.match(warning.mock.calls[0].arguments[0], /swan refresh failed/);
  const updated = refresh("swan", () => swan("1 July 2030"), old, "2030-01-02");
  assert.equal(warning.mock.callCount(), 1);
  assert.equal(updated.checked, "2030-01-02");
  assert.equal(updated.awards[0].deadline, "2030-07-01");
});
