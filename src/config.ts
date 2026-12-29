/**
 * Google Apps Script 웹 앱 배포 URL 설정
 *
 * 교사 연동 방법:
 * 1. 구글 시트에 Code.gs 코드를 붙여넣고 웹 앱으로 배포합니다.
 * 2. 발급된 웹 앱 URL(https://script.google.com/macros/s/.../exec)을
 *    아래 APPS_SCRIPT_URL 값에 붙여넣고 저장합니다.
 *
 * URL을 입력하지 않은 기본 상태에서는 체험 모드(샘플 데이터)로 동작합니다.
 */
export const APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycby6B_WknCpI2Ar2xmS-om67F0ZGvEf57Onr7n9INh3rLcGZCjtxv7YQGMBR3pUM4J6L/exec';

export function isAppsScriptConfigured(url: string = APPS_SCRIPT_URL): boolean {
  const trimmed = url.trim();
  if (!trimmed || trimmed === 'YOUR_APPS_SCRIPT_WEB_APP_URL') {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isDemoMode(url: string = APPS_SCRIPT_URL): boolean {
  return !isAppsScriptConfigured(url);
}
