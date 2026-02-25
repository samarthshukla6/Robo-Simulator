import { UserAuthForm } from '@/components/user-auth-form';
import { AuthRedirect } from '@/components/auth-redirect';
import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import styles from '../auth.module.css';

export const metadata: Metadata = {
  title: 'Login | Solo Studio',
  description: 'Login to your account',
};

export default function LoginPage() {
  return (
    <AuthRedirect>
      <div className={styles.container}>
        <Link href="/" className={styles.backButton}>
          <span>←</span> Back
        </Link>
        <div className={styles.authCard}>
          <div className={styles.brandSection}>
            <div className={styles.brandMark}>
              <Image src="/logo.png" alt="Solo Studio logo" width={48} height={48} className={styles.brandLogo} />
            </div>
            <p className={styles.brandName}>Solo Studio</p>
          </div>
          <div className={styles.header}>
            <h1 className={styles.title}>Welcome back</h1>
            <p className={styles.subtitle}>
              Sign in to continue to your workspace
            </p>
          </div>
          <UserAuthForm />
          <p className={styles.footer}>
            <Link href="/register" className={styles.link}>
              Don&apos;t have an account? <span className={styles.linkHighlight}>Sign Up</span>
            </Link>
          </p>
        </div>
      </div>
    </AuthRedirect>
  );
}

