import { useState, type FormEvent } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import type { NewAccountInput } from '../types/account';
import {
  validateNewAccountInput,
  type NewAccountFieldErrors,
} from '../utils/validation';

interface AddAccountViewProps {
  studentName: string;
  isSubmitting: boolean;
  serverError: string | null;
  onClearServerError: () => void;
  onSubmit: (input: NewAccountInput) => Promise<void>;
  onCancel: () => void;
}

export function AddAccountView({
  studentName,
  isSubmitting,
  serverError,
  onClearServerError,
  onSubmit,
  onCancel,
}: AddAccountViewProps) {
  const [siteName, setSiteName] = useState('');
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [url, setUrl] = useState('');
  const [fieldErrors, setFieldErrors] = useState<NewAccountFieldErrors>({});
  const [summaryError, setSummaryError] = useState<string | null>(null);

  const clearFieldError = (field: keyof NewAccountFieldErrors) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (summaryError) {
      setSummaryError(null);
    }
    if (serverError) {
      onClearServerError();
    }
  };

  const handleFormSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    const validation = validateNewAccountInput({
      siteName,
      loginId,
      password,
      url,
    });

    if (!validation.ok) {
      setFieldErrors(validation.errors);
      setSummaryError(validation.summary);
      return;
    }

    setFieldErrors({});
    setSummaryError(null);
    await onSubmit(validation.value);
  };

  const activeFieldErrorCount = Object.values(fieldErrors).filter(Boolean).length;
  const bannerError =
    serverError ?? (activeFieldErrorCount > 1 ? summaryError : null);

  return (
    <section
      aria-labelledby="add-account-heading"
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-xs sm:p-7"
    >
      <header className="mb-6 space-y-1.5">
        <h1
          id="add-account-heading"
          className="text-xl font-bold tracking-tight text-[var(--text-primary)]"
        >
          새로운 계정 정보 입력
        </h1>
        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
          {studentName} 학생의 학습 사이트 계정을 등록합니다. 아래 4개 항목을
          모두 입력해 주세요.
        </p>
      </header>

      <form onSubmit={handleFormSubmit} noValidate className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="account-site-name"
            className="block text-sm font-semibold text-[var(--text-primary)]"
          >
            플랫폼 이름 <span className="text-[var(--danger)]">*</span>
          </label>
          <input
            id="account-site-name"
            name="siteName"
            type="text"
            value={siteName}
            onChange={(e) => {
              setSiteName(e.target.value);
              clearFieldError('siteName');
            }}
            placeholder="예: 캔바, 패들렛"
            autoComplete="off"
            disabled={isSubmitting}
            aria-invalid={Boolean(fieldErrors.siteName)}
            aria-describedby={
              fieldErrors.siteName ? 'site-name-error' : undefined
            }
            className={`min-h-[48px] w-full rounded-xl border bg-[var(--surface)] px-4 text-base text-[var(--text-primary)] placeholder:text-[#6b7280] transition-colors disabled:cursor-not-allowed disabled:bg-[var(--surface-subtle)] ${
              fieldErrors.siteName
                ? 'border-[var(--danger)]'
                : 'border-[var(--border)] hover:border-[#94a3b8] focus:border-[var(--accent)]'
            }`}
          />
          {fieldErrors.siteName && (
            <p
              id="site-name-error"
              className="text-xs font-medium text-[var(--danger)]"
            >
              {fieldErrors.siteName}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="account-login-id"
            className="block text-sm font-semibold text-[var(--text-primary)]"
          >
            아이디 <span className="text-[var(--danger)]">*</span>
          </label>
          <input
            id="account-login-id"
            name="loginId"
            type="text"
            value={loginId}
            onChange={(e) => {
              setLoginId(e.target.value);
              clearFieldError('loginId');
            }}
            placeholder="로그인에 사용하는 아이디 입력"
            autoComplete="off"
            disabled={isSubmitting}
            aria-invalid={Boolean(fieldErrors.loginId)}
            aria-describedby={fieldErrors.loginId ? 'login-id-error' : undefined}
            className={`font-credential min-h-[48px] w-full rounded-xl border bg-[var(--surface)] px-4 text-base text-[var(--text-primary)] placeholder:font-sans placeholder:text-[#6b7280] transition-colors disabled:cursor-not-allowed disabled:bg-[var(--surface-subtle)] ${
              fieldErrors.loginId
                ? 'border-[var(--danger)]'
                : 'border-[var(--border)] hover:border-[#94a3b8] focus:border-[var(--accent)]'
            }`}
          />
          {fieldErrors.loginId && (
            <p
              id="login-id-error"
              className="text-xs font-medium text-[var(--danger)]"
            >
              {fieldErrors.loginId}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="account-password"
            className="block text-sm font-semibold text-[var(--text-primary)]"
          >
            비밀번호 <span className="text-[var(--danger)]">*</span>
          </label>
          <input
            id="account-password"
            name="password"
            type="text"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              clearFieldError('password');
            }}
            placeholder="로그인에 사용하는 비밀번호 입력"
            autoComplete="off"
            disabled={isSubmitting}
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={fieldErrors.password ? 'password-error' : undefined}
            className={`font-credential min-h-[48px] w-full rounded-xl border bg-[var(--surface)] px-4 text-base text-[var(--text-primary)] placeholder:font-sans placeholder:text-[#6b7280] transition-colors disabled:cursor-not-allowed disabled:bg-[var(--surface-subtle)] ${
              fieldErrors.password
                ? 'border-[var(--danger)]'
                : 'border-[var(--border)] hover:border-[#94a3b8] focus:border-[var(--accent)]'
            }`}
          />
          {fieldErrors.password && (
            <p
              id="password-error"
              className="text-xs font-medium text-[var(--danger)]"
            >
              {fieldErrors.password}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="account-url"
            className="block text-sm font-semibold text-[var(--text-primary)]"
          >
            URL <span className="text-[var(--danger)]">*</span>
          </label>
          <input
            id="account-url"
            name="url"
            type="url"
            inputMode="url"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              clearFieldError('url');
            }}
            placeholder="예: https://www.canva.com"
            autoComplete="off"
            disabled={isSubmitting}
            aria-invalid={Boolean(fieldErrors.url)}
            aria-describedby={
              fieldErrors.url ? 'url-error url-hint' : 'url-hint'
            }
            className={`font-credential min-h-[48px] w-full rounded-xl border bg-[var(--surface)] px-4 text-sm text-[var(--text-primary)] placeholder:font-sans placeholder:text-base placeholder:text-[#6b7280] transition-colors disabled:cursor-not-allowed disabled:bg-[var(--surface-subtle)] ${
              fieldErrors.url
                ? 'border-[var(--danger)]'
                : 'border-[var(--border)] hover:border-[#94a3b8] focus:border-[var(--accent)]'
            }`}
          />
          {fieldErrors.url ? (
            <p
              id="url-error"
              className="text-xs font-medium text-[var(--danger)]"
            >
              {fieldErrors.url}
            </p>
          ) : null}
          <p id="url-hint" className="text-xs text-[var(--text-secondary)]">
            http:// 또는 https://로 시작하는 전체 주소를 입력해 주세요. (예:
            https://padlet.com)
          </p>
        </div>

        {bannerError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-[var(--danger-border)] bg-[var(--danger-bg)] px-4 py-3 text-sm text-[var(--danger)]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{bannerError}</span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="flex min-h-[48px] items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm font-semibold text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap"
          >
            취소
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-65 whitespace-nowrap"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>저장하는 중...</span>
              </>
            ) : (
              <span>저장하기</span>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
