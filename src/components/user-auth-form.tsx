'use client';

import * as React from 'react';
import { useAuth0 } from '@/lib/auth0/auth0-context';
import styles from './user-auth-form.module.css';

type UserAuthFormProps = React.HTMLAttributes<HTMLDivElement>;

export function UserAuthForm({ className, ...props }: UserAuthFormProps) {
  const { loginWithRedirect } = useAuth0();
  const [isLoading, setIsLoading] = React.useState<boolean>(false);

  const defaultConnection = process.env.NEXT_PUBLIC_AUTH0_CONNECTION || 'Username-Password-Authentication';

  async function handleEmailLogin() {
    setIsLoading(true);
    await loginWithRedirect({
      authorizationParams: {
        connection: defaultConnection,
        prompt: 'login',
      },
    });
  }

  return (
    <div className={`${styles.form} ${className || ''}`} {...props}>
      <div className={styles.buttonGroup}>
        <button
          type="button"
          className={styles.primaryButton}
          onClick={handleEmailLogin}
          disabled={isLoading}
        >
          {isLoading && (
            <svg className={styles.spinner} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" strokeLinecap="round" />
            </svg>
          )}
          Sign In with Email
        </button>
      </div>
    </div>
  );
}

