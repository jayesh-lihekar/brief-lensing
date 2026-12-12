import { getFieldDefinition } from "../engine/data/fields.js";

const STATUS_SECTIONS = Object.freeze([
  { label: "confirmed", heading: "Confirmed requirements" },
  { label: "conflicting", heading: "Conflicting — needs a decision" },
  { label: "unclear", heading: "Unclear — needs clarification" },
  { label: "missing", heading: "Missing — not mentioned" },
]);

function fieldLabel(fieldId) {
  return getFieldDefinition(fieldId)?.label ?? fieldId;
}

function checkbox(item) {
  return `- [${item.checked ? "x" : " "}] ${item.text}`;
}

/**
 * Builds a complete, shareable Markdown brief from an analysis result.
 * Pure function: no DOM, no storage, safe to unit test and reuse.
 */
export function buildBriefMarkdown(analysis, { title = "Project Brief" } = {}) {
  if (!analysis) return "";
  const { counts, items = [], checklist = [], questions = [] } = analysis;

  const lines = [
    `# ${title}`,
    "",
    "## Overview",
    analysis.projectBrief,
    "",
    "## Status summary",
    `- Confirmed: ${counts.confirmed}`,
    `- Unclear: ${counts.unclear}`,
    `- Missing: ${counts.missing}`,
    `- Conflicting: ${counts.conflicting}`,
    "",
  ];

  for (const { label, heading } of STATUS_SECTIONS) {
    const group = items.filter((item) => item.label === label);
    if (group.length === 0) continue;
    lines.push(`## ${heading}`);
    for (const item of group) {
      lines.push(
        item.value
          ? `- **${fieldLabel(item.fieldId)}:** ${item.value}`
          : `- **${fieldLabel(item.fieldId)}**`
      );
    }
    lines.push("");
  }

  const deliverables = checklist.filter((c) => c.group === "deliverable");
  if (deliverables.length > 0) {
    lines.push("## Deliverables", ...deliverables.map(checkbox), "");
  }

  const blockers = checklist.filter((c) => c.group === "resolve_before_start");
  if (blockers.length > 0) {
    lines.push("## Resolve before work starts", ...blockers.map(checkbox), "");
  }

  if (questions.length > 0) {
    lines.push("## Questions for the client");
    questions.forEach((q, index) => {
      lines.push(`${index + 1}. [${q.priority.toUpperCase()}] ${q.text}`);
    });
    lines.push("");
  }

  lines.push("---", "_Generated with Brief Lensing._");
  return lines.join("\n");
}

/** Numbered list of clarification questions, ready to paste into an email. */
export function buildQuestionsText(analysis) {
  return (analysis?.questions ?? [])
    .map((q, index) => `${index + 1}. ${q.text}`)
    .join("\n");
}

/** File-system-safe file name, e.g. "brief-lensing-brief-2026-12-12.md". */
export function briefFileName(date = new Date()) {
  return `brief-lensing-brief-${date.toISOString().slice(0, 10)}.md`;
}

/** Triggers a browser download of the given text. Browser-only. */
export function downloadTextFile(fileName, text, mimeType = "text/markdown") {
  const url = URL.createObjectURL(new Blob([text], { type: `${mimeType};charset=utf-8` }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
