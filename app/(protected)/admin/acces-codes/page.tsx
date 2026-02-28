"use client";

import { useEffect, useState } from "react";

type Row = {
  id: string;
  code: string;
  role: "admin" | "user";
  group_id: number | null;
  max_usage: number;
  usage_count: number;
  expires_at: string | null;
  is_active: boolean;
  created_at: string;
};

export default function AdminAccessCodesPage() {
  const [items, setItems] = useState<Row[]>([]);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const [code, setCode] = useState("");
  const [role, setRole] = useState<"admin" | "user">("user");
  const [groupId, setGroupId] = useState<number>(1);
  const [maxUsage, setMaxUsage] = useState<number>(1);
  const [expiresAt, setExpiresAt] = useState<string>(""); // ISO optional

  async function refresh() {
    setLoading(true);
    setMsg("");
    try {
      const res = await fetch("/api/admin/access-codes", { cache: "no-store" });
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
    refresh();
  }, []);

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");

    const payload: any = {
      code: code.trim(),
      role,
      max_usage: Number(maxUsage),
      expires_at: expiresAt.trim() ? expiresAt.trim() : null,
      group_id: role === "user" ? Number(groupId) : null,
    };

    if (!payload.code) return setMsg("ERROR: code boş ola bilməz");

    setLoading(true);
    try {
      const res = await fetch("/api/admin/access-codes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok) return setMsg("ERROR: " + (json.error ?? "Unknown"));

      setCode("");
      setExpiresAt("");
      setItems((prev) => [json.data, ...prev]);
    } catch (e: any) {
      setMsg("ERROR: " + (e?.message ?? "Unknown"));
    } finally {
      setLoading(false);
    }
  }

  async function toggle(row: Row) {
    setLoading(true);
    setMsg("");
    try {
      const res = await fetch(`/api/admin/access-codes/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !row.is_active }),
      });
      const json = await res.json();
      if (!res.ok) return setMsg("ERROR: " + (json.error ?? "Unknown"));
      setItems((prev) => prev.map((x) => (x.id === row.id ? json.data : x)));
    } catch (e: any) {
      setMsg("ERROR: " + (e?.message ?? "Unknown"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1>Admin • Access Codes</h1>
      {msg ? <p style={{ color: "salmon" }}>{msg}</p> : null}

      <form onSubmit={onCreate} style={{ display: "grid", gap: 8, maxWidth: 520 }}>
        <input placeholder="CODE (məs: G1-ABCD)" value={code} onChange={(e) => setCode(e.target.value)} />

        <label>
          Role:
          <select value={role} onChange={(e) => setRole(e.target.value as any)}>
            <option value="user">user</option>
            <option value="admin">admin</option>
          </select>
        </label>

        {role === "user" ? (
          <label>
            group_id:
            <input type="number" min={1} value={groupId} onChange={(e) => setGroupId(Number(e.target.value))} />
          </label>
        ) : null}

        <label>
          max_usage:
          <input type="number" min={1} value={maxUsage} onChange={(e) => setMaxUsage(Number(e.target.value))} />
        </label>

        <label>
          expires_at (optional ISO, məs: 2026-03-31T23:59:59Z)
          <input value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} />
        </label>

        <button type="submit" disabled={loading}>Create</button>
        <button type="button" onClick={refresh} disabled={loading}>Refresh</button>
      </form>

      <hr style={{ margin: "18px 0" }} />

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th align="left">Code</th>
            <th align="left">Role</th>
            <th align="left">Group</th>
            <th align="left">Usage</th>
            <th align="left">Expires</th>
            <th align="left">Active</th>
            <th align="left">Action</th>
          </tr>
        </thead>
        <tbody>
          {items.map((r) => (
            <tr key={r.id} style={{ borderTop: "1px solid #222" }}>
              <td><b>{r.code}</b></td>
              <td>{r.role}</td>
              <td>{r.group_id ?? "-"}</td>
              <td>{r.usage_count}/{r.max_usage}</td>
              <td>{r.expires_at ?? "-"}</td>
              <td>{r.is_active ? "✅" : "❌"}</td>
              <td>
                <button onClick={() => toggle(r)} disabled={loading}>
                  {r.is_active ? "Disable" : "Enable"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {items.length === 0 ? <p>Hələ code yoxdur.</p> : null}
    </div>
  );
}