import { createContext, useContext } from 'react';

export type Role = 'ADMIN' | 'BIOMEDICAL_MANAGER' | 'TECHNICIAN' | 'PROVIDER';

export type SessionUser = {
  id: string;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
  role: Role;
  location?: string | null;
};

export type SessionState = {
  user: SessionUser | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

export const SessionContext = createContext<SessionState | undefined>(undefined);

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) {
    throw new Error('useSession debe usarse dentro de SessionProvider');
  }
  return ctx;
}
