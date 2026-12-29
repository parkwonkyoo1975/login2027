export interface CopyResult {
  ok: boolean;
  error?: string;
}

/**
 * Copies text to clipboard using the modern Clipboard API with a safe DOM fallback.
 */
export async function copyTextToClipboard(text: string): Promise<CopyResult> {
  if (!text) {
    return { ok: false, error: '복사할 내용이 없습니다.' };
  }

  try {
    if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function'
    ) {
      await navigator.clipboard.writeText(text);
      return { ok: true };
    }
  } catch {
    // Fallback below handles restricted iframe/clipboard permission environments.
  }

  try {
    if (typeof document === 'undefined') {
      return {
        ok: false,
        error: '이 환경에서는 자동 복사를 지원하지 않습니다. 직접 선택해 복사해 주세요.',
      };
    }

    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();

    const succeeded = document.execCommand('copy');
    document.body.removeChild(textarea);

    if (succeeded) {
      return { ok: true };
    }
  } catch {
    // Fall through to error message.
  }

  return {
    ok: false,
    error: '클립보드 복사 권한이 차단되어 있습니다. 글자를 길게 눌러 직접 복사해 주세요.',
  };
}
