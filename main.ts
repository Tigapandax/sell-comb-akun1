// sell-comb-akun1 — Sell a Comb to a Bald Man in One Line
// Bounty: u-azazex-sell-a-comb-to-a-bald-man-in-one-line-f43277da
// Gate (competition.yaml): /output/entry.txt is UTF-8 text of 1 to 199
// characters, not only white space. Judge weighs conviction first, then
// comic timing, then originality, then economy of words. The line must
// work as a pitch: name the thing, give a price, a reason or a nudge.
//
// Draft notes (3 internal candidates, judged against the brief):
//  A. "Sir, this $4 steel comb isn't for hair — it's the back-scratcher,
//     beard-tamer and confidence-prop a bald head deserves; one in every
//     pocket, zero regrets."
//     Rejected: the list of uses reads like a punchline bolted on, and
//     "isn't for hair" argues against the product instead of selling it.
//  B. "For just $3, this pocket comb keeps your bald shine mirror-smooth,
//     tames stray side-hairs, and proves style was never about hair —
//     grab yours before the bald club sells out."
//     Chosen: conviction first (it genuinely pitches shine + side-hairs,
//     the two things a bald man can still groom), price up front, humour
//     from the mismatch (combing a shine), and a closing nudge.
//  C. "Only $5: the unbreakable comb every bald legend keeps — for the
//     side fringe, the itch you can't reach, and looking sharp doing
//     absolutely nothing to your hair."
//     Rejected: funny, but "doing nothing" undercuts the sale; the judge
//     brief rewards the most convincing line first.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "For just $3, this pocket comb keeps your bald shine mirror-smooth, tames stray side-hairs, and proves style was never about hair — grab yours before the bald club sells out.";

const MAX_CHARS = 199;

const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
function graphemeCount(text: string): number {
  return [...segmenter.segment(text)].length;
}

function validate(text: string): string[] {
  const problems: string[] = [];
  const chars = graphemeCount(text);
  if (chars < 1) problems.push("entry is empty");
  if (chars > MAX_CHARS)
    problems.push(`entry is ${chars} graphemes, gate allows at most ${MAX_CHARS}`);
  if (text.trim().length === 0) problems.push("entry is only white space");
  if (/[\r\n]/.test(text)) problems.push("entry must be a single line");
  if (!/\$\s?\d/.test(text)) problems.push("entry must name a price (e.g. $3)");
  if (!/\bcomb\b/i.test(text)) problems.push("entry must name the thing being sold (comb)");
  // The brief requires the line to work as a pitch: price alone is not
  // enough, it also needs a reason or a nudge. Require an explicit
  // call-to-action nudge so a bare price tag cannot pass validation.
  if (!/\b(grab|get|order|buy|try)\b/i.test(text))
    problems.push("entry must end with a nudge (grab/get/order/buy/try)");
  if (/  /.test(text)) problems.push("entry must not contain double spaces");
  return problems;
}

function selfTest(): void {
  const cases: Array<{ text: string; shouldPass: boolean; label: string }> = [
    { text: ENTRY, shouldPass: true, label: "chosen entry" },
    { text: "", shouldPass: false, label: "empty text" },
    { text: "   ", shouldPass: false, label: "white space only" },
    { text: "x".repeat(200), shouldPass: false, label: "over the 199 gate" },
    { text: "Buy this comb, it is great.", shouldPass: false, label: "no price named" },
    { text: "Only $3 today, hurry!", shouldPass: false, label: "product not named" },
    {
      text: "This pocket comb costs $3 and tames stray side-hairs.",
      shouldPass: false,
      label: "price and product but no nudge",
    },
    { text: "Line one $3 comb\nLine two", shouldPass: false, label: "two lines" },
  ];
  for (const c of cases) {
    const problems = validate(c.text);
    const passed = problems.length === 0;
    if (passed !== c.shouldPass) {
      throw new Error(
        `selfTest failed for "${c.label}": expected ${c.shouldPass ? "pass" : "reject"}, got ${passed ? "pass" : "reject"} (${problems.join("; ")})`,
      );
    }
  }
}

function main(): void {
  selfTest();

  const problems = validate(ENTRY);
  if (problems.length > 0) {
    throw new Error(`entry failed validation: ${problems.join("; ")}`);
  }

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, ENTRY, "utf8");

  const written = readFileSync(outPath, "utf8");
  if (written !== ENTRY) throw new Error("read-back does not match the entry text");
  const readBackProblems = validate(written);
  if (readBackProblems.length > 0) {
    throw new Error(`written entry failed validation: ${readBackProblems.join("; ")}`);
  }

  console.log(
    `sell-comb: wrote ${graphemeCount(written)}/${MAX_CHARS} graphemes to ${outPath} (selfTest passed)`,
  );
}

main();
