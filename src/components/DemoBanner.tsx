import { Info } from 'lucide-react';

interface DemoBannerProps {
  compact?: boolean;
}

export function DemoBanner({ compact = false }: DemoBannerProps) {
  if (compact) {
    return (
      <aside
        aria-label="체험 모드 안내"
        className="mb-4 flex items-center gap-2 rounded-xl border border-[var(--notice-border)] bg-[var(--notice-bg)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]"
      >
        <Info
          className="h-4 w-4 shrink-0 text-[var(--accent)]"
          aria-hidden="true"
        />
        <p className="min-w-0 leading-snug">
          <span className="font-semibold text-[var(--text-primary)]">
            체험 모드
          </span>
          <span className="mx-1.5" aria-hidden="true">
            ·
          </span>
          <span>
            구글 시트 연동 전 샘플 데이터로 동작 중입니다. (
            <code className="font-credential text-[11px] text-[var(--text-primary)]">
              src/config.ts
            </code>
            )
          </span>
        </p>
      </aside>
    );
  }

  return (
    <aside
      aria-label="체험 모드 안내"
      className="mb-4 rounded-xl border border-[var(--notice-border)] bg-[var(--notice-bg)] px-4 py-3 text-xs leading-relaxed text-[var(--text-secondary)]"
    >
      <div className="flex items-start gap-2.5">
        <Info
          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]"
          aria-hidden="true"
        />
        <div className="space-y-1.5">
          <p className="font-semibold text-[var(--text-primary)]">
            체험 모드로 실행 중입니다
          </p>
          <p>
            구글 시트 연동 전 샘플 데이터로 모든 기능을 시험해 볼 수 있습니다.
            실제 시트 연동은{' '}
            <code className="font-credential text-[11px] text-[var(--text-primary)]">
              APPS_SCRIPT_URL
            </code>
            에 배포 URL을 입력하면 됩니다.
          </p>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] text-[var(--text-primary)]">
            <span className="font-semibold text-[var(--text-secondary)]">
              체험 계정
            </span>
            <span>
              김민준 <span className="font-credential">150923</span>
            </span>
            <span className="text-[var(--text-secondary)]" aria-hidden="true">
              ·
            </span>
            <span>
              이서연 <span className="font-credential">090412</span>
            </span>
            <span className="text-[var(--text-secondary)]" aria-hidden="true">
              ·
            </span>
            <span>
              박지호 <span className="font-credential">140305</span>
            </span>
          </p>
        </div>
      </div>
    </aside>
  );
}
