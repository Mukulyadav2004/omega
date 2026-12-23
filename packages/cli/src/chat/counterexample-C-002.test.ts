// @ts-nocheck
import assert from "node:assert/strict";
import { test } from "vitest";
import * as subject from "./code-blocks.ts";

test("C-002: extractCodeBlocks answers as before", async () => {
  const cases = [
    ["x", []],
    ["';\n```", [{"n": 1, "code": "", "lines": 0}]],
    ["```\nonly\n```", [{"n": 1, "code": "only", "lines": 1}]],
    ["```js\nx()\n```\n~~~", [{"n": 1, "lang": "js", "code": "x()", "lines": 1}, {"n": 2, "code": "", "lines": 0}]],
    ["text\n```\nlast line", [{"n": 1, "code": "last line", "lines": 1}]],
    ["```ts\n\n  const long = '", [{"n": 1, "lang": "ts", "code": "\n  const long = '", "lines": 2}]],
    ["````md\n```js\nx()\n```\n~~~\n````", [{"n": 1, "lang": "md", "code": "```js\nx()\n```\n~~~", "lines": 4}]],
    ["```ts\none()\n```\n\n```py\ntwo()\n```", [{"n": 1, "lang": "ts", "code": "one()", "lines": 1}, {"n": 2, "lang": "py", "code": "two()", "lines": 1}]],
  ];
  for (const [input, want] of cases) assert.deepStrictEqual(subject["extractCodeBlocks"](input), want);
});
