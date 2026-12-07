const REQUIRED_STRINGS = ['targetRole', 'experienceLevel', 'location'];

/**
 * Validates POST /career/analyze payloads before agent invocation.
 * Supports optional weeksAvailable (integer 1..52, default 4).
 */
export function validateCareerRequest(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, error: 'Request body must be a JSON object.' };
  }

  for (const field of REQUIRED_STRINGS) {
    const value = body[field];
    if (typeof value !== 'string' || value.trim().length === 0) {
      return { valid: false, error: `Field "${field}" must be a non-empty string.` };
    }
  }

  if (!Array.isArray(body.currentSkills)) {
    return { valid: false, error: 'Field "currentSkills" must be an array of strings.' };
  }

  const normalizedSkills = [];
  for (const skill of body.currentSkills) {
    if (typeof skill !== 'string' || skill.trim().length === 0) {
      return {
        valid: false,
        error: 'Every item in "currentSkills" must be a non-empty string.',
      };
    }
    normalizedSkills.push(skill.trim());
  }

  let weeksAvailable = 4;
  if (body.weeksAvailable !== undefined) {
    if (
      typeof body.weeksAvailable !== 'number' ||
      !Number.isInteger(body.weeksAvailable) ||
      body.weeksAvailable < 1 ||
      body.weeksAvailable > 52
    ) {
      return {
        valid: false,
        error: 'Optional field "weeksAvailable" must be an integer between 1 and 52.',
      };
    }
    weeksAvailable = body.weeksAvailable;
  }

  return {
    valid: true,
    data: {
      targetRole: body.targetRole.trim(),
      currentSkills: normalizedSkills,
      experienceLevel: body.experienceLevel.trim(),
      location: body.location.trim(),
      weeksAvailable,
    },
  };
}
