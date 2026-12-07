export const ALLOWED_TONES = ['professional', 'friendly', 'apologetic'];

const REQUIRED_STRING_FIELDS = ['customerName', 'complaint', 'tone'];

/**
 * Validates and normalizes the POST /support/reply payload.
 * Returns either { valid: true, data } or { valid: false, error }.
 */
export function validateSupportRequest(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return {
      valid: false,
      error: 'Request body must be a JSON object.',
    };
  }

  for (const field of REQUIRED_STRING_FIELDS) {
    const value = body[field];
    if (typeof value !== 'string' || value.trim().length === 0) {
      return {
        valid: false,
        error: `Field "${field}" must be a non-empty string.`,
      };
    }
  }

  const normalizedTone = body.tone.trim().toLowerCase();
  if (!ALLOWED_TONES.includes(normalizedTone)) {
    return {
      valid: false,
      error: `Field "tone" must be one of: ${ALLOWED_TONES.join(', ')}.`,
    };
  }

  return {
    valid: true,
    data: {
      customerName: body.customerName.trim(),
      complaint: body.complaint.trim(),
      tone: normalizedTone,
    },
  };
}
