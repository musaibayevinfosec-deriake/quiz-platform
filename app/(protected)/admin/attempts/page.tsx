"use client";

import { useEffect, useState } from "react";

type AttemptRow = {
  id: string;
  quiz_id: string;
  quiz_title: string;
  user_name: string;
  group_id: number;
  score: number;
  total: number;
  created_at: string;
};

export default function AdminAttemptsPage() {
  const [items, setItems] = useState<AttemptRow[]>([]);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function load() {
    setLoading(true);
    setMsg("");
    try {
      const res = await fetch("/api/admin/attempts", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) return setMsg("ERROR: " + (json.error ?? "Unknown"));
      setItems(json.data ?? []);
    } catch (e: any) {
      setMsg("ERROR: " + (e?.message ?? "Unknown"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div>
      <h1>Admin • Attempts</h1>

      {loading ? <p>Loading...</p> : null}
      {msg ? <p style={{ color: "salmon" }}>{msg}</p> : null}

      <button onClick={load} disabled={loading}>Refresh</button>

      <hr style={{ margin: "18px 0" }} />

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th align="left">Time</th>
            <th align="left">User</th>
            <th align="left">Group</th>
            <th align="left">Quiz</th>
            <th align="left">Score</th>
            <th align="left">Open</th>
          </tr>
        </thead>
        <tbody>
          {items.map((a) => (
            <tr key={a.id} style={{ borderTop: "1px solid #222" }}>
              <td>{a.created_at}</td>
              <td>{a.user_name}</td>
              <td>{a.group_id}</td>
              <td>{a.quiz_title}</td>
              <td>
                <b>{a.score}</b> / {a.total}
              </td>
              <td>
                <a href={`/admin/attempts/${a.id}`}>Detail</a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {items.length === 0 ? <p>Hələ attempt yoxdur.</p> : null}
    </div>
  );
}