"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function AdminAttemptDetailPage() {
  const params = useParams<{ id: string }>();
  const attemptId = (params as any)?.id;

  const [data, setData] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function load() {
    if (!attemptId) return;
    setLoading(true);
    setMsg("");

    try {
      const res = await fetch(`/api/admin/attempts/${attemptId}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) return setMsg("ERROR: " + (json.error ?? "Unknown"));
      setData(json);
    } catch (e: any) {
      setMsg("ERROR: " + (e?.message ?? "Unknown"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [attemptId]);

  const attempt = data?.attempt;
  const quiz = data?.quiz;
  const answers = data?.answers ?? [];

  return (
    <div>
      <h1>Admin • Attempt Detail</h1>
      <p><a href="/admin/attempts">← Back</a></p>

      {loading ? <p>Loading...</p> : null}
      {msg ? <p style={{ color: "salmon" }}>{msg}</p> : null}

      {!attempt ? null : (
        <>
          <p><b>User:</b> {attempt.user_name} | <b>Group:</b> {attempt.group_id}</p>
          <p><b>Quiz:</b> {quiz?.title ?? attempt.quiz_id}</p>
          <p><b>Score:</b> {attempt.score}/{attempt.total}</p>
          <p><b>Time:</b> {attempt.created_at}</p>

          <hr style={{ margin: "18px 0" }} />

          <h2>Answers</h2>
          <ol>
            {answers.map((a: any, idx: number) => {
              const q = a.question;
              const options: string[] = q?.options ?? [];
              const correct = q?.correct_index;

              const selectedText =
                typeof a.selected_index === "number" ? options[a.selected_index] : "";
              const correctText =
                typeof correct === "number" ? options[correct] : "";

              return (
                <li key={a.id} style={{ marginBottom: 14 }}>
                  <div>
                    <b>{idx + 1}.</b> {q?.question_text ?? a.question_id}
                  </div>
                  <div style={{ marginTop: 6 }}>
                    <div>Selected: <b>{String.fromCharCode(65 + a.selected_index)}.</b> {selectedText}</div>
                    <div>Correct: <b>{typeof correct === "number" ? String.fromCharCode(65 + correct) : "?"}.</b> {correctText}</div>
                    <div>Status: {a.is_correct ? "✅ Correct" : "❌ Wrong"}</div>
                  </div>
                </li>
              );
            })}
          </ol>
        </>
      )}
    </div>
  );
}