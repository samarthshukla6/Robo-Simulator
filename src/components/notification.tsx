'use client';

import * as React from 'react';
import styles from './notification.module.css';

type NotificationProps = {
  message: React.ReactNode;
  onClose: () => void;
  type?: 'info' | 'warning' | 'error';
};

export function Notification({ message, onClose, type = 'info' }: NotificationProps) {
  return (
    <div className={`${styles.notification} ${styles[type]}`}>
      <div className={styles.content}>
        <p className={styles.message}>{message}</p>
        <button
          type="button"
          className={styles.closeButton}
          onClick={onClose}
          aria-label="Close notification"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" strokeLinecap="round" />
            <line x1="6" y1="6" x2="18" y2="18" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}

