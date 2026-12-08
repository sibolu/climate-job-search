/**
 * `pnpm research:sync` — copy the O*NET research summary into this repo.
 *
 * The exploration lives in the public repo `sibolu/onet-explore`; only its two
 * summary files matter here. This script reads them at the tip of `main` and
 * writes them to `docs/research/onet/`, with a `SOURCE` file naming the commit
 * they came from. It is one-way: nothing is ever written back to that repo
 * (decisions.md 2026-12-08-backend-1). Commit the result; `git diff
 * docs/research/onet/` is then the changelog of what the research says.
 *
 * Dev-only fetch path outside `src/lib/llm.ts`, like `research:check-links`
 * (D59): it reaches only api.github.com and raw.githubusercontent.com, needs
 * no token (the repo is public), and prints status codes, never bodies.
 */

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const REPO = "sibolu/onet-explore";
const BRANCH = "main";
const FILES = ["findings.md", "prioritized_data.csv"] as const;
const OUT_DIR = "docs/research/onet";
const USER_AGENT = "research-sync/1.0";
const TIMEOUT_MS = 30_000;

async function get(url: string, accept?: string): Promise<Response> {
  const res = await fetch(url, {
    headers: { "User-Agent": USER_AGENT, ...(accept ? { Accept: accept } : {}) },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`GET ${url} answered ${res.status}`);
  return res;
}

async function main(): Promise<void> {
  const commit = (await (
    await get(`https://api.github.com/repos/${REPO}/commits/${BRANCH}`, "application/vnd.github+json")
  ).json()) as { sha?: unknown };
  if (typeof commit.sha !== "string" || !/^[0-9a-f]{40}$/.test(commit.sha)) {
    throw new Error(`No commit sha for ${REPO}@${BRANCH}`);
  }
  const sha = commit.sha;

  // Fetch everything before writing anything, so a failure leaves the old copy whole.
  const bodies = await Promise.all(
    FILES.map(async (file) => (await get(`https://raw.githubusercontent.com/${REPO}/${sha}/${file}`)).text()),
  );

  await mkdir(OUT_DIR, { recursive: true });
  await Promise.all(FILES.map((file, i) => writeFile(path.join(OUT_DIR, file), bodies[i])));
  await writeFile(
    path.join(OUT_DIR, "SOURCE"),
    [
      `Synced by \`pnpm research:sync\`; do not edit here, edit in ${REPO}.`,
      `repo: https://github.com/${REPO}`,
      `commit: ${sha}`,
      `files: ${FILES.join(", ")}`,
      "",
    ].join("\n"),
  );

  console.log(`Synced ${FILES.length} files from ${REPO}@${sha.slice(0, 7)} into ${OUT_DIR}/`);
}

main().catch((error: unknown) => {
  console.error(`research:sync failed: ${error instanceof Error ? error.message : "unknown error"}`);
  process.exit(1);
});
