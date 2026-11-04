import assert from "node:assert/strict";
import test from "node:test";

import { getBirthdateAge, getBirthdateBounds } from "../src/components/birthdate-input.utils.ts";

const today = new Date(2026, 10, 4);

test("calculates age before, on, and after a birthday", () => {
  assert.equal(getBirthdateAge("2000-11-05", today), 25);
  assert.equal(getBirthdateAge("2000-11-04", today), 26);
  assert.equal(getBirthdateAge("2000-11-03", today), 26);
});

test("accepts today and rejects future dates", () => {
  assert.equal(getBirthdateAge("2026-11-04", today), 0);
  assert.equal(getBirthdateAge("2026-11-05", today), null);
});

test("accepts the full age of 130 and rejects the 131st birthday", () => {
  assert.deepEqual(getBirthdateBounds(today), { min: "1895-11-05", max: "2026-11-04" });
  assert.equal(getBirthdateAge("1896-11-04", today), 130);
  assert.equal(getBirthdateAge("1895-11-05", today), 130);
  assert.equal(getBirthdateAge("1895-11-04", today), null);
});

test("rejects incomplete, malformed, and impossible dates", () => {
  for (const value of [
    "",
    "2000-11",
    "2000-1-01",
    "2000-11-04T00:00:00Z",
    "2001-02-29",
    "2000-02-30",
    "2000-13-01",
    "2000-00-01",
    "2000-01-00",
  ]) {
    assert.equal(getBirthdateAge(value, today), null, value);
  }
});

test("handles leap birthdays on March 1 in non-leap years", () => {
  assert.equal(getBirthdateAge("2000-02-29", new Date(2026, 1, 28)), 25);
  assert.equal(getBirthdateAge("2000-02-29", new Date(2026, 2, 1)), 26);
  assert.equal(getBirthdateAge("2000-02-29", new Date(2024, 1, 29)), 24);
});

test("clamps the age boundary correctly when today is leap day", () => {
  const leapDay = new Date(2024, 1, 29);
  assert.deepEqual(getBirthdateBounds(leapDay), { min: "1893-03-01", max: "2024-02-29" });
  assert.equal(getBirthdateAge("1893-03-01", leapDay), 130);
  assert.equal(getBirthdateAge("1893-02-28", leapDay), null);
});

test("uses the local calendar date at midnight and at the end of the day", () => {
  assert.equal(getBirthdateBounds(new Date(2026, 10, 4, 0, 1)).max, "2026-11-04");
  assert.equal(getBirthdateBounds(new Date(2026, 10, 4, 23, 59)).max, "2026-11-04");
});
