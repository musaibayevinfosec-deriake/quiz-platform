"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./login.module.css";

export default function LoginPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [showCode, setShowCode] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const cleanName = useMemo(() => name.trim(), [name]);
  const cleanCode = useMemo(() => code.trim(), [code]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorText(null);

    if (!cleanName || !cleanCode) {
      setErrorText("Ad və kod boş ola bilməz.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: cleanName, code: cleanCode }),
      });

      const json = await res.json();

      if (!res.ok) {
        setErrorText(json?.error ?? "Login failed");
        setIsLoading(false);
        return;
      }

      localStorage.setItem("name", json.user.name);
      localStorage.setItem("role", json.user.role);

      if (json.user.role === "user") {
        localStorage.setItem("group", String(json.user.group_id));
        router.push("/app");
      } else {
        localStorage.removeItem("group");
        router.push("/admin");
      }
    } catch (err: any) {
      setErrorText(err?.message ?? "Network error");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className={styles.page}>



      <div className={styles.card}>
        <div className={styles.brandRow}>
          <div className={styles.brandIcon} aria-hidden="true">📖</div>
          <div className={styles.brandText}>
            <div className={styles.brandTitle}>Quiz Platform</div>
            <div className={styles.brandSub}>Learn & Compete</div>
          </div>
        </div>

        <div className={styles.welcomePill}>
          <span className={styles.spark} aria-hidden="true">✦</span>
          Welcome!
        </div>

        <h2 className={styles.title}>Log in</h2>


        <form className={styles.form} onSubmit={onSubmit}>
          <div className={styles.field}>
            <label className={styles.label}>
              <span className={styles.labelIcon} aria-hidden="true">👤</span>
              Name
            </label>

            <div className={styles.inputWrap}>
              <input
                className={styles.input}
                type="text"
                placeholder="Enter your username"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <span className={styles.endIcon} aria-hidden="true">👤</span>
            </div>
          </div>

          <div className={styles.field}>
            <div className={styles.labelRow}>
              <label className={styles.label}>
                <span className={styles.labelIcon} aria-hidden="true">🔑</span>
                Password
              </label>

              <button
                type="button"
                className={styles.linkBtn}
                onClick={() => setShowCode((s) => !s)}
              >
                {showCode ? "Hide" : "Show"}
              </button>
            </div>

            <div className={styles.inputWrap}>
              <input
                className={styles.input}
                type={showCode ? "text" : "password"}
                placeholder="Enter your password"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
              <span className={styles.endIcon} aria-hidden="true">🔒</span>
            </div>
          </div>

          {errorText ? <p className={styles.error}>{errorText}</p> : null}

          <button className={styles.primaryBtn} type="submit" disabled={isLoading}>
            {isLoading ? "Logging in..." : "Log in →"}
          </button>
        </form>
      </div>
    </section>
  );
}