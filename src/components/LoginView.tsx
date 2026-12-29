import { useState, type FormEvent } from 'react';
import { AlertCircle, KeyRound, Loader2 } from 'lucide-react';
import type { StudentCredentials } from '../types/account';
import {
  sanitizeBirthDateInput,
  validateLoginInput,
} from '../utils/validation';

interface LoginViewProps {
  isLoading: boolean;
  serverError: string | null;
  onClearServerError: () => void;
  onSubmit: (credentials: StudentCredentials) => Promise<void>;
}

export function LoginView({
  isLoading,
  serverError,
  onClearServerError,
  onSubmit,
}: LoginViewProps) {
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [errorField, setErrorField] = useState<'name' | 'birthDate' | null>(null);

  const displayedError = localError ?? serverError;

  const handleNameChange = (value: string) => {
    setName(value);
    if (localError) {
      setLocalError(null);
      setErrorField(null);
    }
    if (serverError) {
      onClearServerError();
    }
  };

  const handleBirthDateChange = (rawValue: string) => {
    const sanitized = sanitizeBirthDateInput(rawValue);
    setBirthDate(sanitized);
    if (localError) {
      setLocalError(null);
      setErrorField(null);
    }
    if (serverError) {
      onClearServerError();
    }
  };

  const handleFormSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isLoading) {
      return;
    }

    const validation = validateLoginInput(name, birthDate);
    if (!validation.ok) {
      setLocalError(validation.message);
      setErrorField(validation.field);
      return;
    }

    setLocalError(null);
    setErrorField(null);
    await onSubmit({
      name: validation.name,
      birthDate: validation.birthDate,
    });
  };

  return (
    <section
      aria-labelledby="login-heading"
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-xs sm:p-8"
    >
      <header className="mb-7 space-y-2">
        <div
          className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]"
          aria-hidden="true"
        >
          <KeyRound className="h-5 w-5" />
        </div>
        <h1
          id="login-heading"
          className="text-2xl font-bold tracking-tight text-[var(--text-primary)] [text-wrap:balance]"
        >
          우리 반 디지털 로그인
        </h1>
        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
          이름과 생년월일 6자리를 입력하면 나의 학습 사이트 계정을 확인할 수
          있습니다.
        </p>
      </header>

      <form onSubmit={handleFormSubmit} noValidate className="space-y-5">
        <div className="space-y-1.5">
          <label
            htmlFor="student-name"
            className="block text-sm font-semibold text-[var(--text-primary)]"
          >
            이름
          </label>
          <input
            id="student-name"
            name="name"
            type="text"
            value={name}
            onChange={(e) => handleNameChange(e.target.value)}
            placeholder="이름을 입력해 주세요"
            autoComplete="off"
            disabled={isLoading}
            aria-invalid={errorField === 'name'}
            className={`min-h-[48px] w-full rounded-xl border bg-[var(--surface)] px-4 text-base text-[var(--text-primary)] placeholder:text-[#6b7280] transition-colors disabled:cursor-not-allowed disabled:bg-[var(--surface-subtle)] ${
              errorField === 'name'
                ? 'border-[var(--danger)]'
                : 'border-[var(--border)] hover:border-[#94a3b8] focus:border-[var(--accent)]'
            }`}
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="student-birthdate"
            className="block text-sm font-semibold text-[var(--text-primary)]"
          >
            생년월일 6자리
          </label>
          <input
            id="student-birthdate"
            name="birthDate"
            type="password"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={6}
            value={birthDate}
            onChange={(e) => handleBirthDateChange(e.target.value)}
            placeholder="예: 150923"
            autoComplete="off"
            disabled={isLoading}
            aria-invalid={errorField === 'birthDate'}
            aria-describedby="birthdate-hint"
            className={`font-credential min-h-[48px] w-full rounded-xl border bg-[var(--surface)] px-4 text-base tracking-[0.2em] text-[var(--text-primary)] placeholder:font-sans placeholder:tracking-normal placeholder:text-[#6b7280] transition-colors disabled:cursor-not-allowed disabled:bg-[var(--surface-subtle)] ${
              errorField === 'birthDate'
                ? 'border-[var(--danger)]'
                : 'border-[var(--border)] hover:border-[#94a3b8] focus:border-[var(--accent)]'
            }`}
          />
          <p
            id="birthdate-hint"
            className="text-xs text-[var(--text-secondary)]"
          >
            숫자 6자리만 입력합니다. (예: 2015년 9월 23일생 → 150923)
          </p>
        </div>

        {displayedError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-[var(--danger-border)] bg-[var(--danger-bg)] px-4 py-3 text-sm text-[var(--danger)]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{displayedError}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-base font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-65 whitespace-nowrap"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>조회하는 중...</span>
            </>
          ) : (
            <span>조회하기</span>
          )}
        </button>
      </form>
    </section>
  );
}
