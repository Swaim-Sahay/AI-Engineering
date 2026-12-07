import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { lookupUniversityInformation } from '../src/data/universityData.js';
import { createUniversityInfoTool } from '../src/tools/universityTool.js';
import { validateHelpdeskRequest } from '../src/validators/helpdeskValidator.js';
import { createHelpdeskService, HELPDESK_SYSTEM_PROMPT } from '../src/services/helpdeskService.js';
import { createApp } from '../src/app.js';

function startTestServer(app) {
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, baseUrl: `http://127.0.0.1:${server.address().port}` });
    });
  });
}

test('lookupUniversityInformation handles normalization, aliases, and unknown topics', () => {
  const attendance = lookupUniversityInformation('  ATTENDANCE ');
  assert.equal(attendance.found, true);
  assert.ok(attendance.information.includes('75%'));

  const exams = lookupUniversityInformation('exams');
  assert.equal(exams.found, true);
  assert.ok(exams.information.includes('December 15'));

  const unknown = lookupUniversityInformation('hostel wifi');
  assert.equal(unknown.found, false);
});

test('get_university_information tool validates input with Zod and logs executions', async () => {
  const logs = [];
  const tool = createUniversityInfoTool({ log: (m) => logs.push(m) });

  const foundRaw = await tool.invoke({ topic: 'library' });
  const found = JSON.parse(foundRaw);
  assert.equal(found.found, true);
  assert.ok(found.information.includes('8 AM to 10 PM'));
  assert.equal(logs.length, 1);

  const missingRaw = await tool.invoke({ topic: 'hostel wifi' });
  assert.equal(JSON.parse(missingRaw).found, false);

  await assert.rejects(() => tool.invoke({ topic: 123 }));
});

test('HELPDESK_SYSTEM_PROMPT does not hardcode policy answers so tool lookup is required', () => {
  assert.equal(HELPDESK_SYSTEM_PROMPT.includes('December 15'), false);
  assert.equal(HELPDESK_SYSTEM_PROMPT.includes('75%'), false);
  assert.ok(HELPDESK_SYSTEM_PROMPT.includes('get_university_information'));
});

test('POST /helpdesk/chat validates prompt before agent call and handles 200/400/502', async () => {
  assert.equal(validateHelpdeskRequest({ prompt: '   ' }).valid, false);
  assert.equal(validateHelpdeskRequest({ prompt: 42 }).valid, false);

  let calls = 0;
  const app = createApp({
    async answerHelpdeskPrompt() {
      calls += 1;
      return 'The library is open from 8 AM to 10 PM.';
    },
  });

  const { server, baseUrl } = await startTestServer(app);
  try {
    const htmlRes = await fetch(`${baseUrl}/`);
    assert.equal(htmlRes.status, 200);
    assert.ok((await htmlRes.text()).includes('AI University Helpdesk Agent'));

    const ok = await fetch(`${baseUrl}/helpdesk/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: 'Can I enter the library at 9 PM?' }),
    });
    assert.equal(ok.status, 200);
    assert.deepEqual(Object.keys(await ok.json()), ['response']);
    assert.equal(calls, 1);

    const bad = await fetch(`${baseUrl}/helpdesk/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: '' }),
    });
    assert.equal(bad.status, 400);
    assert.equal(calls, 1);
  } finally {
    server.close();
  }

  const failingService = createHelpdeskService({
    agentOverride: {
      async invoke() {
        return { messages: [] };
      },
    },
  });
  const failing = await startTestServer(createApp({ answerHelpdeskPrompt: failingService }));
  try {
    const res = await fetch(`${failing.baseUrl}/helpdesk/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: 'When are fees due?' }),
    });
    assert.equal(res.status, 502);
  } finally {
    failing.server.close();
  }
});
