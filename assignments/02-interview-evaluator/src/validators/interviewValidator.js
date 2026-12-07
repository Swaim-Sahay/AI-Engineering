const REQUIRED_FIELDS = ['topic', 'difficulty', 'question', 'candidateAnswer'];

/**
 * Validates POST /interview/evaluate request payloads.
 * Supports optional non-empty referenceAnswer for bonus rubric comparison.
 */
export function validateInterviewRequest(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, error: 'Request body must be a JSON object.' };
  }

  for (const field of REQUIRED_FIELDS) {
    const value = body[field];
    if (typeof value !== 'string' || value.trim().length === 0) {
      return {
        valid: false,
        error: `Field "${field}" must be a non-empty string.`,
      };
    }
  }

  let referenceAnswer;
  if (body.referenceAnswer !== undefined) {
    if (typeof body.referenceAnswer !== 'string' || body.referenceAnswer.trim().length === 0) {
      return {
        valid: false,
        error: 'Optional field "referenceAnswer" must be a non-empty string when provided.',
      };
    }
    referenceAnswer = body.referenceAnswer.trim();
  }

  return {
    valid: true,
    data: {
      topic: body.topic.trim(),
      difficulty: body.difficulty.trim(),
      question: body.question.trim(),
      candidateAnswer: body.candidateAnswer.trim(),
      ...(referenceAnswer ? { referenceAnswer } : {}),
    },
  };
}
