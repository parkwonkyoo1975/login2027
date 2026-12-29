import { useEffect, useRef, useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import type { AccountItem } from '../types/account';
import { copyTextToClipboard } from '../utils/clipboard';
import { isSafeHttpUrl } from '../utils/validation';

interface AccountCardProps {
  account: AccountItem;
  onCopyError: (message: string) => void;
}

type CopiedField = 'loginId' | 'password' | null;

export function AccountCard({ account, onCopyError }: AccountCardProps) {
  const [copiedField, setCopiedField] = useState<CopiedField>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async (field: 'loginId' | 'password', value: string) => {
    const result = await copyTextToClipboard(value);
    if (!result.ok) {
      onCopyError(
        result.error ?? '복사에 실패했습니다. 직접 선택해 복사해 주세요.'
      );
      return;
    }

    onCopyError('');
    setCopiedField(field);

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopiedField(null);
      timerRef.current = null;
    }, 2000);
  };

  const hasValidUrl = isSafeHttpUrl(account.url);

  return (
    <article
      aria-label={`${account.siteName} 계정 정보`}
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-xs"
    >
      {/* 1. 사이트 이름 */}
      <h2 className="mb-4 text-lg font-bold tracking-tight text-[var(--text-primary)]">
        {account.siteName}
      </h2>

      <div className="space-y-3">
        {/* 2. 아이디 + 복사 버튼 */}
        <div className="flex items-center justify-between gap-3 rounded-xl bg-[var(--surface-subtle)] px-3.5 py-2.5">
          <div className="min-w-0 flex-1">
            <span className="block text-xs font-medium text-[var(--text-secondary)]">
              아이디
            </span>
            <p className="font-credential mt-0.5 break-all text-sm font-medium text-[var(--text-primary)] select-all">
              {account.loginId}
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleCopy('loginId', account.loginId)}
            aria-label={`${account.siteName} 아이디 복사`}
            className={`flex min-h-[44px] min-w-[78px] shrink-0 items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
              copiedField === 'loginId'
                ? 'border-[var(--success-border)] bg-[var(--success-bg)] text-[var(--success)]'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] hover:bg-[#e8eef5]'
            }`}
          >
            {copiedField === 'loginId' ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>복사됨</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>복사</span>
              </>
            )}
          </button>
        </div>

        {/* 3. 비밀번호 + 복사 버튼 */}
        <div className="flex items-center justify-between gap-3 rounded-xl bg-[var(--surface-subtle)] px-3.5 py-2.5">
          <div className="min-w-0 flex-1">
            <span className="block text-xs font-medium text-[var(--text-secondary)]">
              비밀번호
            </span>
            <p className="font-credential mt-0.5 break-all text-sm font-medium text-[var(--text-primary)] select-all">
              {account.password}
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleCopy('password', account.password)}
            aria-label={`${account.siteName} 비밀번호 복사`}
            className={`flex min-h-[44px] min-w-[78px] shrink-0 items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
              copiedField === 'password'
                ? 'border-[var(--success-border)] bg-[var(--success-bg)] text-[var(--success)]'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] hover:bg-[#e8eef5]'
            }`}
          >
            {copiedField === 'password' ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>복사됨</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>복사</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 4. 사이트 바로가기 버튼 */}
      <div className="mt-4">
        {hasValidUrl ? (
          <a
            href={account.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${account.siteName} 사이트 바로가기 (새 탭)`}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap"
          >
            <span>사이트 바로가기</span>
            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>
        ) : (
          <p className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-3 text-center text-xs text-[var(--text-secondary)]">
            유효한 바로가기 주소가 등록되어 있지 않습니다.
          </p>
        )}
      </div>
    </article>
  );
}
