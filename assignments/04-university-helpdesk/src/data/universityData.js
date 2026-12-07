export const UNIVERSITY_INFORMATION = [
  { topic: 'attendance', information: 'Students must maintain a minimum attendance of 75%.' },
  { topic: 'examination', information: 'End-term examinations begin on December 15.' },
  { topic: 'fees', information: 'The semester fee payment deadline is December 5.' },
  { topic: 'library', information: 'The library is open from 8 AM to 10 PM.' },
  { topic: 'assignments', information: 'Late submissions carry a penalty of 10% per day.' },
  {
    topic: 'scholarship',
    information: 'Students with a CGPA above 9 are eligible to apply for a merit scholarship.',
  },
];

const TOPIC_ALIASES = {
  exam: 'examination',
  exams: 'examination',
  examinations: 'examination',
  fee: 'fees',
  tuition: 'fees',
  assignment: 'assignments',
  submission: 'assignments',
  submissions: 'assignments',
  scholarships: 'scholarship',
  merit: 'scholarship',
};

/**
 * Deterministic lookup of university policy by normalized topic name or common alias.
 */
export function lookupUniversityInformation(rawTopic) {
  if (typeof rawTopic !== 'string' || rawTopic.trim().length === 0) {
    return {
      found: false,
      topic: '',
      message: 'Please provide a valid non-empty topic.',
    };
  }

  const normalized = rawTopic.trim().toLowerCase().replace(/\s+/g, ' ');
  const resolvedTopic = TOPIC_ALIASES[normalized] || normalized;

  const exactMatch = UNIVERSITY_INFORMATION.find((entry) => entry.topic === resolvedTopic);
  if (exactMatch) {
    return {
      found: true,
      topic: exactMatch.topic,
      information: exactMatch.information,
    };
  }

  const partialMatch = UNIVERSITY_INFORMATION.find(
    (entry) => resolvedTopic.includes(entry.topic) || entry.topic.includes(resolvedTopic)
  );
  if (partialMatch) {
    return {
      found: true,
      topic: partialMatch.topic,
      information: partialMatch.information,
    };
  }

  return {
    found: false,
    topic: normalized,
    message: `No university policy found for topic "${normalized}".`,
  };
}
