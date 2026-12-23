// @ts-nocheck
import assert from "node:assert/strict";
import { test } from "vitest";
import * as subject from "./terminal-background.ts";

test("C-001: parseX11Color answers as before", async () => {
  const cases = [
    ["", undefined],
    ["#fff", {"r": 1, "g": 1, "b": 1}],
    ["#000000", {"r": 0, "g": 0, "b": 0}],
    ["#171717", {"r": 0.09019607843137255, "g": 0.09019607843137255, "b": 0.09019607843137255}],
    ["#f7f7f7", {"r": 0.9686274509803922, "g": 0.9686274509803922, "b": 0.9686274509803922}],
    ["#1a1612", {"r": 0.10196078431372549, "g": 0.08627450980392157, "b": 0.07058823529411765}],
    ["rgb:f/0/0", {"r": 1, "g": 0, "b": 0}],
  ];
  for (const [input, want] of cases) assert.deepStrictEqual(subject["parseX11Color"](input), want);
});
