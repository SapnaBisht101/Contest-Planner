import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as auth from '../services/authService.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionError, setSessionError] = useState(null);

  useEffect(() => {
    let active = true;
    auth
      .getSession()
      .then((a) => active && setAccount(a))
      .catch((e) => active && setSessionError(e.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const signIn = useCallback(async (values) => setAccount(await auth.signIn(values)), []);
  const signUp = useCallback(async (values) => setAccount(await auth.signUp(values)), []);
  const signOut = useCallback(async () => {
    await auth.signOut();
    setAccount(null);
  }, []);
  const updateProfile = useCallback(async (patch) => setAccount(await auth.updateProfile(patch)), []);

  const value = useMemo(
    () => ({
      user: account ? { id: account.id, email: account.email } : null,
      profile: account?.profile ?? auth.DEFAULT_PROFILE,
      loading,
      sessionError,
      signIn,
      signUp,
      signOut,
      updateProfile,
      changePassword: auth.changePassword,
    }),
    [account, loading, sessionError, signIn, signUp, signOut, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
