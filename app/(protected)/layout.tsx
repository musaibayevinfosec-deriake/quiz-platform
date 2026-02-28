"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import styles from "./protectedLayout.module.css";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const [role, setRole] = useState<"admin" | "user" | null>(null);

  useEffect(() => {
    const storedRole = localStorage.getItem("role");

    if (!storedRole) {
      router.push("/login");
      return;
    }

    setRole(storedRole as "admin" | "user");

    // Admin guard
    if (pathname.startsWith("/admin") && storedRole !== "admin") {
      router.push("/app");
    }

    // User guard
    if (pathname.startsWith("/app") && storedRole === "admin") {
      router.push("/admin");
    }
  }, [pathname, router]);

  if (!role) return null;

  return (
    <div className={styles.wrapper}>
      <aside className={styles.sidebar}>
        <h2 className={styles.logo}>Quiz Platform</h2>

        {role === "admin" ? (
          <>
            <a href="/admin">Dashboard</a>
            <a href="/admin/quizzes">Quizzes</a>
            <a href="/admin/attempts">Attempts</a>
          </>
        ) : (
          <>
            <a href="/app">Dashboard</a>
          </>
        )}

        <button
          className={styles.logout}
          onClick={() => {
            localStorage.removeItem("role");
            router.push("/login");
          }}
        >
          Logout
        </button>
      </aside>

      <main className={styles.content}>{children}</main>
    </div>
  );
}