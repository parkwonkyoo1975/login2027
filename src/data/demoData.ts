import type { AccountItem } from '../types/account';

export interface DemoStudentRecord {
  name: string;
  birthDate: string;
  accounts: Omit<AccountItem, 'id'>[];
}

/**
 * 체험 모드용 가명 학생 및 샘플 계정 데이터 (캔바·패들렛 기준)
 * 앞자리 0이 포함된 생년월일('090412')과 계정이 없는 학생('박지호')도 함께 포함합니다.
 */
export const DEMO_STUDENTS_SEED: readonly DemoStudentRecord[] = [
  {
    name: '김민준',
    birthDate: '150923',
    accounts: [
      {
        siteName: '캔바',
        loginId: 'minjun15@class-demo.kr',
        password: 'canva1509!',
        url: 'https://www.canva.com',
      },
      {
        siteName: '패들렛',
        loginId: 'minjun_padlet',
        password: 'padlet0923#',
        url: 'https://padlet.com',
      },
    ],
  },
  {
    name: '이서연',
    birthDate: '090412',
    accounts: [
      {
        siteName: '캔바',
        loginId: 'seoyeon09@class-demo.kr',
        password: 'canva0904!',
        url: 'https://www.canva.com',
      },
    ],
  },
  {
    name: '박지호',
    birthDate: '140305',
    accounts: [],
  },
];
