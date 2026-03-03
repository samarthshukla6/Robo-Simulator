"use client";

import { useState } from "react";
import { Sidebar } from "@/studio/_components/sidebar/sidebar";
import { InactivityLogout } from "@/studio/_components/common/inactivity-logout";
import { AuthNotifications } from "@/studio/_components/auth/auth-notifications";
import { useTheme } from "@/contexts/ThemeContext";
import styles from "../page.module.css";

const SIDEBAR_COLLAPSED_WIDTH = 88;
const SIDEBAR_EXPANDED_WIDTH = 288;

export default function StudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { theme, setTheme } = useTheme();
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const mainMargin = sidebarExpanded ? SIDEBAR_EXPANDED_WIDTH : SIDEBAR_COLLAPSED_WIDTH;

  return (
    <div className={`${styles.page} ${styles[theme]}`}>
      <InactivityLogout />
      <AuthNotifications />
      <Sidebar
        theme={theme}
        onThemeChange={setTheme}
        onExpandedChange={setSidebarExpanded}
      />
      <div
        className={styles.mainContainer}
        style={{ marginLeft: `${mainMargin}px` }}
      >
        <main className={styles.content}>{children}</main>
      </div>
    </div>
  );
}
