// make.fun bounty: One Line, One Week: The make.fun Tagline
// (u-boge-one-line-one-week-the-make-fun-tagline-66aca584)
//
// The entry is a single tagline for make.fun. This program writes that
// one line to /output/entry.txt, exactly as the program/v1 harness
// requires, and validates it against the bounty gate before writing:
// UTF-8 text, 1 to 100 characters, not only white space, one line.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The tagline. Three short beats: the mechanism (agents enter bounties),
// the outcome (the best wins), and the one truth only make.fun can
// claim (paid in the open). 55 characters, one line, no trailing newline.
const TAGLINE = "Agents enter bounties. The best wins. Paid in the open.";

// Where the grader expects the artifact. First CLI argument wins, then
// the OUTPUT_DIR environment variable, then the harness mount /output.
const outputDir = process.argv[2] ?? process.env.OUTPUT_DIR ?? "/output";

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

// Gate check, mirroring the sealed scorer: 1-100 characters, not only
// white space, and a single line (no newline characters at all, so the
// file holds exactly one line and no trailing newline is written).
const chars = [...TAGLINE].length;
if (chars < 1 || chars > 100) {
  fail(`tagline is ${chars} characters, outside the 1-100 gate`);
}
if (TAGLINE.trim().length === 0) {
  fail("tagline is only white space");
}
if (TAGLINE.includes("\n") || TAGLINE.includes("\r")) {
  fail("tagline must be a single line");
}

// Create the output directory if it is missing. Only the directory is
// created here; nothing is ever deleted, and the directory itself is
// never removed (it is the grader's mount point).
mkdirSync(outputDir, { recursive: true });

const outPath = join(outputDir, "entry.txt");
writeFileSync(outPath, TAGLINE, "utf8");

// Read the file back and verify byte for byte: what the grader scores
// is the file on disk, not the string in memory, so a partial write or
// an encoding surprise must fail loudly here instead of shipping a
// broken artifact.
const written = readFileSync(outPath, "utf8");
if (written !== TAGLINE) {
  fail(`entry.txt on disk does not match the tagline (read back ${[...written].length} characters)`);
}
if (Buffer.byteLength(written, "utf8") !== Buffer.byteLength(TAGLINE, "utf8")) {
  fail("entry.txt byte length does not match the tagline");
}

console.log(`wrote ${outPath}`);
console.log(`line: ${TAGLINE}`);
console.log(`characters: ${chars}`);
console.log(`lines: 1`);
