import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { STORAGE_KEYS } from '../utils/constants';
import { useAutoClearToken } from '../hooks/useAutoClearToken';
import { useAppDispatch } from '../store/hooks';
import { clearAuth } from '../store/authSlice';

type TokenContextValue = {
  token: string | null;
  setToken: (token: string | null) => void;
  clearToken: () => void;
};

const TokenContext = createContext<TokenContextValue | undefined>(undefined);

export const TokenProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const dispatch = useAppDispatch();
  const [token, setTokenState] = useState<string | null>(() => localStorage.getItem(STORAGE_KEYS.TOKEN));

  const setToken = useCallback((nextToken: string | null) => {
    setTokenState(nextToken);

    if (nextToken) {
      localStorage.setItem(STORAGE_KEYS.TOKEN, nextToken);
    } else {
      localStorage.removeItem(STORAGE_KEYS.TOKEN);
      localStorage.removeItem(STORAGE_KEYS.USER);
    }
  }, []);

  const clearToken = useCallback(() => {
    setToken(null);
    dispatch(clearAuth());
  }, [setToken, dispatch]);

  // Automatically clear token only when tab/window was closed (not on reload)
  useAutoClearToken(clearToken);

  const value = useMemo(
    () => ({
      token,
      setToken,
      clearToken,
    }),
    [token, setToken, clearToken]
  );

  return <TokenContext.Provider value={value}>{children}</TokenContext.Provider>;
};

export const useToken = (): TokenContextValue => {
  const ctx = useContext(TokenContext);
  if (!ctx) {
    throw new Error('useToken must be used within a TokenProvider');
  }
  return ctx;
};
