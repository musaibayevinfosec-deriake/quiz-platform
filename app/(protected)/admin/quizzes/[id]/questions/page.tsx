"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";

type QuestionRow = {
  id: string;
  quiz_id: string;
  question_text: string;
  options: string[];
  correct_index: number;
  created_at: string;
};

type DraftQuestion = {
  question_text: string;
  options: string[];
  correct_index: number; // admin seçəcək
};

function normalizeLine(s: string) {
  return s.replace(/\r/g, "").trim();
}

// TXT parser: 1./1) blocks + A./A) lines
function parseQuestionsFromTxt(txt: string): DraftQuestion[] {
  const lines = txt.split("\n").map(normalizeLine);

  const out: DraftQuestion[] = [];
  let curQ: string | null = null;
  let opts: Record<string, string> = {};

  function flush() {
    if (!curQ) return;

    const orderedKeys = ["A", "B", "C", "D", "E", "F"];
    const options = orderedKeys
      .map((k) => opts[k])
      .filter((v) => typeof v === "string" && v.trim().length > 0);

    if (options.length >= 2) {
      out.push({
        question_text: curQ.trim(),
        options,
        correct_index: 0, // default A, admin dəyişəcək
      });
    }

    curQ = null;
    opts = {};
  }

  const qStart = /^\d+\s*[.)]\s*(.+)$/; // "1. text" or "1) text"
  const optLine = /^([A-F])\s*[.)]\s*(.+)$/i; // "A. xxx"

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;

    const mQ = line.match(qStart);
    if (mQ) {
      flush();
      curQ = mQ[1];
      continue;
    }

    const mO = line.match(optLine);
    if (mO && curQ) {
      const key = mO[1].toUpperCase();
      opts[key] = mO[2];
      continue;
    }

    // multi-line question text support:
    if (curQ && !line.match(optLine)) {
      curQ += " " + line;
    }
  }

  flush();
  return out;
}

