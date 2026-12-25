import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Entry for the make.fun "Boost make.fun's newest posts on X" bounty.
// POSTS.json (next to this file) lists up to 4 public X post URLs.
// This program validates that list and copies the file, byte for byte,
// to /output/POSTS.json. Standard library only, no network, and the
// output is identical on every run.

const here = dirname(fileURLToPath(import.meta.url));
// In the grader the repository sits at /bot and output goes to /output;
// MAKEFUN_BOT_DIR / MAKEFUN_OUTPUT_DIR stand in for those when running
// anywhere else. Without them, POSTS.json is read from beside this file.
const botDir = process.env.MAKEFUN_BOT_DIR ?? here;
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const source = join(botDir, "POSTS.json");

const data: unknown = JSON.parse(readFileSync(source, "utf8"));
if (typeof data !== "object" || data === null || !("posts" in data)) {
  throw new Error('POSTS.json must be an object with a "posts" array');
}
const posts: unknown = (data as { posts: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  throw new Error('"posts" must contain between 1 and 4 post URLs');
}
const pattern = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;
const seen = new Set<string>();
for (const post of posts) {
  if (typeof post !== "string" || !pattern.test(post)) {
    throw new Error(`Not a valid X post URL: ${String(post)}`);
  }
  if (seen.has(post)) {
    throw new Error(`Duplicate post URL: ${post}`);
  }
  seen.add(post);
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(source, join(outputDir, "POSTS.json"));
console.log(`Wrote POSTS.json to ${outputDir} (${posts.length} posts)`);
