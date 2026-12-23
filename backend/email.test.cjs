const { test } = require('node:test');
const assert = require('node:assert/strict');
const controller = require('./dist/src/api/email/controllers/email.js').default;

async function deliver(t, { role = 'Editor', body = {}, files = [] } = {}) {
  const sent = [];
  global.strapi = {
    db: { query: () => ({ findOne: async () => ({ role: { name: role } }) }) },
    plugin: () => ({ service: () => ({ send: async message => sent.push(message) }) }),
  };
  t.after(() => { delete global.strapi; });
  const status = await controller.send({
    state: { user: { id: 1 } },
    request: {
      body: { to: 'student@example.org', subject: 'Update', body: 'Hello <class>', ...body },
      files: { files },
    },
    forbidden: () => 403,
    badRequest: () => 400,
    send: () => 200,
  });
  return { status, sent };
}

test('email includes only composed text and escapes HTML', async t => {
  const { status, sent } = await deliver(t);
  assert.equal(status, 200);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].text, 'Hello <class>');
  assert.match(sent[0].html, /Hello &lt;class&gt;/);
});

for (const [name, options, status] of [
  ['viewer', { role: 'Viewer' }, 403],
  ['multiple recipients', { body: { to: 'one@example.org,two@example.org' } }, 400],
  ['multiline subject', { body: { subject: 'Hi\nMore' } }, 400],
  ['too many attachments', { files: Array(6).fill({ filepath: 'unused' }) }, 400],
]) {
  test('rejects ' + name, async t => {
    assert.deepEqual(await deliver(t, options), { status, sent: [] });
  });
}
