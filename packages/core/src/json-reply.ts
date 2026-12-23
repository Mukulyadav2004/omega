/**
 * Pull one JSON value out of a model reply, for `runJson`.
 *
 * Strict first: the whole reply (or a reply that is exactly one fenced block) must parse, and when it does
 * it is the answer. Only when it does not, the fallback candidates run in order: each fenced block in the
 * reply that parses (```json or a bare ```), then each balanced `{...}` or `[...]` span in the prose that
 * parses, scanned with awareness of JSON strings so a brace inside a string does not end the span. The
 * scan never starts inside a span that parsed, so a nested value is not a candidate of its own. With
 * `options.accept` (runJson passes its schema check), the first fallback candidate it accepts wins, so a
 * `[1]` citation marker before the real object is skipped; otherwise the first that parses wins. Schema
 * validation still runs on whatever is extracted.
 */
import type { JsonValue } from "./types.js";

/** Where the JSON came from: the whole reply, a fenced block inside it, or a bare span inside prose. */
export type JsonReplySource = "whole" | "fence" | "span";

export type JsonReplyExtraction =
  | { readonly ok: true; readonly value: JsonValue; readonly source: JsonReplySource }
  | { readonly ok: false; readonly error: string };

/** Options for {@link extractJsonFromReply}. */
export interface JsonReplyExtractionOptions {
  /** Picks among the fallback candidates: the first it returns true for wins. */
  readonly accept?: (value: JsonValue) => boolean;
}

const WHOLE_FENCE = /^```(?:json)?\s*([\s\S]*?)\s*```$/i;
const ANY_FENCE = /```(?:json)?[^\S\n]*\n?([\s\S]*?)```/gi;

export function extractJsonFromReply(reply: string, options: JsonReplyExtractionOptions = {}): JsonReplyExtraction {
  const trimmed = reply.trim();
  const whole = WHOLE_FENCE.exec(trimmed)?.[1]?.trim() ?? trimmed;
  const strict = tryParse(whole);
  if (strict.ok) return { ok: true, value: strict.value, source: "whole" };

  let first: JsonReplyExtraction | undefined;
  for (const candidate of fallbackCandidates(trimmed)) {
    if (options.accept === undefined) return candidate;
    if (options.accept(candidate.value)) return candidate;
    first ??= candidate;
  }
  return first ?? { ok: false, error: strict.error };
}

type JsonReplyCandidate = Extract<JsonReplyExtraction, { ok: true }>;

// Each fenced block that parses, then each top-level balanced span that parses, in reply order.
function* fallbackCandidates(trimmed: string): Generator<JsonReplyCandidate> {
  for (const match of trimmed.matchAll(ANY_FENCE)) {
    const fenced = tryParse((match[1] ?? "").trim());
    if (fenced.ok) yield { ok: true, value: fenced.value, source: "fence" };
  }

  if (!trimmed.includes("{") && !trimmed.includes("[")) return;
  const ends = jsonValueEnds(trimmed);
  for (let index = 0; index < trimmed.length; index += 1) {
    const char = trimmed[index];
    if (char !== "{" && char !== "[") continue;
    const end = ends[index]!;
    if (end === 0) continue;
    const span = tryParse(trimmed.slice(index, end));
    if (!span.ok) continue;
    yield { ok: true, value: span.value, source: "span" };
    // Never start inside a span that parsed: its nested values are part of it, not candidates.
    index = end - 1;
  }
}

function tryParse(text: string): { ok: true; value: JsonValue } | { ok: false; error: string } {
  try {
    return { ok: true, value: JSON.parse(text) as JsonValue };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}

function isJsonSpace(char: string | undefined): boolean {
  return char === " " || char === "\t" || char === "\n" || char === "\r";
}

// Work backwards so overlapping starts share suffix checks instead of rescanning malformed spans.
// Entries are exclusive ends (zero means invalid), except nextToken, which skips JSON whitespace.
function jsonValueEnds(text: string): Uint32Array {
  const nextToken = new Uint32Array(text.length + 1);
  const stringTailEnds = new Uint32Array(text.length + 1);
  const valueEnds = new Uint32Array(text.length + 1);
  const sequenceEnds = new Uint32Array(text.length + 1);
  const escape = /\\(?:["\\/bfnrt]|u[0-9a-fA-F]{4})/y;
  const primitive = /true|false|null|-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
  nextToken[text.length] = text.length;

  // A sequence starts with an array item or an object member. Its closing bracket tells which.
  function sequenceEnd(start: number, close: "]" | "}"): number {
    const end = sequenceEnds[start]!;
    return end !== 0 && text[end - 1] === close ? end : 0;
  }

  for (let index = text.length - 1; index >= 0; index -= 1) {
    const char = text[index];
    const after = nextToken[index + 1]!;
    nextToken[index] = isJsonSpace(char) ? after : index;

    // A string tail starts *inside* a string, so an unescaped quote closes it.
    if (char === '"') stringTailEnds[index] = index + 1;
    else if (char === "\\") {
      escape.lastIndex = index;
      if (escape.test(text)) stringTailEnds[index] = stringTailEnds[escape.lastIndex]!;
    } else if (text.charCodeAt(index) >= 0x20) stringTailEnds[index] = stringTailEnds[index + 1]!;

    let end = 0;
    if (char === "{" || char === "[") {
      const close = char === "{" ? "}" : "]";
      end = text[after] === close ? after + 1 : sequenceEnd(after, close);
    } else if (char === '"') {
      end = stringTailEnds[index + 1]!;
    } else {
      // Only try primitives where a value can start. In particular, don't rescan a number from
      // each of its digits; none of the interior characters follows a value delimiter.
      const previous = text[index - 1];
      if (previous === "[" || previous === "," || previous === ":" || isJsonSpace(previous)) {
        primitive.lastIndex = index;
        if (primitive.test(text)) end = primitive.lastIndex;
      }
    }
    if (end === 0) continue;
    valueEnds[index] = end;

    let next = nextToken[end]!;
    let close: "]" | "}" = "]";
    if (char === '"' && text[next] === ":") {
      // A quoted key followed by a colon starts an object member, not an array item.
      const memberEnd = valueEnds[nextToken[next + 1]!]!;
      if (memberEnd === 0) continue;
      next = nextToken[memberEnd]!;
      close = "}";
    }
    if (text[next] === close) sequenceEnds[index] = next + 1;
    else if (text[next] === ",") sequenceEnds[index] = sequenceEnd(nextToken[next + 1]!, close);
  }
  return valueEnds;
}
