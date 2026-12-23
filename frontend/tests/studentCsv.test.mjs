import assert from 'node:assert/strict';
import test from 'node:test';
import { studentCsv, downloadStudentCsv } from '../src/utils/studentCsv.ts';

const student = {
  documentId: 'internal-id',
  name: 'García, "Alex"',
  age: 20,
  birthday: '2006-01-02T00:00:00Z',
  email: 'alex@example.org',
};

test('exports only the four directory columns in selection order', () => {
  assert.equal(studentCsv([student, { ...student, name: 'Sam' }]),
    'Name,Age,Birthday,Email\r\n' +
    '"García, ""Alex""","20","2006-01-02","alex@example.org"\r\n' +
    '"Sam","20","2006-01-02","alex@example.org"\r\n');
});

test('escapes formula prefixes even after whitespace', () => {
  for (const name of ['=1+1', '  +1', '-1', '\t@value', '\n=1']) {
    assert.ok(studentCsv([{ ...student, name }]).includes(`"'${name}"`));
  }
});

test('an empty selection does not start a download', () => {
  downloadStudentCsv([]);
});
