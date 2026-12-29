import { useEffect, useRef, useState } from 'react';
import { isDemoMode } from './config';
import { AccountListView } from './components/AccountListView';
import { AddAccountView } from './components/AddAccountView';
import { DemoBanner } from './components/DemoBanner';
import { LoginView } from './components/LoginView';
import { addStudentAccount, loginStudent } from './services/accountApi';
import type {
  AccountItem,
  AppScreen,
  NewAccountInput,
  StudentCredentials,
} from './types/account';

export default function App() {
  const demoMode = isDemoMode();

  // Sensitive student credentials and accounts are kept strictly in React memory (never in storage).
  const [screen, setScreen] = useState<AppScreen>('login');
  const [session, setSession] = useState<StudentCredentials | null>(null);
  const [studentName, setStudentName] = useState<string>('');
  const [accounts, setAccounts] = useState<AccountItem[]>([]);
  const [sessionKey, setSessionKey] = useState<number>(0);

  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [isSavingAccount, setIsSavingAccount] = useState<boolean>(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const statusTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (statusTimerRef.current !== null) {
        window.clearTimeout(statusTimerRef.current);
      }
    };
  }, []);

  const showTransientStatus = (message: string) => {
    setStatusMessage(message);
    if (statusTimerRef.current !== null) {
      window.clearTimeout(statusTimerRef.current);
    }
    statusTimerRef.current = window.setTimeout(() => {
      setStatusMessage(null);
      statusTimerRef.current = null;
    }, 4000);
  };

  const handleLogin = async (credentials: StudentCredentials) => {
    setIsLoggingIn(true);
    setLoginError(null);

    const response = await loginStudent(credentials);
    setIsLoggingIn(false);

    if (!response.ok) {
      setLoginError(response.error);
      return;
    }

    setSession(credentials);
    setStudentName(response.studentName);
    setAccounts(response.accounts);
    setStatusMessage(null);
    setAddError(null);
    setScreen('accounts');
  };

  const handleAddAccount = async (input: NewAccountInput) => {
    if (!session) {
      handleLogout();
      return;
    }

    setIsSavingAccount(true);
    setAddError(null);

    const response = await addStudentAccount(session, input);
    setIsSavingAccount(false);

    if (!response.ok) {
      setAddError(response.error);
      return;
    }

    setAccounts(response.accounts);
    setScreen('accounts');
    showTransientStatus(`'${input.siteName}' 계정이 저장되었습니다.`);
  };

  const handleLogout = () => {
    if (statusTimerRef.current !== null) {
      window.clearTimeout(statusTimerRef.current);
      statusTimerRef.current = null;
    }
    setSession(null);
    setStudentName('');
    setAccounts([]);
    setLoginError(null);
    setAddError(null);
    setStatusMessage(null);
    setIsLoggingIn(false);
    setIsSavingAccount(false);
    setScreen('login');
    setSessionKey((prev) => prev + 1);
  };

  return (
    <div className="min-h-dvh bg-[var(--bg)] px-4 py-6 sm:py-10">
      <main className="mx-auto w-full max-w-md">
        {demoMode && <DemoBanner compact={screen !== 'login'} />}

        {screen === 'login' && (
          <LoginView
            key={sessionKey}
            isLoading={isLoggingIn}
            serverError={loginError}
            onClearServerError={() => setLoginError(null)}
            onSubmit={handleLogin}
          />
        )}

        {screen === 'accounts' && session && (
          <AccountListView
            studentName={studentName}
            accounts={accounts}
            statusMessage={statusMessage}
            onAddAccountClick={() => {
              setAddError(null);
              setScreen('addAccount');
            }}
            onLogout={handleLogout}
          />
        )}

        {screen === 'addAccount' && session && (
          <AddAccountView
            studentName={studentName}
            isSubmitting={isSavingAccount}
            serverError={addError}
            onClearServerError={() => setAddError(null)}
            onSubmit={handleAddAccount}
            onCancel={() => {
              setAddError(null);
              setScreen('accounts');
            }}
          />
        )}
      </main>
    </div>
  );
}
