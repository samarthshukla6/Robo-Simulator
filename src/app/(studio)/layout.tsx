"use client";

import { Header } from "@/studio/_components/header/header";
import { InactivityLogout } from "@/studio/_components/common/inactivity-logout";
import { AuthNotifications } from "@/studio/_components/auth/auth-notifications";
import { useTheme } from "@/contexts/ThemeContext";
import styles from "../page.module.css";

export default function StudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { theme, setTheme } = useTheme();

  return (
    <div className={`${styles.page} ${styles[theme]}`}>
      <InactivityLogout />
      <AuthNotifications />
      <Header theme={theme} onThemeChange={setTheme} />
      <div className={styles.mainContainer}>
        <main className={styles.content}>{children}</main>
      </div>
    </div>
  );
}
