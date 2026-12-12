import { describe, expect, it } from "vitest";
import { analyzeRequest } from "../../src/engine/analyze.js";
import {
  briefFileName,
  buildBriefMarkdown,
  buildQuestionsText,
} from "../../src/lib/briefExport.js";

const REQUEST =
  "Build a website for Green Plate Restaurant with Home, Menu and Contact pages. " +
  "Budget is $2,000 but finance said $3,000. Launch quickly. We will provide the logo.";

describe("Brief Lensing Markdown export", () => {
  it("returns an empty string without an analysis", () => {
    expect(buildBriefMarkdown(null)).toBe("");
    expect(buildQuestionsText(null)).toBe("");
  });

  it("includes every status section that has items, plus questions", () => {
    const analysis = analyzeRequest(REQUEST);
    const md = buildBriefMarkdown(analysis);

    expect(md.startsWith("# Project Brief\n")).toBe(true);
    expect(md).toContain(analysis.projectBrief);
    expect(md).toContain(`- Confirmed: ${analysis.counts.confirmed}`);

    for (const [label, heading] of [
      ["confirmed", "## Confirmed requirements"],
      ["conflicting", "## Conflicting"],
      ["unclear", "## Unclear"],
      ["missing", "## Missing"],
    ]) {
      const has = analysis.items.some((item) => item.label === label);
      expect(md.includes(heading)).toBe(has);
    }

    if (analysis.questions.length > 0) {
      expect(md).toContain("## Questions for the client");
      expect(md).toContain(`1. [${analysis.questions[0].priority.toUpperCase()}]`);
    }
    expect(md.trimEnd().endsWith("_Generated with Brief Lensing._")).toBe(true);
  });

  it("renders checklist items as Markdown checkboxes that reflect state", () => {
    const analysis = analyzeRequest(REQUEST);
    const first = analysis.checklist[0];
    expect(first).toBeDefined();
    const ticked = {
      ...analysis,
      checklist: analysis.checklist.map((c, i) => (i === 0 ? { ...c, checked: true } : c)),
    };
    expect(buildBriefMarkdown(ticked)).toContain(`- [x] ${first.text}`);
  });

  it("numbers questions as plain text", () => {
    const text = buildQuestionsText({
      questions: [{ text: "What is the budget?" }, { text: "When is launch?" }],
    });
    expect(text).toBe("1. What is the budget?\n2. When is launch?");
  });

  it("builds a dated, safe file name", () => {
    expect(briefFileName(new Date("2026-12-12T10:00:00Z"))).toBe(
      "brief-lensing-brief-2026-12-12.md"
    );
  });
});
