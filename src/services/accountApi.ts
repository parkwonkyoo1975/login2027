import { APPS_SCRIPT_URL, isDemoMode } from '../config';
import { DEMO_STUDENTS_SEED } from '../data/demoData';
import type {
  AccountItem,
  AddAccountResponse,
  LoginResponse,
  NewAccountInput,
  StudentCredentials,
} from '../types/account';
import {
  isSafeHttpUrl,
  isValidBirthDate,
  normalizeName,
  validateNewAccountInput,
} from '../utils/validation';

interface RawAccountPayload {
  siteName?: unknown;
  loginId?: unknown;
  password?: unknown;
  url?: unknown;
}

interface AppsScriptResponsePayload {
  ok?: unknown;
  error?: unknown;
  studentName?: unknown;
  accounts?: unknown;
}

interface DemoStudentStoreEntry {
  name: string;
  birthDate: string;
  accounts: AccountItem[];
}

function createInitialDemoStore(): DemoStudentStoreEntry[] {
  return DEMO_STUDENTS_SEED.map((student, studentIdx) => ({
    name: student.name,
    birthDate: student.birthDate,
    accounts: student.accounts.map((acc, accIdx) => ({
      ...acc,
      id: `demo-${studentIdx}-${accIdx}`,
    })),
  }));
}

let inMemoryDemoStore: DemoStudentStoreEntry[] = createInitialDemoStore();
let demoAccountCounter = 100;

/**
 * Resets in-memory demo accounts to initial seed state (primarily for unit testing).
 */
export function resetDemoStore(): void {
  inMemoryDemoStore = createInitialDemoStore();
  demoAccountCounter = 100;
}

function sanitizeAccounts(rawList: unknown): AccountItem[] {
  if (!Array.isArray(rawList)) {
    return [];
  }

  return rawList.reduce<AccountItem[]>((acc, item, index) => {
    if (!item || typeof item !== 'object') {
      return acc;
    }
    const raw = item as RawAccountPayload;
    const siteName = typeof raw.siteName === 'string' ? raw.siteName.trim() : '';
    const loginId = typeof raw.loginId === 'string' ? raw.loginId.trim() : '';
    const password = typeof raw.password === 'string' ? raw.password.trim() : '';
    const url = typeof raw.url === 'string' ? raw.url.trim() : '';

    if (!siteName) {
      return acc;
    }

    acc.push({
      id: `acc-${index}-${siteName}`,
      siteName,
      loginId,
      password,
      url: isSafeHttpUrl(url) ? url : '',
    });
    return acc;
  }, []);
}

