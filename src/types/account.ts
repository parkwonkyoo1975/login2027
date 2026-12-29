export type AppScreen = 'login' | 'accounts' | 'addAccount';

export interface StudentCredentials {
  name: string;
  birthDate: string;
}

export interface AccountItem {
  id: string;
  siteName: string;
  loginId: string;
  password: string;
  url: string;
}

export interface NewAccountInput {
  siteName: string;
  loginId: string;
  password: string;
  url: string;
}

export interface LoginResult {
  ok: true;
  studentName: string;
  accounts: AccountItem[];
}

export interface AddAccountResult {
  ok: true;
  accounts: AccountItem[];
}

export interface ApiErrorResult {
  ok: false;
  error: string;
}

export type LoginResponse = LoginResult | ApiErrorResult;
export type AddAccountResponse = AddAccountResult | ApiErrorResult;
