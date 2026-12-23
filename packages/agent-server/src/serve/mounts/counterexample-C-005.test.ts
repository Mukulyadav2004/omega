// @ts-nocheck
import assert from "node:assert/strict";
import { test } from "vitest";
import * as subject from "./a2a-card.ts";

test("C-005: canonicalJson answers as before", async () => {
  const cases = [
    ["l", "\"l\""],
    ["7", "\"7\""],
    ["u", "\"u\""],
    ["*", "\"*\""],
    ["{}", "\"{}\""],
    ["bob", "\"bob\""],
    ["off", "\"off\""],
    ["end", "\"end\""],
  ];
  for (const [input, want] of cases) assert.deepStrictEqual(subject["canonicalJson"](input), want);
});
