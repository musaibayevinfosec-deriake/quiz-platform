"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";

type QuizRow = {
  id: string;
  title: string;
  group_id: number;
  created_at: string;
};

export default function AdminQuizDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const quizId = params?.id;

  const [quiz, setQuiz] = useState<QuizRow | null>(null);
  const [title, setTitle] = useState("");
  const [groupId, setGroupId] = useState<number>(1);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function load() {
    if (!quizId || typeof quizId !== "string") {
      setMsg("ERROR: quiz id undefined. Link düzgün gəlmir (route folder [id] olmalıdır).");
      return;
    }

    setLoading(true);
    setMsg("");

    try {
      const res = await fetch(`/api/admin/quizzes/${quizId}`, { cache: "no-store" });
      const json = await res.json();

      if (!res.ok) {
        setMsg("ERROR: " + (json.error ?? "Unknown"));
        return;
      }

      setQuiz(json.data);
      setTitle(json.data.title);
      setGroupId(json.data.group_id);
    } catch (e: any) {
      setMsg("ERROR: " + (e?.message ?? "Unknown"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quizId]);

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    if (!quizId) return;

    setLoading(true);
    setMsg("");

    try {
      const res = await fetch(`/api/admin/quizzes/${quizId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          group_id: Number(groupId),
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        setMsg("ERROR: " + (json.error ?? "Unknown"));
        return;
      }

      setQuiz(json.data);
      alert("Saved ✅");
    } catch (e: any) {
      setMsg("ERROR: " + (e?.message ?? "Unknown"));
    } finally {
      setLoading(false);
    }
  }

  async function onDelete() {
    if (!quizId) return;
    const ok = confirm("Bu quiz silinsin?");
    if (!ok) return;

    setLoading(true);
    setMsg("");

    try {
      const res = await fetch(`/api/admin/quizzes/${quizId}`, { method: "DELETE" });
      const json = await res.json();

      if (!res.ok) {
        setMsg("ERROR: " + (json.error ?? "Unknown"));
        return;
      }

      router.push("/admin/quizzes");
    } catch (e: any) {
      setMsg("ERROR: " + (e?.message ?? "Unknown"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1>Admin • Quiz Detail</h1>

      {loading ? <p>Loading...</p> : null}
      {msg ? <p style={{ color: "salmon" }}>{msg}</p> : null}

      {!quiz ? null : (
        <>
          <p>
            <b>ID:</b> {quiz.id}
          </p>
          <p>
            <b>Created:</b> {quiz.created_at}
          </p>

          <form onSubmit={onSave} style={{ display: "grid", gap: 10, maxWidth: 520 }}>
            <label>
              Title
              <input value={title} onChange={(e) => setTitle(e.target.value)} />
            </label>

            <label>
              Group
              <input
                type="number"
                min={1}
                value={groupId}
                onChange={(e) => setGroupId(Number(e.target.value))}
              />
            </label>

            <div style={{ display: "flex", gap: 10 }}>
              <button type="submit" disabled={loading}>
                Save
              </button>
              <button type="button" onClick={() => router.push("/admin/quizzes")} disabled={loading}>
                Back
              </button>
              <button type="button" onClick={onDelete} disabled={loading}>
                Delete
              </button>
              <button
                type="button"
                onClick={() => router.push(`/admin/quizzes/${quiz.id}/questions`)}
                disabled={loading}
              >
                Questions
              </button>
            </div>
          </form>
        </>
      )}
    </div>
  );
}