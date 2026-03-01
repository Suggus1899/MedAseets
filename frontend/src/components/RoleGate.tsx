import { ReactNode } from 'react';
import { useSession, Role } from '../context/SessionContext';

type RoleGateProps = {
  allowed: Role[];
  children: ReactNode;
};

export function RoleGate({ allowed, children }: RoleGateProps) {
  const { user } = useSession();
  if (!user || !allowed.includes(user.role)) {
    return null;
  }
  return <>{children}</>;
}
