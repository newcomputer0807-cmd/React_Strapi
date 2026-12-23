const { test } = require('node:test');
const assert = require('node:assert/strict');
const first = { documentId: 'first', phoneNumber: '+12025550121' };
const second = { documentId: 'second', phoneNumber: '+12025550122' };

async function submit(t, { role = 'Editor', recipients = [first], message = 'Hello' } = {}) {
  const calls = [];
  const mockClient = () => ({
    messages: {
      async create({ to, body }) {
        calls.push({ to, body });
        if (to === second.phoneNumber) throw new Error('Provider error');
        return { status: 'queued' };
      },
    },
  });
  const provider = require.resolve('twilio');
  const path = require.resolve('./dist/src/api/sms/controllers/sms.js');
  const original = process.env;
  process.env = { ...original, TWILIO_ACCOUNT_SID: 'mock', TWILIO_AUTH_TOKEN: 'mock', TWILIO_PHONE_NUMBER: '+12025550120' };
  require.cache[provider] = { loaded: true, exports: mockClient };
  global.strapi = {
    db: { query: () => ({ findOne: async () => ({ role: { name: role } }) }) },
    documents: () => ({ findMany: async () => [first, second, { ...first, documentId: 'third' }]
      .filter(row => recipients.some(r => r.documentId === row.documentId)) }),
    log: { warn() {} },
  };
  t.after(() => {
    delete global.strapi;
    delete require.cache[path];
    delete require.cache[provider];
    process.env = original;
  });
  const result = await require(path).default.send({
    state: { user: { id: 1 } },
    request: { body: { recipients, message } },
    badRequest: () => 400,
    forbidden: () => 403,
    send: data => data,
  });
  return { result, calls };
}

test('sends once per number and reports partial acceptance', async t => {
  const { result, calls } = await submit(t, {
    recipients: [first, second, { ...first, documentId: 'third' }],
  });
  assert.deepEqual(result, { accepted: 1, unconfirmed: 1 });
  assert.deepEqual(calls, [first, second].map(s => ({ to: s.phoneNumber, body: 'Hello' })));
});

for (const [name, options, result] of [
  ['viewer', { role: 'Viewer' }, 403],
  ['changed number', { recipients: [first, { ...second, phoneNumber: first.phoneNumber }] }, 400],
  ['missing phone', { recipients: [{ documentId: 'first' }] }, 400],
  ['empty text', { message: '  ' }, 400],
  ['oversized batch', { recipients: Array(21).fill(first) }, 400],
]) {
  test('rejects ' + name + ' before submission', async t => {
    assert.deepEqual(await submit(t, options), { result, calls: [] });
  });
}
