// @ts-nocheck
import assert from "node:assert/strict";
import { test } from "vitest";
import * as subject from "./json-reply.ts";

test("F-002: extractJsonFromReply obeys front-text", async () => {
  const want = await subject["extractJsonFromReply"]("{x} ".repeat(1) + "{\"\":\"\"}");
  assert.deepStrictEqual(await subject["extractJsonFromReply"]("{x} ".repeat(64) + "{\"\":\"\"}"), want);
});
