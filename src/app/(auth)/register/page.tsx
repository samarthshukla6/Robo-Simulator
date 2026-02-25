import { UserSignupForm } from '@/components/user-signup-form';
import { AuthRedirect } from '@/components/auth-redirect';
import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import styles from '../auth.module.css';

export const metadata: Metadata = {
  title: 'Sign Up | Solo Studio',
  description: 'Sign Up for Solo Studio',
};

export default function SignUpPage() {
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
            <h1 className={styles.title}>Welcome to Solo Studio</h1>
            <p className={styles.subtitle}>
              Create your account to get started with your AI workspace
            </p>
          </div>
          <UserSignupForm />
          <p className={styles.footer}>
            <Link href="/login" className={styles.link}>
              Already have an account? <span className={styles.linkHighlight}>Sign In</span>
            </Link>
          </p>
        </div>
      </div>
    </AuthRedirect>
  );
}

