/**
 * 우리 반 디지털 로그인 - Google Apps Script 백엔드 (Code.gs)
 *
 * [구글 시트 준비 방법]
 * 1. 새 구글 스프레드시트를 만들고 아래 두 시트를 생성합니다.
 *    - 시트 1 이름: 학생목록
 *      1행 헤더: 이름 | 생년월일
 *      * 중요: '생년월일' 열(B열)은 앞자리 0(예: 090412)이 사라지지 않도록
 *        [서식 > 숫자 > 일반 텍스트]로 지정해 두는 것을 권장합니다.
 *    - 시트 2 이름: 계정정보
 *      1행 헤더: 이름 | 사이트명 | 아이디 | 비밀번호 | 바로가기URL
 *
 * [배포 방법]
 * 2. 구글 시트 상단 메뉴 [확장 프로그램 > Apps Script]를 엽니다.
 * 3. 기본 코드를 지우고 이 파일의 전체 내용을 붙여넣은 뒤 저장합니다.
 * 4. 오른쪽 상단 [배포 > 새 배포]를 클릭합니다.
 *    - 유형: 웹 앱
 *    - 다음 사용자 권한으로 실행: 나(교사 본인)
 *    - 액세스 권한이 있는 사용자: 모든 사용자
 * 5. 배포 후 발급된 웹 앱 URL(https://script.google.com/macros/s/.../exec)을
 *    프론트엔드 src/config.ts 파일의 APPS_SCRIPT_URL에 붙여넣습니다.
 */

var SHEET_STUDENTS = '학생목록';
var SHEET_ACCOUNTS = '계정정보';

/**
 * 웹 앱 상태 확인용 GET 핸들러 (학생 개인정보는 절대 반환하지 않습니다.)
 */
function doGet() {
  return createJsonResponse_({
    ok: true,
    service: '우리 반 디지털 로그인 API',
    message: 'POST 요청으로 login 또는 addAccount 액션을 호출해 주세요.',
  });
}

/**
 * 프론트엔드 POST 요청 처리기
 * CORS preflight(OPTIONS)를 피하기 위해 text/plain;charset=utf-8 본문의 JSON 문자열을 파싱합니다.
 */
function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return createJsonResponse_({
        ok: false,
        error: '요청 데이터가 비어 있습니다.',
      });
    }

    var payload;
    try {
      payload = JSON.parse(e.postData.contents);
    } catch (parseErr) {
      return createJsonResponse_({
        ok: false,
        error: '요청 형식이 올바르지 않습니다.',
      });
    }

    var action = typeof payload.action === 'string' ? payload.action.trim() : '';

    if (action === 'login') {
      return handleLogin_(payload);
    }

    if (action === 'addAccount') {
      return handleAddAccount_(payload);
    }

    return createJsonResponse_({
      ok: false,
      error: '지원하지 않는 요청입니다.',
    });
  } catch (err) {
    return createJsonResponse_({
      ok: false,
      error: '서버 처리 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.',
    });
  }
}

/**
 * action: "login"
 * 이름과 생년월일 6자리 일치 여부 확인 후 해당 학생의 계정 목록 반환
 */
function handleLogin_(payload) {
  var name = sanitizeText_(payload.name);
  var birthDate = sanitizeText_(payload.birthDate);

  if (!name || !/^\d{6}$/.test(birthDate)) {
    return createJsonResponse_({
      ok: false,
      error: '이름과 생년월일 6자리를 정확히 입력해 주세요.',
    });
  }

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var studentSheet = ss.getSheetByName(SHEET_STUDENTS);
  var accountSheet = ss.getSheetByName(SHEET_ACCOUNTS);

  if (!studentSheet || !accountSheet) {
    return createJsonResponse_({
      ok: false,
      error: '구글 시트 설정을 확인해 주세요. (학생목록, 계정정보 시트 필요)',
    });
  }

  if (!verifyStudent_(studentSheet, name, birthDate)) {
    return createJsonResponse_({
      ok: false,
      error: '입력한 이름과 생년월일이 일치하는 학생 정보를 찾지 못했습니다. 다시 확인해 주세요.',
    });
  }

  var accounts = getAccountsForStudent_(accountSheet, name);

  return createJsonResponse_({
    ok: true,
    studentName: name,
    accounts: accounts,
  });
}

