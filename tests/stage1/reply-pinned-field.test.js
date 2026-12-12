import { describe, it, expect } from "vitest";

import { analyzeRequest } from "../../src/engine/analyze.js";
import { processReply, confirmReplyMatch } from "../../src/engine/reply.js";

// Text that no rule detector maps to any field.
const FREE_TEXT_ANSWER = "Navy blue and gold, serif headings.";
// Text the vague detector already maps to designDirection.
const VAGUE_DESIGN_ANSWER = "Clean and minimal, mostly white with green accents.";

function createBriefState(originalRequest = "We need a website for our business.") {
  const analysis = analyzeRequest(originalRequest);

  return {
    briefId: analysis.briefId,
    version: analysis.version,
    originalRequest: analysis.sourceSegments.find(
      (source) => source.sourceType === "original"
    ),
    replies: [],
    currentAnalysis: analysis,
    changeHistory: [],
  };
}

function applyResult(state, result) {
  const replies = state.replies.some((r) => r.replyId === result.reply.replyId)
    ? state.replies.map((r) => (r.replyId === result.reply.replyId ? result.reply : r))
    : [...state.replies, result.reply];

  return {
    ...state,
    version: result.analysis.version,
    replies,
    currentAnalysis: result.analysis,
    changeHistory: [...state.changeHistory, result.changeList],
  };
}

function itemFor(analysis, fieldId) {
  return analysis.items.find((item) => item.fieldId === fieldId);
}

describe("confirmed replies pin their chosen field", () => {
  it("a linked reply fills its question's field even when no detector matches", () => {
    const state = createBriefState();
    const question = state.currentAnalysis.questions.find(
      (q) => q.fieldId === "designDirection"
    );

    const result = processReply({
      briefState: state,
      newReply: { text: FREE_TEXT_ANSWER, questionId: question.questionId },
    });

    const item = itemFor(result.analysis, "designDirection");
    expect(item.label).toBe("confirmed");
    expect(item.value).toBe(FREE_TEXT_ANSWER);
    expect(item.evidence[0].sourceId).toBe(result.reply.sourceId);
    expect(item.evidence[0].quote).toBe(FREE_TEXT_ANSWER);
    expect(
      result.changeList.events.some((e) => e.fieldId === "designDirection")
    ).toBe(true);
  });

  it("a confirmed pending reply fills the field the user selected", () => {
    const state = createBriefState();
    const pending = processReply({
      briefState: state,
      newReply: { text: FREE_TEXT_ANSWER },
    });
    expect(pending.reply.status).toBe("pending_confirmation");

    const pendingState = applyResult(state, pending);
    const result = confirmReplyMatch({
      briefState: pendingState,
      briefId: pendingState.briefId,
      replyId: pending.reply.replyId,
      matchedFieldId: "designDirection",
      confirmed: true,
    });

    const item = itemFor(result.analysis, "designDirection");
    expect(item.label).toBe("confirmed");
    expect(item.value).toBe(FREE_TEXT_ANSWER);
  });

  it("keeps earlier pinned answers when a later reply is added", () => {
    const state = createBriefState();
    const question = state.currentAnalysis.questions.find(
      (q) => q.fieldId === "designDirection"
    );
    const first = applyResult(
      state,
      processReply({
        briefState: state,
        newReply: { text: FREE_TEXT_ANSWER, questionId: question.questionId },
      })
    );

    const second = processReply({
      briefState: first,
      newReply: { text: "The project budget is INR 50000." },
    });

    expect(itemFor(second.analysis, "designDirection").value).toBe(
      FREE_TEXT_ANSWER
    );
  });

  it("leaves a vague answer unclear instead of pinning it as confirmed", () => {
    const state = createBriefState();
    const question = state.currentAnalysis.questions.find(
      (q) => q.fieldId === "designDirection"
    );

    const result = processReply({
      briefState: state,
      newReply: { text: VAGUE_DESIGN_ANSWER, questionId: question.questionId },
    });

    expect(itemFor(result.analysis, "designDirection").label).toBe("unclear");
  });

  it("does not add a pin when detectors already found the field in the reply", () => {
    const state = createBriefState();
    const question = state.currentAnalysis.questions.find(
      (q) => q.fieldId === "budget"
    );

    const result = processReply({
      briefState: state,
      newReply: {
        text: "The project budget is INR 50000.",
        questionId: question.questionId,
      },
    });

    const item = itemFor(result.analysis, "budget");
    expect(item.label).toBe("confirmed");
    expect(item.value).not.toBe("The project budget is INR 50000.");
  });
});
