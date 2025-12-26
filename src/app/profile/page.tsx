"use client";

import { UserProfile } from "@/components/user-profile";
import { useUser } from "@auth0/nextjs-auth0/client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";
import styles from "../page.module.css";

export default function ProfilePage() {
  const { user, isLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className={styles.page}>
        <div style={{ padding: "24px", textAlign: "center" }}>Loading...</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className={styles.page}>
      <div style={{ padding: "24px", maxWidth: "1200px", margin: "0 auto" }}>
        <Link 
          href="/" 
          style={{ 
            display: "inline-block", 
            marginBottom: "24px",
            color: "var(--text-secondary)",
            textDecoration: "none"
          }}
        >
          ← Back to Home
        </Link>
        <UserProfile />
      </div>
    </div>
  );
}

