// @ts-nocheck
import assert from "node:assert/strict";
import { test } from "vitest";
import * as subject from "./websocket.ts";

test("C-004: websocketAccept answers as before", async () => {
  const cases = [
    ["x", "JVxkmtKFjDcI/Pm/AGPEKSN6wT8="],
    ["a", "FtgH8qqfEKHvZKEZYEWkYDhlXNY="],
    ["b", "/2WhYyRivnOKNl2G8bXxcE1GVLg="],
    ["é", "NW1VkrVkDX2M9PUCO/ltgU+7eWA="],
    ["hb", "+UznNb8CBoUFnvFOwEvWAczFW2c="],
    ["hi", "JXF6WX0MB0mmZpcryBaDl8ad4DU="],
    ["Hel", "pDmlo9ESMRxal+pcgbv01+WGB30="],
    ["bye", "wUcNTsihpXA4SFmu7QyOhw3XlGA="],
  ];
  for (const [input, want] of cases) assert.deepStrictEqual(subject["websocketAccept"](input), want);
});
