import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import suggest, { suggestDomain, distance } from "../index.js";

const cases = JSON.parse(readFileSync(new URL("../../data/cases.json", import.meta.url)));

test("shared cases", () => {
  for (const [input, expected] of cases) assert.equal(suggest(input), expected, input);
});

test("options: extra domains and allow-list", () => {
  assert.equal(suggest("a@acmemial.com"), null);
  assert.equal(suggest("a@acmemial.com", { domains: ["acmemail.com"] }), "a@acmemail.com");
  assert.equal(suggest("a@gmai.com", { legit: ["gmai.com"] }), null);
});

test("distance counts a swap as one edit", () => {
  assert.equal(distance("gmial", "gmail"), 1);
  assert.equal(distance("abc", "abc"), 0);
  assert.equal(suggestDomain("GMAIL.COM"), null);
});

test("js copy of the data equals the shared data", () => {
  assert.deepEqual(JSON.parse(readFileSync(new URL("../domains.json", import.meta.url))), JSON.parse(readFileSync(new URL("../../data/domains.json", import.meta.url))));
});
