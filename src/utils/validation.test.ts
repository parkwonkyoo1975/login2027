import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getUrlValidationError,
  isSafeHttpUrl,
  isValidBirthDate,
  normalizeName,
  sanitizeBirthDateInput,
  validateLoginInput,
  validateNewAccountInput,
} from './validation';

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

test('isSafeHttpUrl allows http/https and blocks dangerous or schemeless URLs', () => {
  assert.equal(isSafeHttpUrl('https://www.canva.com'), true);
  assert.equal(isSafeHttpUrl('http://padlet.com/class'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('JAVASCRIPT:alert(1)'), false);
  assert.equal(isSafeHttpUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeHttpUrl('ftp://example.com'), false);
  assert.equal(isSafeHttpUrl('www.canva.com'), false);
  assert.equal(isSafeHttpUrl('https://localhost'), false);
});

test('validateNewAccountInput enforces all 4 required fields and URL scheme rules', () => {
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
    url: ' https://padlet.com ',
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.deepEqual(valid.value, {
      siteName: '패들렛',
      loginId: 'student1',
      password: 'pw123',
      url: 'https://padlet.com',
    });
  }
});
