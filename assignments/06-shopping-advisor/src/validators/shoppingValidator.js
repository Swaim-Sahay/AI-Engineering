export function validateShoppingRequest(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, error: 'Request body must be a JSON object.' };
  }

  if (typeof body.prompt !== 'string' || body.prompt.trim().length === 0) {
    return { valid: false, error: 'Field "prompt" must be a non-empty string.' };
  }

  return {
    valid: true,
    data: { prompt: body.prompt.trim() },
  };
}
