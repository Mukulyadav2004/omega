// @ts-nocheck
import assert from "node:assert/strict";
import { test } from "vitest";
import * as subject from "./orchestration-script-studio-recorder.ts";

test("C-003: orchestrationScriptRunTitle answers as before", async () => {
  const cases = [
    ["a", "Orchestration script"],
    [" * Star line title\nreturn 1;", "Star line title"],
    ["# Hash comment title\nreturn 1;", "Hash comment title"],
    ["/* Fan out reviews */\nreturn 1;", "Fan out reviews"],
    ["/* Block comment title */\nreturn 1;", "Block comment title"],
    ["// Find the first 20 primes\nreturn 1;", "Find the first 20 primes"],
    ["/** Sum the first 20 primes **/\nreturn 639;", "Sum the first 20 primes"],
    ["// Bell\u0007 and escape\u001b[31m red\u0000 title\nreturn 1;", "Bell and escape red title"],
  ];
  for (const [input, want] of cases) assert.deepStrictEqual(subject["orchestrationScriptRunTitle"](input), want);
});
