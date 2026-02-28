"use client";

import { useEffect, useState } from "react";

type QuizRow = {
  id: string; // uuid
  title: string;
  group_id: number;
  created_at: string;
};

export default function AdminQuizzesPage() {
  const [items, setItems] = useState<QuizRow[]>([]);
  const [title, setTitle] = useState("");
  const [groupId, setGroupId] = useState(1);
  const [questionCount, setQuestionCount] = useState(10);
  const [msg, setMsg] = useState<string>("");
  const [loading, setLoading] = useState(false);

  async function refresh() {
    setLoading(true);
    setMsg("");

    try {
      const res = await fetch("/api/admin/quizzes", { cache: "no-store" });
      const json = await res.json();

      if (!res.ok) {
        setMsg("ERROR: " + (json.error ?? "Unknown error"));
        return;
      }

      setItems(json.data ?? []);
    } catch (e: any) {
      setMsg("ERROR: " + (e?.message ?? "Unknown error"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");

    const t = title.trim();
    if (!t) {
      setMsg("ERROR: title boş ola bilməz");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/admin/quizzes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: t, group_id: Number(groupId) }),
      });

      const json = await res.json();

      if (!res.ok) {
        setMsg("ERROR: " + (json.error ?? "Unknown error"));
        return;
      }

      setTitle("");
      setQuestionCount(10);
      setItems((prev) => [json.data, ...prev]);
    } catch (e: any) {
      setMsg("ERROR: " + (e?.message ?? "Unknown error"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1>Admin • Quizzes</h1>

      {loading ? <p>Loading...</p> : null}
      {msg ? <p style={{ color: "salmon" }}>{msg}</p> : null}

      <form onSubmit={onCreate} style={{ display: "grid", gap: 8, maxWidth: 420 }}>
        <input
          placeholder="Quiz title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <input
            type="number"
            min={1}
            value={groupId}
            onChange={(e) => setGroupId(Number(e.target.value))}
            placeholder="Group"
          />
          <input
            type="number"
            min={1}
            value={questionCount}
            onChange={(e) => setQuestionCount(Number(e.target.value))}
            placeholder="Question count (demo)"
          />
        </div>

        <button type="submit" disabled={loading}>
          Create quiz
        </button>

        <button type="button" onClick={refresh} disabled={loading}>
          Refresh
        </button>
      </form>

      <hr style={{ margin: "18px 0" }} />

      <h2>All quizzes</h2>
      <ul>
        {items.map((q) => (
          <li key={q.id}>
            <a href={`/admin/quizzes/${q.id}`}>
              <b>{q.title}</b>
            </a>{" "}
            — group {q.group_id}
          </li>
        ))}
      </ul>
    </div>
  );
}