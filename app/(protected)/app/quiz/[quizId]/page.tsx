"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import styles from "./quizAttempt.module.css";

type Question = {
  id: string;
  quiz_id: string;
  question_text: string;
  options: string[];
};

export default function QuizSolvePage() {
  const router = useRouter();
  const params = useParams<{ quizId: string }>();
  const quizId = (params as any)?.quizId;

  const [name, setName] = useState("");
  const [group, setGroup] = useState<number>(0);

  const [title, setTitle] = useState<string>("Quiz");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // UI state
  const [idx, setIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(20 * 60); // 10:00 demo

  useEffect(() => {
    const n = localStorage.getItem("name") ?? "";
    const g = Number(localStorage.getItem("group") ?? "0");
    setName(n);
    setGroup(g);

    async function load() {
      if (!quizId) return;
      if (!g) return setMsg("ERROR: group yoxdur");

      setLoading(true);
      setMsg("");

      const res = await fetch(`/api/app/quizzes/${quizId}?group=${g}`, { cache: "no-store" });
      const json = await res.json();

      if (!res.ok) {
        setLoading(false);
        return setMsg("ERROR: " + (json.error ?? "Unknown"));
      }

      setTitle(json.quiz?.title ?? "Quiz");
      const qs: Question[] = json.questions ?? [];
      setQuestions(qs);
      setIdx(0);
      setLoading(false);
    }

    load();
  }, [quizId]);

  const total = questions.length;
  const answered = useMemo(() => Object.keys(selected).length, [selected]);
  const progressPct = total ? Math.round((answered / total) * 100) : 0;

  // timer (optional)
  useEffect(() => {
    if (!total) return;
    const t = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 2000);
    return () => clearInterval(t);
  }, [total]);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  const current = questions[idx];

  function choose(qid: string, optIdx: number) {
    setSelected((prev) => ({ ...prev, [qid]: optIdx }));
  }

  function goPrev() {
    setIdx((i) => Math.max(0, i - 1));
    setMsg("");
  }

  function goNext() {
    setIdx((i) => Math.min(total - 1, i + 1));
    setMsg("");
  }

  // pagination window: 1–5, 6–10, ...
  const pageSize = 5;
  const blockStart = Math.floor(idx / pageSize) * pageSize;
  const blockEnd = Math.min(blockStart + pageSize, total);
  const block = Array.from({ length: blockEnd - blockStart }, (_, k) => blockStart + k);

  async function submit() {
    if (!quizId) return;
    if (!name.trim()) return setMsg("ERROR: name yoxdur (login name set etməlidir)");
    if (!group) return setMsg("ERROR: group yoxdur");
    if (questions.length === 0) return;

    setLoading(true);
    setMsg("");

    const payload = {
      quiz_id: quizId,
      user_name: name.trim(),
      group_id: group,
      answers: questions
        .filter((q) => selected[q.id] !== undefined)
        .map((q) => ({ question_id: q.id, selected_index: selected[q.id] })),
    };

    const res = await fetch("/api/app/attempts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const json = await res.json();
    setLoading(false);

    if (!res.ok) return setMsg("ERROR: " + (json.error ?? "Unknown"));

    alert(`Nəticə: ${json.attempt.score}/${json.attempt.total} ✅`);
    router.push("/app");
  }

  const isLast = idx === total - 1;
  const isFirst = idx === 0;

  return (
    <div className={styles.page}>
      {/* TOP BAR */}
      <header className={styles.topbar}>
        <button className={styles.backBtn} type="button" onClick={() => router.push("/app")} aria-label="Back">
          ←
        </button>

        <div className={styles.topInfo}>
          <div className={styles.quizTitle}>{title}</div>
          <div className={styles.quizSub}>Sual {Math.min(idx + 1, total)}/{total || 0}</div>
        </div>

        <div className={styles.timerPill} aria-label="Timer">
          <span className={styles.clock} aria-hidden>🕒</span>
          <span className={styles.timeText}>{mm}:{ss}</span>
        </div>

        <div className={styles.progressMeta}>
          <div className={styles.answeredText}>Cavablanan: {answered}/{total}</div>
          <div className={styles.pct}>{progressPct}%</div>
          <div className={styles.progressTrack} aria-hidden>
            <div className={styles.progressFill} style={{ width: `${progressPct}%` }} />
          </div>
        </div>
      </header>

      {/* CENTER: question numbers (5 at a time) */}
      <div className={styles.centerWrap}>
        <div className={styles.steps}>
          {block.map((qIndex) => {
            const q = questions[qIndex];
            const isActive = qIndex === idx;
            const isDone = q ? selected[q.id] !== undefined : false;

            return (
              <button
                key={qIndex}
                className={[
                  styles.step,
                  isActive ? styles.stepActive : "",
                  isDone ? styles.stepDone : "",
                ].join(" ")}
                type="button"
                onClick={() => setIdx(qIndex)}
              >
                {qIndex + 1}
              </button>
            );
          })}
        </div>

        {/* QUESTION CARD */}
        <section className={styles.card}>
          <div className={styles.cardHead}>
            <span className={styles.qPill}>Sual {idx + 1}</span>
          </div>

          <h1 className={styles.question}>{current?.question_text ?? (loading ? "Loading..." : "Sual tapılmadı")}</h1>

          {msg ? <div className={styles.errorBox}>{msg}</div> : null}

          <div className={styles.options}>
            {(current?.options ?? []).map((opt, optIdx) => {
              const picked = selected[current.id] === optIdx;
              const letter = String.fromCharCode(65 + optIdx);

              return (
                <button
                  key={optIdx}
                  type="button"
                  className={[styles.option, picked ? styles.optionPicked : ""].join(" ")}
                  onClick={() => choose(current.id, optIdx)}
                >
                  <span className={styles.optLetter}>{letter}</span>
                  <span className={styles.optText}>{opt}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* FOOTER NAV */}
        <footer className={styles.navRow}>
          <button className={styles.secondaryBtn} type="button" onClick={goPrev} disabled={isFirst}>
            ‹ Əvvəlki
          </button>

          {isLast ? (
            <button className={styles.primaryBtn} type="button" onClick={submit} disabled={loading || !quizId}>
              {loading ? "Göndərilir..." : "Submit"}
            </button>
          ) : (
            <button className={styles.primaryBtn} type="button" onClick={goNext} disabled={!total}>
              Növbəti ›
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}
