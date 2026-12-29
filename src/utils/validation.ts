import type { NewAccountInput } from '../types/account';

export interface LoginValidationError {
  ok: false;
  field: 'name' | 'birthDate';
  message: string;
}

export interface LoginValidationSuccess {
  ok: true;
  name: string;
  birthDate: string;
}

export type LoginValidationResult = LoginValidationSuccess | LoginValidationError;

export interface NewAccountFieldErrors {
  siteName?: string;
  loginId?: string;
  password?: string;
  url?: string;
}

export interface NewAccountValidationError {
  ok: false;
  errors: NewAccountFieldErrors;
  summary: string;
}

export interface NewAccountValidationSuccess {
  ok: true;
  value: NewAccountInput;
}

export type NewAccountValidationResult =
  | NewAccountValidationSuccess
  | NewAccountValidationError;

const SIX_DIGIT_REGEX = /^\d{6}$/;

/**
 * Removes leading and trailing whitespace from a student's name.
 */
export function normalizeName(raw: string): string {
  return raw.trim();
}

/**
 * Keeps only ASCII digits (0-9) and caps length at 6 while preserving leading zeros.
 */
export function sanitizeBirthDateInput(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 6);
}

/**
 * Checks whether the string is strictly 6 numeric digits (e.g. "090412", "150923").
 */
export function isValidBirthDate(value: string): boolean {
  return SIX_DIGIT_REGEX.test(value);
}

/**
 * Validates student login fields before requesting account lookup.
 */
export function validateLoginInput(
  rawName: string,
  rawBirthDate: string
): LoginValidationResult {
  const name = normalizeName(rawName);
  if (!name) {
    return {
      ok: false,
      field: 'name',
      message: '이름을 입력해 주세요.',
    };
  }

  const birthDate = rawBirthDate.trim();
  if (!birthDate) {
    return {
      ok: false,
      field: 'birthDate',
      message: '생년월일 6자리를 입력해 주세요. (예: 150923)',
    };
  }

  if (!isValidBirthDate(birthDate)) {
    return {
      ok: false,
      field: 'birthDate',
      message: '생년월일은 숫자 6자리로 정확히 입력해 주세요. (예: 150923)',
    };
  }

  return {
    ok: true,
    name,
    birthDate,
  };
}

/**
 * Strictly validates that a URL uses http:// or https:// with a valid hostname.
 * Blocks javascript:, data:, vbscript:, file:, ftp:, and schemeless strings.
 */
export function isSafeHttpUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) {
    return false;
  }
  if (/\s/.test(trimmed)) {
    return false;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false;
    }
    const hostname = parsed.hostname;
    if (!hostname || !hostname.includes('.') || hostname.startsWith('.') || hostname.endsWith('.')) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Returns a specific guidance message if the URL is invalid, or null when valid.
 */
export function getUrlValidationError(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return '바로가기 URL을 입력해 주세요. (예: https://www.canva.com)';
  }

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:')
  ) {
    return '안전하지 않은 주소 형식입니다. http:// 또는 https://로 시작하는 웹 주소를 입력해 주세요.';
  }

  if (!lower.startsWith('http://') && !lower.startsWith('https://')) {
    return 'URL은 http:// 또는 https://로 시작해야 합니다. (예: https://www.canva.com)';
  }

  if (!isSafeHttpUrl(trimmed)) {
    return '올바른 웹 주소 형식이 아닙니다. 도메인 주소를 다시 확인해 주세요. (예: https://www.canva.com)';
  }

  return null;
}

/**
 * Validates all 4 required fields on the Add Account screen.
 */
export function validateNewAccountInput(
  input: NewAccountInput
): NewAccountValidationResult {
  const siteName = input.siteName.trim();
  const loginId = input.loginId.trim();
  const password = input.password.trim();
  const url = input.url.trim();

  const errors: NewAccountFieldErrors = {};

  if (!siteName) {
    errors.siteName = '플랫폼 이름을 입력해 주세요. (예: 캔바, 패들렛)';
  }
  if (!loginId) {
    errors.loginId = '아이디를 입력해 주세요.';
  }
  if (!password) {
    errors.password = '비밀번호를 입력해 주세요.';
  }

  const urlError = getUrlValidationError(url);
  if (urlError) {
    errors.url = urlError;
  }

  const errorMessages = Object.values(errors).filter(Boolean) as string[];
  if (errorMessages.length > 0) {
    return {
      ok: false,
      errors,
      summary:
        errorMessages.length === 1
          ? errorMessages[0]
          : '입력하지 않았거나 형식이 올바르지 않은 항목이 있습니다. 아래 안내를 확인해 주세요.',
    };
  }

  return {
    ok: true,
    value: {
      siteName,
      loginId,
      password,
      url,
    },
  };
}
