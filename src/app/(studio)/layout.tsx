"use client";

import { useState, useCallback } from "react";
import { Sidebar } from "@/studio/_components/sidebar/sidebar";
import { InactivityLogout } from "@/studio/_components/common/inactivity-logout";
import { AuthNotifications } from "@/studio/_components/auth/auth-notifications";
import { useTheme } from "@/contexts/ThemeContext";
import { SidebarProvider } from "@/contexts/SidebarContext";
import styles from "../page.module.css";

export default function StudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { theme, setTheme } = useTheme();
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const expandSidebar = useCallback(() => setSidebarExpanded(true), []);

  return (
    <SidebarProvider expandSidebar={expandSidebar}>
      <div className={`${styles.page} ${styles[theme]}`}>
        <InactivityLogout />
        <AuthNotifications />
        <Sidebar
          theme={theme}
          onThemeChange={setTheme}
          expanded={sidebarExpanded}
          onExpandedChange={setSidebarExpanded}
        />
        <div
          className={`${styles.mainContainer} ml-0 ${sidebarExpanded ? "md:ml-[288px]" : "md:ml-[88px]"}`}
        >
          <main className={styles.content}>{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
