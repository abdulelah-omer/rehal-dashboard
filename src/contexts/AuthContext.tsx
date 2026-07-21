import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { TOKEN_KEY, registerUnauthorizedHandler } from '@/lib/api';
import { DEMO_USERS } from '@/lib/static-data';
import type { User } from '@/types/domain';

const USER_KEY = 'rehal_user';

interface AuthContextValue {
  user: User | null;
  login: (email: string) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredUser(): User | null {
  if (!localStorage.getItem(TOKEN_KEY)) return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try { return JSON.parse(raw) as User; } catch { return null; }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(readStoredUser);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  /* Any 401/403 from the backend logs the session out. */
  useEffect(() => { registerUnauthorizedHandler(logout); }, [logout]);

  const login = useCallback(async (email: string): Promise<User> => {
    // TODO(api): POST /auth/login → ApiResponse<{ token, user }>
    const match = DEMO_USERS.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!match) throw new Error('No account found for this email (demo: try ops@rehal.sa)');
    localStorage.setItem(TOKEN_KEY, 'demo-token');
    localStorage.setItem(USER_KEY, JSON.stringify(match));
    setUser(match);
    return match;
  }, []);

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
