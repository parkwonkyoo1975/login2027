import test from 'node:test';
import assert from 'node:assert/strict';
import { addStudentAccount, loginStudent, resetDemoStore } from './accountApi';

test('demo login matches student name and leading-zero birthdate accurately', async () => {
  resetDemoStore();

  const res1 = await loginStudent(
    { name: ' 김민준 ', birthDate: '150923' },
    { endpointUrl: '', simulateLatencyMs: 0 }
  );
  assert.equal(res1.ok, true);
  if (res1.ok) {
    assert.equal(res1.studentName, '김민준');
    assert.equal(res1.accounts.length, 2);
    assert.equal(res1.accounts[0].siteName, '캔바');
    assert.equal(res1.accounts[1].siteName, '패들렛');
  }

  const resLeadingZero = await loginStudent(
    { name: '이서연', birthDate: '090412' },
    { endpointUrl: '', simulateLatencyMs: 0 }
  );
  assert.equal(resLeadingZero.ok, true);
  if (resLeadingZero.ok) {
    assert.equal(resLeadingZero.studentName, '이서연');
    assert.equal(resLeadingZero.accounts.length, 1);
  }

  const resMismatch = await loginStudent(
    { name: '이서연', birthDate: '904120' },
    { endpointUrl: '', simulateLatencyMs: 0 }
  );
  assert.equal(resMismatch.ok, false);
});

test('demo addStudentAccount validates URL and appends account to student list', async () => {
  resetDemoStore();

  const badUrl = await addStudentAccount(
    { name: '박지호', birthDate: '140305' },
    {
      siteName: '캔바',
      loginId: 'jiho14',
      password: 'secret',
      url: 'javascript:alert(1)',
    },
    { endpointUrl: '', simulateLatencyMs: 0 }
  );
  assert.equal(badUrl.ok, false);

  const added = await addStudentAccount(
    { name: '박지호', birthDate: '140305' },
    {
      siteName: '패들렛',
      loginId: 'jiho_padlet',
      password: 'pw1403!',
      url: 'https://padlet.com',
    },
    { endpointUrl: '', simulateLatencyMs: 0 }
  );
  assert.equal(added.ok, true);
  if (added.ok) {
    assert.equal(added.accounts.length, 1);
    assert.equal(added.accounts[0].siteName, '패들렛');
    assert.equal(added.accounts[0].url, 'https://padlet.com');
  }
});

test('Apps Script POST uses text/plain;charset=utf-8 header and handles response', async () => {
  let capturedUrl = '';
  let capturedInit: RequestInit | undefined;

  const mockFetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    capturedUrl = String(input);
    capturedInit = init;
    return new Response(
      JSON.stringify({
        ok: true,
        studentName: '김민준',
        accounts: [
          {
            siteName: '캔바',
            loginId: 'minjun',
            password: 'pw',
            url: 'https://www.canva.com',
          },
          {
            siteName: '위험링크',
            loginId: 'x',
            password: 'y',
            url: 'javascript:alert(1)',
          },
        ],
      }),
      { status: 200 }
    );
  }) as typeof fetch;

  const res = await loginStudent(
    { name: '김민준', birthDate: '150923' },
    {
      endpointUrl: 'https://script.google.com/macros/s/demo-id/exec',
      fetchImpl: mockFetch,
    }
  );

  assert.equal(capturedUrl, 'https://script.google.com/macros/s/demo-id/exec');
  assert.equal(capturedInit?.method, 'POST');
  assert.deepEqual(capturedInit?.headers, {
    'Content-Type': 'text/plain;charset=utf-8',
  });
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.accounts[0].url, 'https://www.canva.com');
    // Dangerous scheme from sheet is stripped safely.
    assert.equal(res.accounts[1].url, '');
  }
});
