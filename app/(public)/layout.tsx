import Image from "next/image";
import styles from "./publicLayout.module.css";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.root}>
      <div className={styles.bg} aria-hidden="true" />

      <main className={styles.main}>
        <div className={styles.container}>{children}</div>
      </main>

      <footer className={styles.footer}>
        <span className={styles.footerText}></span>
      </footer>
    </div>
  );
}