/**
 * action: "addAccount"
 * 학생 인증 재확인 후 '계정정보' 시트 맨 아랫줄에 계정 추가 및 갱신된 목록 반환
 */
function handleAddAccount_(payload) {
  var name = sanitizeText_(payload.name);
  var birthDate = sanitizeText_(payload.birthDate);
  var siteName = sanitizeText_(payload.siteName);
  var loginId = sanitizeText_(payload.loginId);
  var password = sanitizeText_(payload.password);
  var url = sanitizeText_(payload.url);

  if (!name || !/^\d{6}$/.test(birthDate)) {
    return createJsonResponse_({
      ok: false,
      error: '학생 인증 정보가 올바르지 않습니다. 다시 로그인해 주세요.',
    });
  }

  if (!siteName || !loginId || !password || !url) {
    return createJsonResponse_({
      ok: false,
      error: '플랫폼 이름, 아이디, 비밀번호, URL을 모두 입력해 주세요.',
    });
  }

  if (!isSafeHttpUrl_(url)) {
    return createJsonResponse_({
      ok: false,
      error: 'URL은 http:// 또는 https://로 시작하는 올바른 웹 주소여야 합니다.',
    });
  }

  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var studentSheet = ss.getSheetByName(SHEET_STUDENTS);
    var accountSheet = ss.getSheetByName(SHEET_ACCOUNTS);

    if (!studentSheet || !accountSheet) {
      return createJsonResponse_({
        ok: false,
        error: '구글 시트 설정을 확인해 주세요. (학생목록, 계정정보 시트 필요)',
      });
    }

    if (!verifyStudent_(studentSheet, name, birthDate)) {
      return createJsonResponse_({
        ok: false,
        error: '학생 인증에 실패했습니다. 다시 로그인한 뒤 시도해 주세요.',
      });
    }

    var nextRow = accountSheet.getLastRow() + 1;
    var rowRange = accountSheet.getRange(nextRow, 1, 1, 5);
    // 모든 셀을 일반 텍스트로 저장하여 수식 실행 및 앞자리 0 손실을 방지합니다.
    rowRange.setNumberFormat('@');
    rowRange.setValues([[
      escapeFormulaInjection_(name),
      escapeFormulaInjection_(siteName),
      escapeFormulaInjection_(loginId),
      escapeFormulaInjection_(password),
      escapeFormulaInjection_(url),
    ]]);

    SpreadsheetApp.flush();

    var accounts = getAccountsForStudent_(accountSheet, name);

    return createJsonResponse_({
      ok: true,
      studentName: name,
      accounts: accounts,
    });
  } finally {
    lock.releaseLock();
  }
}

/**
 * '학생목록' 시트에서 이름과 생년월일 6자리(문자열, 앞자리 0 보존) 일치 확인
 */
function verifyStudent_(studentSheet, name, birthDate) {
  var lastRow = studentSheet.getLastRow();
  if (lastRow < 2) {
    return false;
  }

  var rows = studentSheet.getRange(2, 1, lastRow - 1, 2).getDisplayValues();
  for (var i = 0; i < rows.length; i++) {
    var sheetName = sanitizeText_(rows[i][0]);
    var sheetBirth = normalizeBirthDateCell_(rows[i][1]);

    if (sheetName === name && sheetBirth === birthDate) {
      return true;
    }
  }
  return false;
}

/**
 * '계정정보' 시트에서 해당 학생의 계정 목록 조회
 * 헤더(1행): 이름 | 사이트명 | 아이디 | 비밀번호 | 바로가기URL
 */
function getAccountsForStudent_(accountSheet, name) {
  var lastRow = accountSheet.getLastRow();
  if (lastRow < 2) {
    return [];
  }

  var rows = accountSheet.getRange(2, 1, lastRow - 1, 5).getDisplayValues();
  var accounts = [];

  for (var i = 0; i < rows.length; i++) {
    var rowName = sanitizeText_(rows[i][0]);
    if (rowName !== name) {
      continue;
    }

    var siteName = sanitizeText_(rows[i][1]);
    var loginId = sanitizeText_(rows[i][2]);
    var password = sanitizeText_(rows[i][3]);
    var url = sanitizeText_(rows[i][4]);

    if (!siteName) {
      continue;
    }

    accounts.push({
      siteName: siteName,
      loginId: loginId,
      password: password,
      url: isSafeHttpUrl_(url) ? url : '',
    });
  }

  return accounts;
}

