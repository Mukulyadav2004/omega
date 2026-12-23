// @ts-nocheck
import assert from "node:assert/strict";
import { test } from "vitest";
import * as subject from "./docker.ts";

test("C-006: sanitizeDockerName answers as before", async () => {
  const cases = [
    ["1", "1"],
    ["x", "x"],
    ["0", "0"],
    ["-p", "p"],
    ["sh", "sh"],
    ["-c", "c"],
    ["ps", "ps"],
    ["-a", "a"],
  ];
  for (const [input, want] of cases) assert.deepStrictEqual(subject["sanitizeDockerName"](input), want);
});
