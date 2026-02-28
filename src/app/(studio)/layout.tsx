"use client";

import { usePathname, useRouter } from "next/navigation";
import { Notification } from "@/components/notification";
import { AuthLoginTrigger } from "@/components/auth-login-trigger";
import { Header } from "@/components/header/header";
import { InactivityLogout } from "@/components/inactivity-logout";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/hooks/useAuth";
import styles from "../page.module.css";

export default function StudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const auth = useAuth();

  const activeSection = pathname === "/" ? "home" : pathname.slice(1) || "home";

  const onSectionChange = (section: string) => {
    const path = section === "home" ? "/" : `/${section}`;
    router.push(path);
  };

  const onLogoClick = () => {
    router.push("/");
  };

  return (
    <div className={`${styles.page} ${styles[theme]}`}>
      <InactivityLogout />
      {auth.showOnboardingNotification && (
        <Notification
          message="Check the link on email to complete onboarding to access all features"
          onClose={() => auth.setShowOnboardingNotification(false)}
          type="info"
        />
      )}
      {auth.showQueryLimitNotification && (
        <Notification
          message={
            <>
              You&apos;ve reached the limit of 10 queries. Please{" "}
              <AuthLoginTrigger style={{ textDecoration: "underline", fontWeight: 600 }}>
                log in
              </AuthLoginTrigger>{" "}
              to access more features.
            </>
          }
          onClose={() => auth.setShowQueryLimitNotification(false)}
          type="warning"
        />
      )}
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
