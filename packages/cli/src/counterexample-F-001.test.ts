// @ts-nocheck
import assert from "node:assert/strict";
import { test } from "vitest";
import * as subject from "./permission-watch.ts";

test("F-001: SseDecoder obeys chunks", async () => {
  const run = (m, parts) => { const d = new m.SseDecoder(); return parts.flatMap((p) => d.push(p)); };
  const stream = "event: permission.prompt\r\ndata\n\n";
  const parts = [stream.slice(0, 25), stream.slice(25)];
  const want = await run(subject, [stream]);
  assert.deepStrictEqual(await run(subject, parts), want);
});