export default function AdminQuizQuestionsPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const quizId = params?.id;

  const [items, setItems] = useState<QuestionRow[]>([]);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // manual add fields (qalır)
  const [qText, setQText] = useState("");
  const [optA, setOptA] = useState("");
  const [optB, setOptB] = useState("");
  const [optC, setOptC] = useState("");
  const [optD, setOptD] = useState("");
  const [correct, setCorrect] = useState(0);

  // TXT import states
  const [drafts, setDrafts] = useState<DraftQuestion[]>([]);
  const [rawText, setRawText] = useState("");

  async function refresh() {
    if (!quizId) return;
    setLoading(true);
    setMsg("");

    try {
      const res = await fetch(`/api/admin/quizzes/${quizId}/questions`, { cache: "no-store" });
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quizId]);

  async function onAddManual(e: React.FormEvent) {
    e.preventDefault();
    if (!quizId) return;

    setMsg("");

    const question_text = qText.trim();
    const options = [optA, optB, optC, optD].map((x) => x.trim()).filter(Boolean);

    if (!question_text) return setMsg("ERROR: Sual mətni boş ola bilməz");
    if (options.length < 2) return setMsg("ERROR: Minimum 2 option olmalıdır");
    if (correct < 0 || correct >= options.length) return setMsg("ERROR: Correct index option sayına uyğun deyil");

    setLoading(true);

    try {
      const res = await fetch(`/api/admin/quizzes/${quizId}/questions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question_text, options, correct_index: correct }),
      });

      const json = await res.json();
      if (!res.ok) return setMsg("ERROR: " + (json.error ?? "Unknown"));

      setItems((prev) => [...prev, json.data]);
      setQText("");
      setOptA("");
      setOptB("");
      setOptC("");
      setOptD("");
      setCorrect(0);
    } catch (e: any) {
      setMsg("ERROR: " + (e?.message ?? "Unknown"));
    } finally {
      setLoading(false);
    }
  }

  async function onDeleteQuestion(id: string) {
    const ok = confirm("Sual silinsin?");
    if (!ok) return;

    setLoading(true);
    setMsg("");

    try {
      const res = await fetch(`/api/admin/questions/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) return setMsg("ERROR: " + (json.error ?? "Unknown"));
      setItems((prev) => prev.filter((x) => x.id !== id));
    } catch (e: any) {
      setMsg("ERROR: " + (e?.message ?? "Unknown"));
    } finally {
      setLoading(false);
    }
  }

  // ===== TXT import handlers =====
  async function onTxtFile(file: File | null) {
    if (!file) return;
    const text = await file.text();
    setRawText(text);

    const parsed = parseQuestionsFromTxt(text);
    setDrafts(parsed);

    if (parsed.length === 0) setMsg("ERROR: Heç bir sual tapılmadı. Formatı yoxla.");
    else setMsg(`✅ ${parsed.length} sual parse olundu. İndi correct variantları seç.`);
  }

  function updateDraftCorrect(i: number, correct_index: number) {
    setDrafts((prev) => prev.map((d, idx) => (idx === i ? { ...d, correct_index } : d)));
  }

  const canBulkSave = useMemo(() => drafts.length > 0 && !loading && !!quizId, [drafts.length, loading, quizId]);

  async function onBulkSave() {
    if (!quizId) return;
    if (drafts.length === 0) return;

    // quick validation
    for (const d of drafts) {
      if (!d.question_text?.trim()) return setMsg("ERROR: boş sual var");
      if (!Array.isArray(d.options) || d.options.length < 2) return setMsg("ERROR: options problem");
      if (d.correct_index < 0 || d.correct_index >= d.options.length) return setMsg("ERROR: correct_index problem");
    }

    setLoading(true);
    setMsg("");

    try {
      const res = await fetch(`/api/admin/quizzes/${quizId}/questions/bulk`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questions: drafts }),
      });

      const json = await res.json();
      if (!res.ok) return setMsg("ERROR: " + (json.error ?? "Unknown"));

      setMsg(`✅ Bulk save: ${json.data?.length ?? 0} sual əlavə olundu`);
      setDrafts([]);
      setRawText("");
      await refresh();
    } catch (e: any) {
      setMsg("ERROR: " + (e?.message ?? "Unknown"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1>Admin • Questions</h1>

      <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
        <button onClick={() => router.push(`/admin/quizzes/${quizId}`)} disabled={!quizId}>
          Back to Quiz
        </button>
        <button onClick={refresh} disabled={loading || !quizId}>
          Refresh
        </button>
      </div>

      {loading ? <p>Loading...</p> : null}
      {msg ? <p style={{ color: "salmon" }}>{msg}</p> : null}

      {/* ===== TXT IMPORT ===== */}
      <hr style={{ margin: "18px 0" }} />
      <h2>Import from .txt</h2>

      <div style={{ display: "grid", gap: 10, maxWidth: 900 }}>
        <input
          type="file"
          accept=".txt,text/plain"
          onChange={(e) => onTxtFile(e.target.files?.[0] ?? null)}
        />

        {rawText ? (
          <details>
            <summary>TXT preview (click)</summary>
            <pre style={{ whiteSpace: "pre-wrap", border: "1px solid #333", padding: 10 }}>
              {rawText.slice(0, 4000)}
              {rawText.length > 4000 ? "\n...\n(too long)" : ""}
            </pre>
          </details>
        ) : null}

        {drafts.length > 0 ? (
          <div style={{ border: "1px solid #333", padding: 12 }}>
            <p>
              <b>Parsed questions:</b> {drafts.length} (correct seç → sonra Bulk Save)
            </p>

            <div style={{ display: "grid", gap: 14 }}>
              {drafts.slice(0, 25).map((d, i) => (
                <div key={i} style={{ border: "1px solid #222", padding: 10 }}>
                  <div style={{ marginBottom: 6 }}>
                    <b>{i + 1}.</b> {d.question_text}
                  </div>

                  <div style={{ display: "grid", gap: 6 }}>
                    {d.options.map((opt, idx) => (
                      <label key={idx} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        <input
                          type="radio"
                          name={`correct-${i}`}
                          checked={d.correct_index === idx}
                          onChange={() => updateDraftCorrect(i, idx)}
                        />
                        <span>{String.fromCharCode(65 + idx)}. {opt}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {drafts.length > 25 ? (
              <p style={{ opacity: 0.8 }}>
                Preview yalnız ilk 25 sualı göstərir. Bulk Save hamısını yazacaq.
              </p>
            ) : null}

            <button onClick={onBulkSave} disabled={!canBulkSave} style={{ marginTop: 10 }}>
              Bulk Save to DB
            </button>
          </div>
        ) : null}
      </div>

      {/* ===== MANUAL ADD (qala bilər) ===== */}
      <hr style={{ margin: "18px 0" }} />
      <h2>Add question (manual)</h2>

      <form onSubmit={onAddManual} style={{ display: "grid", gap: 8, maxWidth: 720 }}>
        <input placeholder="Question text" value={qText} onChange={(e) => setQText(e.target.value)} />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <input placeholder="Option A" value={optA} onChange={(e) => setOptA(e.target.value)} />
          <input placeholder="Option B" value={optB} onChange={(e) => setOptB(e.target.value)} />
          <input placeholder="Option C (optional)" value={optC} onChange={(e) => setOptC(e.target.value)} />
          <input placeholder="Option D (optional)" value={optD} onChange={(e) => setOptD(e.target.value)} />
        </div>

        <label>
          Correct option index (0=A,1=B,2=C,3=D):
          <input type="number" min={0} max={3} value={correct} onChange={(e) => setCorrect(Number(e.target.value))} />
        </label>

        <button type="submit" disabled={loading || !quizId}>
          Add question
        </button>
      </form>

      <hr style={{ margin: "18px 0" }} />

      <h2>Questions list</h2>
      <ol>
        {items.map((q) => (
          <li key={q.id} style={{ marginBottom: 10 }}>
            <div><b>{q.question_text}</b></div>
            <ul>
              {(q.options ?? []).map((opt, idx) => (
                <li key={idx}>{idx === q.correct_index ? "✅ " : ""}{opt}</li>
              ))}
            </ul>
            <button onClick={() => onDeleteQuestion(q.id)} disabled={loading}>
              Delete
            </button>
          </li>
        ))}
      </ol>

      {items.length === 0 ? <p>Hələ sual yoxdur.</p> : null}
    </div>
  );
}