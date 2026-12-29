import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {
  getUrlValidationError,
  isSafeHttpUrl,
  isValidBirthDate,
  normalizeName,
  sanitizeBirthDateInput,
  validateLoginInput,
  validateNewAccountInput,
} from './validation';

function loadCodeGsContext(): {
  isSafeHttpUrl_: (url: string) => boolean;
  escapeFormulaInjection_: (value: string) => string;
  normalizeBirthDateCell_: (raw: string) => string;
} {
  const codeGsPath = path.resolve(import.meta.dirname, '../../Code.gs');
  const source = fs.readFileSync(codeGsPath, 'utf8');
  const context = vm.createContext({});
  vm.runInContext(source, context, { filename: 'Code.gs' });
  return context as {
    isSafeHttpUrl_: (url: string) => boolean;
    escapeFormulaInjection_: (value: string) => string;
    normalizeBirthDateCell_: (raw: string) => string;
  };
}

test('normalizeName trims leading and trailing spaces', () => {
  assert.equal(normalizeName('  김민준  '), '김민준');
  assert.equal(normalizeName('   '), '');
});

test('sanitizeBirthDateInput strips non-digits, caps at 6 digits, and preserves leading zeros', () => {
  assert.equal(sanitizeBirthDateInput('090412'), '090412');
  assert.equal(sanitizeBirthDateInput('09-04-12'), '090412');
  assert.equal(sanitizeBirthDateInput('090412999'), '090412');
  assert.equal(sanitizeBirthDateInput('15a09b23'), '150923');
});

test('isValidBirthDate accepts exactly 6 numeric digits including leading zero', () => {
  assert.equal(isValidBirthDate('090412'), true);
  assert.equal(isValidBirthDate('150923'), true);
  assert.equal(isValidBirthDate('90412'), false);
  assert.equal(isValidBirthDate('1509234'), false);
  assert.equal(isValidBirthDate('15092a'), false);
});

test('validateLoginInput rejects empty name and malformed birthdate with distinct messages', () => {
  const emptyName = validateLoginInput('   ', '150923');
  assert.equal(emptyName.ok, false);
  if (!emptyName.ok) {
    assert.equal(emptyName.field, 'name');
  }

  const shortBirth = validateLoginInput('김민준', '1509');
  assert.equal(shortBirth.ok, false);
  if (!shortBirth.ok) {
    assert.equal(shortBirth.field, 'birthDate');
  }

  const valid = validateLoginInput('  이서연 ', '090412');
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.name, '이서연');
    assert.equal(valid.birthDate, '090412');
  }
});

test('isSafeHttpUrl and Code.gs isSafeHttpUrl_ stay in strict parity across edge cases', () => {
  const { isSafeHttpUrl_ } = loadCodeGsContext();

  const urlCases: Array<[string, boolean]> = [
    ['https://www.canva.com', true],
    ['http://padlet.com/class', true],
    ['https://www.canva.com?join=123', true],
    ['https://padlet.com#board', true],
    ['HTTPS://www.canva.com', true],
    ['https://학교.한국', true],
    ['http://192.168.0.10:8080/login', true],
    ['https://sub_domain.example.com/path', true],
    ['https://example.com:65535', true],
    ['javascript:alert(1)', false],
    ['JAVASCRIPT:alert(1)', false],
    ['data:text/html,<script>alert(1)</script>', false],
    ['ftp://example.com', false],
    ['www.canva.com', false],
    ['https://localhost', false],
    ['https://canva.com@evil.com/login', false],
    ['https://a..b.com', false],
    ['https://....com', false],
    ['https://-.com', false],
    ['http://999.999.999.999/login', false],
    ['https://example.com:0', false],
    ['https://example.com:65536', false],
    ['https://example.com:99999/path', false],
  ];

  for (const [url, expected] of urlCases) {
    assert.equal(isSafeHttpUrl(url), expected, `frontend isSafeHttpUrl(${url})`);
    assert.equal(isSafeHttpUrl_(url), expected, `Code.gs isSafeHttpUrl_(${url})`);
  }
});

test('Code.gs escapeFormulaInjection_ escapes formula prefixes and leading single quotes', () => {
  const { escapeFormulaInjection_, normalizeBirthDateCell_ } = loadCodeGsContext();

  assert.equal(escapeFormulaInjection_('=SUM(A1:A2)'), "'=SUM(A1:A2)");
  assert.equal(escapeFormulaInjection_('+1234'), "'+1234");
  assert.equal(escapeFormulaInjection_('-secret'), "'-secret");
  assert.equal(escapeFormulaInjection_('@canva123!'), "'@canva123!");
  assert.equal(escapeFormulaInjection_("'pass123"), "''pass123");
  assert.equal(escapeFormulaInjection_('canva1509!'), 'canva1509!');

  assert.equal(normalizeBirthDateCell_('90412'), '090412');
  assert.equal(normalizeBirthDateCell_('090412'), '090412');
});

test('validateNewAccountInput enforces all 4 required fields and normalizes URL scheme', () => {
  const missingUrl = validateNewAccountInput({
    siteName: '캔바',
    loginId: 'student1',
    password: 'pw',
    url: '',
  });
  assert.equal(missingUrl.ok, false);
  if (!missingUrl.ok) {
    assert.ok(missingUrl.errors.url);
  }

  const xssUrl = validateNewAccountInput({
    siteName: '캔바',
    loginId: 'student1',
    password: 'pw',
    url: 'javascript:alert(1)',
  });
  assert.equal(xssUrl.ok, false);
  if (!xssUrl.ok) {
    assert.match(xssUrl.errors.url ?? '', /안전하지 않은/);
  }

  assert.match(getUrlValidationError('canva.com') ?? '', /http:\/\/ 또는 https:\/\//);

  const valid = validateNewAccountInput({
    siteName: '  패들렛 ',
    loginId: '  student1 ',
    password: ' pw123 ',
    url: ' HTTPS://padlet.com?board=1 ',
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.deepEqual(valid.value, {
      siteName: '패들렛',
      loginId: 'student1',
      password: 'pw123',
      url: 'https://padlet.com?board=1',
    });
  }
});
