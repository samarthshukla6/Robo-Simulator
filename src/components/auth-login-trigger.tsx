'use client';

import * as React from 'react';
import { useAuth0 } from '@/lib/auth0/auth0-context';
import { removeSigningUpFlag } from '@/lib/utils/storage';

interface AuthLoginTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  className?: string;
}

export function AuthLoginTrigger({ children, className, ...props }: AuthLoginTriggerProps) {
  const { loginWithRedirect } = useAuth0();
  const [loading, setLoading] = React.useState(false);

  const handleClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    removeSigningUpFlag();
    await loginWithRedirect();
  };

  return (
    <button
      type="button"
      className={className}
      onClick={handleClick}
      disabled={loading}
      style={{ background: 'none', border: 'none', cursor: 'pointer', font: 'inherit', padding: 0 }}
      {...props}
    >
      {children}
    </button>
  );
}
