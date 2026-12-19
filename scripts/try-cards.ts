/**
 * `pnpm try:cards <path-to-resume.txt> [profile.md-out]` — the Phase 1.1
 * acceptance check, and the Gate 1 script to run on a real resume.
 *
 * It reads a plain-text resume, runs it through `extractCards` (one live
 * `cards` call through `src/lib/llm.ts`), prints the resulting `profile.md` to
 * stdout and a one-line usage/cost summary to stderr, and exits non-zero if
 * any card has no resume lines or no skills, or if the model returned a line
 * that is not in the pasted text (it is dropped, so the card is missing it).
 * Each card's years and number of lines are printed to stderr.
 *
 *   pnpm try:cards src/lib/__fixtures__/resumes/videographer.txt
 *   pnpm try:cards ~/resume.txt out/profile.md
 *
 * It prints no credentials. What comes out is the profile the app would store
 * in the browser, and that now includes the pasted text itself under
 * `## Inputs` (technical-plan.md D56): the whole file is recorded as the
 * resume, the way the app records it, so treat the output like the resume it
 * was made from. Needs `ANTHROPIC_API_KEY`, `ACCESS_CODE` (the call is
 * charged to that code, technical-plan.md D71) and the local Supabase stack,
 * which holds the code's budget and the anonymous `llm_usage` row.
 */

import { readFileSync, writeFileSync } from "node:fs";
import process from "node:process";

import { CardsInputError, MAX_SKILL_WORDS, extractCards } from "../src/lib/cards";
import { llm } from "../src/lib/llm";
import { parseProfile, serializeProfile } from "../src/lib/profile";
import { newSessionId, newSessionState } from "../src/lib/session";
import { recordResume } from "../src/lib/workspace";

import { keyedLlm, scriptAccessCodeKey } from "./script-access-code";

const USAGE = "usage: pnpm try:cards <path-to-resume.txt> [profile.md-out]";

function fail(message: string): never {
  process.stderr.write(`${message}\n`);
  process.exit(1);
}

async function main(): Promise<void> {
  const [input, output] = process.argv.slice(2);
  if (input === undefined || input === "-h" || input === "--help") fail(USAGE);
  const codeKey = await scriptAccessCodeKey();
  if (process.env.ANTHROPIC_API_KEY === undefined || process.env.ANTHROPIC_API_KEY === "") {
    fail("ANTHROPIC_API_KEY is not set. Put it in .env.local and try again.");
  }

  let text: string;
  try {
    text = readFileSync(input, "utf8");
  } catch {
    // The path is the user's own argument, so echoing it is not content.
    fail(`Could not read ${input}\n${USAGE}`);
  }

  const started = Date.now();
  // The browser records the paste before the turn.
  const { profile } = parseProfile(recordResume(newSessionState(), text).profileMd);
  const result = await extractCards(keyedLlm(llm(), codeKey), { sessionId: newSessionId(), text, profile }).catch(
    (error: unknown) => {
      if (error instanceof CardsInputError) fail(error.message);
      throw error;
    },
  );

  const md = serializeProfile(result.profile);
  if (output === undefined) {
    process.stdout.write(md);
  } else {
    writeFileSync(output, md, "utf8");
    process.stderr.write(`wrote ${output}\n`);
  }

  const { usage, costUsd } = result.metrics;
  process.stderr.write(
    `${String(result.cards.length)} cards | ` +
      `${String(result.profile.skills.inferred.length)} inferred skills | ` +
      `in ${String(usage.input)} (cache r${String(usage.cacheRead)}/w${String(usage.cacheWrite)}) ` +
      `out ${String(usage.output)} tok | $${costUsd.toFixed(4)} | ` +
      `${String(Math.round((Date.now() - started) / 100) / 10)}s\n`,
  );

  for (const card of result.cards) {
    process.stderr.write(`${card.id} ${card.title} — years: ${card.years ?? "(none)"}; ${String(card.highlights.length)} lines\n`);
    process.stderr.write(`  skills: ${card.skills.join(" | ")}\n`);
  }
  process.stderr.write(`inferred skills: ${result.profile.skills.inferred.join(" | ") || "(none)"}\n`);
  // The acceptance rule, checked here so the exit code carries it.
  const problems: string[] = [];
  if (result.cards.length < 3 || result.cards.length > 6) {
    problems.push(`expected 3-6 cards, got ${String(result.cards.length)}`);
  }
  for (const card of result.cards) {
    if (card.highlights.length === 0) problems.push(`${card.id} has no resume lines`);
    if (card.skills.length === 0) problems.push(`${card.id} has no skills`);
  }
  if (result.unmatchedHighlights > 0) {
    problems.push(`${String(result.unmatchedHighlights)} lines were reworded and dropped`);
  }
  // Areas of expertise are short noun phrases (technical-plan.md D48). Whether a
  // phrase names an expertise is read by eye from the lines printed above.
  const printed = new Set([...result.cards.flatMap((card) => card.skills), ...result.profile.skills.inferred]);
  const wordy = [...printed].filter((skill) => skill.trim().split(/\s+/).length > MAX_SKILL_WORDS);
  if (wordy.length > 0) {
    problems.push(`${String(wordy.length)} skills run over ${String(MAX_SKILL_WORDS)} words`);
  }
  if (problems.length > 0) fail(`FAILED: ${problems.join("; ")}`);
  process.stderr.write(`PASS: every card holds lines from the pasted text and >=1 skill; no skill runs over ${String(MAX_SKILL_WORDS)} words\n`);
}

main().catch((error: unknown) => {
  // Never print the request or the model's text — only what went wrong.
  process.stderr.write(
    `${error instanceof Error ? `${error.name}: ${error.message}` : String(error)}\n`,
  );
  process.exitCode = 1;
});