async function postToAppsScript(
  endpointUrl: string,
  payload: Record<string, string>,
  fetchImpl: typeof fetch = fetch
): Promise<AppsScriptResponsePayload> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new Error('OFFLINE');
  }

  const response = await fetchImpl(endpointUrl, {
    method: 'POST',
    // text/plain avoids CORS preflight (OPTIONS) when calling Google Apps Script from GitHub Pages.
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  const rawText = await response.text();
  try {
    return JSON.parse(rawText) as AppsScriptResponsePayload;
  } catch {
    throw new Error('INVALID_JSON');
  }
}

function mapNetworkError(error: unknown): string {
  if (error instanceof Error) {
    if (error.message === 'OFFLINE') {
      return '인터넷에 연결되어 있지 않습니다. 네트워크 연결을 확인한 뒤 다시 시도해 주세요.';
    }
    if (error.message === 'INVALID_JSON') {
      return '서버 응답을 읽는 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.';
    }
  }
  return '서버와 통신하지 못했습니다. 인터넷 상태를 확인하거나 잠시 후 다시 시도해 주세요.';
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export interface ApiOptions {
  endpointUrl?: string;
  fetchImpl?: typeof fetch;
  simulateLatencyMs?: number;
}

export async function loginStudent(
  credentials: StudentCredentials,
  options: ApiOptions = {}
): Promise<LoginResponse> {
  const name = normalizeName(credentials.name);
  const birthDate = credentials.birthDate.trim();

  if (!name || !isValidBirthDate(birthDate)) {
    return {
      ok: false,
      error: '이름과 생년월일 6자리를 정확히 입력해 주세요.',
    };
  }

  const endpointUrl = options.endpointUrl ?? APPS_SCRIPT_URL;

  if (isDemoMode(endpointUrl)) {
    const delay = options.simulateLatencyMs ?? 180;
    if (delay > 0) {
      await wait(delay);
    }

    const matched = inMemoryDemoStore.find(
      (student) => student.name === name && student.birthDate === birthDate
    );

    if (!matched) {
      return {
        ok: false,
        error:
          '입력한 이름과 생년월일이 일치하는 학생 정보를 찾지 못했습니다. 다시 확인해 주세요.',
      };
    }

    return {
      ok: true,
      studentName: matched.name,
      accounts: matched.accounts.map((item) => ({ ...item })),
    };
  }

  try {
    const data = await postToAppsScript(
      endpointUrl,
      {
        action: 'login',
        name,
        birthDate,
      },
      options.fetchImpl
    );

    if (data.ok !== true) {
      return {
        ok: false,
        error:
          typeof data.error === 'string' && data.error.trim()
            ? data.error.trim()
            : '입력한 이름과 생년월일이 일치하는 학생 정보를 찾지 못했습니다.',
      };
    }

    return {
      ok: true,
      studentName:
        typeof data.studentName === 'string' && data.studentName.trim()
          ? data.studentName.trim()
          : name,
      accounts: sanitizeAccounts(data.accounts),
    };
  } catch (error) {
    return {
      ok: false,
      error: mapNetworkError(error),
    };
  }
}

export async function addStudentAccount(
  credentials: StudentCredentials,
  input: NewAccountInput,
  options: ApiOptions = {}
): Promise<AddAccountResponse> {
  const name = normalizeName(credentials.name);
  const birthDate = credentials.birthDate.trim();

  if (!name || !isValidBirthDate(birthDate)) {
    return {
      ok: false,
      error: '학생 로그인 정보가 유효하지 않습니다. 다시 로그인해 주세요.',
    };
  }

  const validation = validateNewAccountInput(input);
  if (!validation.ok) {
    return {
      ok: false,
      error: validation.summary,
    };
  }

  const endpointUrl = options.endpointUrl ?? APPS_SCRIPT_URL;

  if (isDemoMode(endpointUrl)) {
    const delay = options.simulateLatencyMs ?? 180;
    if (delay > 0) {
      await wait(delay);
    }

    const matched = inMemoryDemoStore.find(
      (student) => student.name === name && student.birthDate === birthDate
    );

    if (!matched) {
      return {
        ok: false,
        error: '학생 인증에 실패했습니다. 다시 로그인한 뒤 시도해 주세요.',
      };
    }

    demoAccountCounter += 1;
    matched.accounts.push({
      id: `demo-added-${demoAccountCounter}`,
      siteName: validation.value.siteName,
      loginId: validation.value.loginId,
      password: validation.value.password,
      url: validation.value.url,
    });

    return {
      ok: true,
      accounts: matched.accounts.map((item) => ({ ...item })),
    };
  }

  try {
    const data = await postToAppsScript(
      endpointUrl,
      {
        action: 'addAccount',
        name,
        birthDate,
        siteName: validation.value.siteName,
        loginId: validation.value.loginId,
        password: validation.value.password,
        url: validation.value.url,
      },
      options.fetchImpl
    );

    if (data.ok !== true) {
      return {
        ok: false,
        error:
          typeof data.error === 'string' && data.error.trim()
            ? data.error.trim()
            : '계정 저장에 실패했습니다. 잠시 후 다시 시도해 주세요.',
      };
    }

    return {
      ok: true,
      accounts: sanitizeAccounts(data.accounts),
    };
  } catch (error) {
    return {
      ok: false,
      error: mapNetworkError(error),
    };
  }
}
