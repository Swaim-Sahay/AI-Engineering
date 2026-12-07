import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { validateCareerRequest } from '../src/validators/careerValidator.js';
import { buildCareerPrompt, CAREER_AGENT_SYSTEM_PROMPT } from '../src/prompts/careerPrompt.js';
import {
  createCareerResearchService,
  extractFinalAgentText,
} from '../src/services/careerService.js';
import { createApp } from '../src/app.js';

function startTestServer(app) {
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, baseUrl: `http://127.0.0.1:${server.address().port}` });
    });
  });
}

test('validateCareerRequest accepts valid profile, empty currentSkills, and optional weeksAvailable', () => {
  const res = validateCareerRequest({
    targetRole: ' AI Engineer ',
    currentSkills: [],
    experienceLevel: 'Fresher',
    location: 'India',
    weeksAvailable: 6,
  });
  assert.equal(res.valid, true);
  assert.deepEqual(res.data, {
    targetRole: 'AI Engineer',
    currentSkills: [],
    experienceLevel: 'Fresher',
    location: 'India',
    weeksAvailable: 6,
  });
});

test('validateCareerRequest rejects missing targetRole, non-array skills, or invalid weeksAvailable', () => {
  const bad = [
    null,
    { currentSkills: [], experienceLevel: 'Fresher', location: 'India' },
    { targetRole: '   ', currentSkills: [], experienceLevel: 'Fresher', location: 'India' },
    { targetRole: 'Backend', currentSkills: 'Node.js', experienceLevel: 'Fresher', location: 'India' },
    { targetRole: 'Backend', currentSkills: [123], experienceLevel: 'Fresher', location: 'India' },
    { targetRole: 'Backend', currentSkills: [], experienceLevel: 'Fresher', location: 'India', weeksAvailable: 0 },
  ];
  for (const payload of bad) {
    assert.equal(validateCareerRequest(payload).valid, false);
  }
});

test('careerPrompt includes search grounding rules and student profile data', () => {
  assert.ok(CAREER_AGENT_SYSTEM_PROMPT.includes('Tavily'));
  assert.ok(CAREER_AGENT_SYSTEM_PROMPT.includes('Source URLs'));
  const prompt = buildCareerPrompt({
    targetRole: 'Backend Developer',
    currentSkills: ['JavaScript', 'Node.js'],
    experienceLevel: 'Fresher',
    location: 'India',
    weeksAvailable: 4,
  });
  assert.ok(prompt.includes('Backend Developer'));
  assert.ok(prompt.includes('4 week(s)'));
});

test('createCareerResearchService extracts final AI text only and logs tool calls', async () => {
  const logs = [];
  const mockAgent = {
    async invoke() {
      return {
        messages: [
          { role: 'user', content: 'Analyze' },
          {
            role: 'assistant',
            content: '',
            tool_calls: [{ name: 'tavily_search', args: { query: 'Backend Developer India' } }],
          },
          { role: 'tool', content: '{"results":[{"url":"https://example.com/jobs"}]}' },
          { role: 'assistant', content: '1. Current Market Requirements...\n6. Source URLs: https://example.com/jobs' },
        ],
      };
    },
  };

  const analyze = createCareerResearchService({
    agentOverride: mockAgent,
    logger: { log: (m) => logs.push(m) },
  });
  const reply = await analyze({
    targetRole: 'Backend Developer',
    currentSkills: ['Node.js'],
    experienceLevel: 'Fresher',
    location: 'India',
    weeksAvailable: 4,
  });

  assert.ok(reply.includes('https://example.com/jobs'));
  assert.equal(logs.length, 1);
  assert.ok(logs[0].includes('tavily_search'));
  assert.equal(extractFinalAgentText({ messages: [{ role: 'tool', content: 'raw' }] }), '');
});

test('POST /career/analyze enforces HTTP 400 before model call, HTTP 200 on success, HTTP 502 on failure', async () => {
  let calls = 0;
  const app = createApp({
    async analyzeCareer() {
      calls += 1;
      return '1. Current Market Requirements...';
    },
  });

  const { server, baseUrl } = await startTestServer(app);
  try {
    const htmlRes = await fetch(`${baseUrl}/`);
    assert.equal(htmlRes.status, 200);
    assert.ok((await htmlRes.text()).includes('AI Career Research Assistant'));

    const ok = await fetch(`${baseUrl}/career/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        targetRole: 'Frontend Developer',
        currentSkills: ['React'],
        experienceLevel: 'Fresher',
        location: 'India',
      }),
    });
    assert.equal(ok.status, 200);
    assert.deepEqual(Object.keys(await ok.json()), ['response']);
    assert.equal(calls, 1);

    const bad = await fetch(`${baseUrl}/career/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        currentSkills: ['React'],
        experienceLevel: 'Fresher',
        location: 'India',
      }),
    });
    assert.equal(bad.status, 400);
    assert.equal(calls, 1);
  } finally {
    server.close();
  }

  const failing = await startTestServer(
    createApp({
      async analyzeCareer() {
        throw new Error('Tavily request failed');
      },
    })
  );
  try {
    const res = await fetch(`${failing.baseUrl}/career/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        targetRole: 'Backend Developer',
        currentSkills: ['Node.js'],
        experienceLevel: 'Fresher',
        location: 'India',
      }),
    });
    assert.equal(res.status, 502);
  } finally {
    failing.server.close();
  }
});
