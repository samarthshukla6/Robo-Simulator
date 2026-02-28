"use client";

import { usePathname, useRouter } from "next/navigation";
import { Header } from "@/app/(studio)/_components/header/header";
import { InactivityLogout } from "@/app/(studio)/_components/common/inactivity-logout";
import { AuthNotifications } from "@/app/(studio)/_components/auth/auth-notifications";
import { useTheme } from "@/contexts/ThemeContext";
import styles from "../page.module.css";

export default function StudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const activeSection = pathname === "/" ? "home" : pathname.slice(1) || "home";

  const onSectionChange = (section: string) => {
    router.push(section === "home" ? "/" : `/${section}`);
  };

  const onLogoClick = () => router.push("/");

  return (
    <div className={`${styles.page} ${styles[theme]}`}>
      <InactivityLogout />
      <AuthNotifications />
      <Header
        theme={theme}
        onThemeChange={setTheme}
        activeSection={activeSection}
        onSectionChange={onSectionChange}
        onLogoClick={onLogoClick}
      />
      <div className={styles.mainContainer}>
        <main className={styles.content}>{children}</main>
      </div>
    </div>
  );
}
