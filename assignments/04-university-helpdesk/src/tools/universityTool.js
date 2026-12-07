import { tool } from 'langchain';
import { z } from 'zod';
import { lookupUniversityInformation } from '../data/universityData.js';

/**
 * Creates the get_university_information LangChain tool with Zod input validation and execution logging.
 */
export function createUniversityInfoTool(logger = console) {
  return tool(
    async ({ topic }) => {
      logger.log(`[Helpdesk Tool] get_university_information called with topic="${topic}"`);
      const result = lookupUniversityInformation(topic);
      return JSON.stringify(result);
    },
    {
      name: 'get_university_information',
      description:
        'Retrieves official university policy information for a specific topic such as attendance, examination, fees, library, assignments, or scholarship. Call this once per relevant topic.',
      schema: z.object({
        topic: z
          .string()
          .trim()
          .min(1)
          .describe(
            'The policy topic to look up (for example: "attendance", "examination", "fees", "library", "assignments", or "scholarship").'
          ),
      }),
    }
  );
}
