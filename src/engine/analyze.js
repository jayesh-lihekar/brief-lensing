import { randomUUID } from "node:crypto";

import { normaliseSources } from "./normalise.js";
import { runAllDetectorsForSources } from "./detectors/index.js";
import { verifyCandidates } from "./verify.js";
import { labelVerifiedCandidates } from "./label.js";

import { generateProjectBrief } from "./generate/brief.js";
import { generateChecklist } from "./generate/checklist.js";
import { generateQuestions } from "./generate/questions.js";

import { AnalysisResultSchema } from "../shared/schemas.js";
import { getAllFieldIds } from "./data/fields.js";

function createId(prefix) {
  return `${prefix}-${randomUUID()}`;
}

function countLabels(items) {
  const counts = {
    confirmed: 0,
    unclear: 0,
    missing: 0,
    conflicting: 0,
    total: items.length,
  };

  for (const item of items) {
    counts[item.label] += 1;
  }

  return counts;
}

export const PINNED_DETECTOR_ID = "reply-confirmation";
const MAX_PINNED_VALUE_CHARS = 500;

/**
 * A confirmed reply answers one field chosen by the user. When no rule
 * detector found anything for that field in the reply, the reply text
 * itself becomes a concrete candidate, quoted from the reply source so
 * it still passes evidence verification.
 *
 * pinnedFields: [{ sourceId, fieldId }]
 */
function buildPinnedCandidates(pinnedFields, sources, detected) {
  if (!Array.isArray(pinnedFields) || pinnedFields.length === 0) {
    return [];
  }

  const pinned = [];

  for (const { sourceId, fieldId } of pinnedFields) {
    const source = sources.find((entry) => entry.sourceId === sourceId);

    if (!source || source.acceptedForAnalysis === false || !fieldId) {
      continue;
    }

    const alreadyDetected = detected.some(
      (candidate) =>
        candidate.sourceId === sourceId && candidate.fieldId === fieldId
    );

    if (alreadyDetected) {
      continue;
    }

    const quote = source.text.trim();

    if (!quote) {
      continue;
    }

    const start = source.text.indexOf(quote);

    pinned.push({
      candidateId: `pin-${sourceId}-${fieldId}`,
      fieldId,
      proposedValue: quote.slice(0, MAX_PINNED_VALUE_CHARS).trim(),
      kind: "concrete",
      sourceId,
      quote,
      start,
      end: start + quote.length,
      detectorId: PINNED_DETECTOR_ID,
      origin: "rules",
    });
  }

  return pinned;
}

export function analyzeSources(inputSources, options = {}) {
  if (!Array.isArray(inputSources) || inputSources.length === 0) {
    throw new Error("At least one source segment is required.");
  }

  const sources = normaliseSources(inputSources);
  const detected = runAllDetectorsForSources(sources);
  const candidates = [
    ...detected,
    ...buildPinnedCandidates(options.pinnedFields, sources, detected),
  ];
  const verification = verifyCandidates(candidates, sources);

  const items = labelVerifiedCandidates(verification.verified);
  const fieldIds = getAllFieldIds();

  if (
    items.length !== 13 ||
    fieldIds.length !== 13 ||
    new Set(items.map((item) => item.fieldId)).size !== 13
  ) {
    throw new Error(
      "Analysis must contain exactly 13 unique requirement fields."
    );
  }

  const warnings = [];

  if (verification.rejectedCount > 0) {
    warnings.push(
      `${verification.rejectedCount} candidate(s) were rejected during evidence verification.`
    );
  }

  if (options.useAI === true) {
    warnings.push(
      "AI was requested but no AI provider is connected. Rules-only analysis was used."
    );
  }

  const result = {
    analysisId: options.analysisId || createId("analysis"),
    briefId: options.briefId || createId("brief"),
    version: options.version || 1,

    sourceSegments: sources.map((source) => ({
      sourceId: source.sourceId,
      sourceType: source.sourceType,
      sequence: source.sequence,
      text: source.text,
      acceptedForAnalysis: source.acceptedForAnalysis,
    })),

    items,
    counts: countLabels(items),
    projectBrief: generateProjectBrief(items),
    checklist: generateChecklist(items),
    questions: generateQuestions(items),

    rejectedCandidateCount: verification.rejectedCount,
    processingMode: "rules_only",
    usedAI: false,
    warnings,
  };

  const parsed = AnalysisResultSchema.safeParse(result);

  if (!parsed.success) {
    const details = parsed.error.issues
      .map(
        (issue) =>
          `${issue.path.join(".")}: ${issue.message}`
      )
      .join("\n");

    throw new Error(
      `AnalysisResult validation failed:\n${details}`
    );
  }

  return parsed.data;
}

export function analyzeRequest(requestText, options = {}) {
  if (typeof requestText !== "string") {
    throw new TypeError("Request text must be a string.");
  }

  return analyzeSources(
    [
      {
        sourceId: "source-original",
        sourceType: "original",
        sequence: 0,
        text: requestText,
        acceptedForAnalysis: true,
      },
    ],
    options
  );
}