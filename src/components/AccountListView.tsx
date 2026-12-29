import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FolderOpen,
  LogOut,
  Plus,
} from 'lucide-react';
import type { AccountItem } from '../types/account';
import { AccountCard } from './AccountCard';

interface AccountListViewProps {
  studentName: string;
  accounts: AccountItem[];
  statusMessage: string | null;
  onAddAccountClick: () => void;
  onLogout: () => void;
}

export function AccountListView({
  studentName,
  accounts,
  statusMessage,
  onAddAccountClick,
  onLogout,
}: AccountListViewProps) {
  const [copyError, setCopyError] = useState<string>('');

  return (
    <section
      aria-labelledby="accounts-heading"
      className="flex flex-col pb-36"
    >
      <header className="mb-5">
        <h1
          id="accounts-heading"
          className="text-2xl font-bold tracking-tight text-[var(--text-primary)]"
        >
          나의 계정 정보
        </h1>
        <p className="mt-1 flex items-center gap-2 text-sm text-[var(--text-secondary)]">
          <span className="font-semibold text-[var(--text-primary)]">
            {studentName} 학생
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">등록된 계정 {accounts.length}개</span>
        </p>
      </header>

      {statusMessage && (
        <div
          role="status"
          aria-live="polite"
          className="mb-4 flex items-start gap-2.5 rounded-xl border border-[var(--success-border)] bg-[var(--success-bg)] px-4 py-3 text-sm font-medium text-[var(--success)]"
        >
          <CheckCircle2
            className="mt-0.5 h-4 w-4 shrink-0"
            aria-hidden="true"
          />
          <span>{statusMessage}</span>
        </div>
      )}

      {copyError && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-xl border border-[var(--danger-border)] bg-[var(--danger-bg)] px-4 py-3 text-sm text-[var(--danger)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{copyError}</span>
        </div>
      )}

      {accounts.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-10 text-center">
          <div
            className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--surface-subtle)] text-[var(--text-secondary)]"
            aria-hidden="true"
          >
            <FolderOpen className="h-5 w-5" />
          </div>
          <p className="text-base font-semibold text-[var(--text-primary)]">
            등록된 계정이 아직 없습니다
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
            아래 &lsquo;+ 새로운 계정 추가하기&rsquo; 버튼을 눌러 학습 사이트
            계정을 직접 등록해 보세요.
          </p>
        </div>
      ) : (
        <ul className="space-y-4" aria-label="등록된 학습 사이트 계정 목록">
          {accounts.map((account) => (
            <li key={account.id}>
              <AccountCard account={account} onCopyError={setCopyError} />
            </li>
          ))}
        </ul>
      )}

      {/* 하단 고정 영역: 점선 테두리 계정 추가 버튼 + 로그아웃 버튼 */}
      <div className="fixed right-0 bottom-0 left-0 z-20 border-t border-[var(--border)] bg-[var(--bg)]/95 px-4 py-3 backdrop-blur-xs">
        <div className="mx-auto flex w-full max-w-md flex-col gap-2">
          <button
            type="button"
            onClick={onAddAccountClick}
            className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-[var(--accent)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent-soft)] whitespace-nowrap"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>새로운 계정 추가하기</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)] whitespace-nowrap"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>로그아웃</span>
          </button>
        </div>
      </div>
    </section>
  );
}