/**
 * 셀에 입력된 생년월일 값을 6자리 문자열로 정규화합니다.
 * 일반 텍스트 '090412'는 그대로 유지하고, 숫자로 저장되어 앞자리 0이 빠진 경우(예: 90412)도 6자리로 보정합니다.
 */
function normalizeBirthDateCell_(raw) {
  var text = sanitizeText_(raw).replace(/\s+/g, '');
  if (/^\d{6}$/.test(text)) {
    return text;
  }
  if (/^\d{1,5}$/.test(text)) {
    while (text.length < 6) {
      text = '0' + text;
    }
    return text;
  }
  return text;
}

/**
 * http:// 또는 https:// 스킴만 허용하며 도메인(한글 도메인 포함) 및 IPv4 주소를 검증합니다.
 * javascript:, data: 등 위험한 스킴과 사용자 정보(@) 포함 피싱 URL을 차단합니다.
 */
function isSafeHttpUrl_(url) {
  if (typeof url !== 'string') {
    return false;
  }
  var trimmed = url.trim();
  if (!trimmed || /\s/.test(trimmed)) {
    return false;
  }

  var match = /^https?:\/\/([^/?#]+)(?:[/?#][^\s]*)?$/i.exec(trimmed);
  if (!match) {
    return false;
  }

  var authority = match[1];
  if (authority.indexOf('@') !== -1 || authority.indexOf('\\') !== -1) {
    return false;
  }

  var hostPort = authority.split(':');
  if (hostPort.length > 2) {
    return false;
  }

  var host = hostPort[0];
  if (hostPort.length === 2) {
    var portStr = hostPort[1];
    if (!/^\d{1,5}$/.test(portStr)) {
      return false;
    }
    var portNum = Number(portStr);
    if (portNum < 1 || portNum > 65535) {
      return false;
    }
  }

  if (
    !host ||
    host.indexOf('.') === -1 ||
    host.charAt(0) === '.' ||
    host.charAt(host.length - 1) === '.'
  ) {
    return false;
  }

  var labels = host.split('.');
  if (labels.length < 2) {
    return false;
  }

  var allNumeric = true;
  for (var i = 0; i < labels.length; i++) {
    if (!labels[i]) {
      return false;
    }
    if (!/^\d+$/.test(labels[i])) {
      allNumeric = false;
    }
  }

  if (allNumeric) {
    if (labels.length !== 4) {
      return false;
    }
    for (var j = 0; j < 4; j++) {
      if (labels[j].length > 1 && labels[j].charAt(0) === '0') {
        return false;
      }
      var octet = Number(labels[j]);
      if (octet < 0 || octet > 255) {
        return false;
      }
    }
    return true;
  }

  var labelPattern = /^[a-zA-Z0-9_\u00c0-\u024f\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7a3-]+$/;
  for (var k = 0; k < labels.length; k++) {
    var label = labels[k];
    if (
      label.length > 63 ||
      label.charAt(0) === '-' ||
      label.charAt(label.length - 1) === '-' ||
      !labelPattern.test(label)
    ) {
      return false;
    }
  }

  var tld = labels[labels.length - 1];
  var tldPattern =
    /^(?:[a-zA-Z\u00c0-\u024f\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7a3]{2,63}|xn--[a-zA-Z0-9-]{2,59})$/i;
  return tldPattern.test(tld);
}

/**
 * 스프레드시트 수식 인젝션(=, +, -, @ 시작) 및 선행 작은따옴표(') 손실 방지용 텍스트 이스케이프
 */
function escapeFormulaInjection_(value) {
  if (typeof value !== 'string' || value.length === 0) {
    return '';
  }
  if (/^[=+\-@']/.test(value)) {
    return "'" + value;
  }
  return value;
}

function sanitizeText_(value) {
  if (value === null || value === undefined) {
    return '';
  }
  return String(value).trim();
}

function createJsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
