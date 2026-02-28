import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL");
if (!serviceKey) throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY");

const supabaseAdmin = createClient(url, serviceKey, {
  auth: { persistSession: false },
  global: { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` } },
});

async function getQuizId(context: any): Promise<string> {
  const p = await context?.params;
  const id = p?.id;
  return typeof id === "string" ? id : "";
}

export async function POST(req: Request, context: any) {
  const quizId = await getQuizId(context);
  if (!quizId) return NextResponse.json({ error: "Missing quiz id" }, { status: 400 });

  const body = await req.json();
  const questions = body?.questions;

  if (!Array.isArray(questions) || questions.length === 0) {
    return NextResponse.json({ error: "questions array is required" }, { status: 400 });
  }

  // validate minimal shape
  const rows = questions.map((q: any) => ({
    quiz_id: quizId,
    question_text: String(q.question_text ?? "").trim(),
    options: q.options,
    correct_index: Number(q.correct_index),
  }));

  for (const r of rows) {
    if (!r.question_text) return NextResponse.json({ error: "Empty question_text" }, { status: 400 });
    if (!Array.isArray(r.options) || r.options.length < 2) return NextResponse.json({ error: "Invalid options" }, { status: 400 });
    if (!Number.isInteger(r.correct_index) || r.correct_index < 0 || r.correct_index >= r.options.length) {
      return NextResponse.json({ error: "Invalid correct_index" }, { status: 400 });
    }
  }

  const { data, error } = await supabaseAdmin
    .from("questions")
    .insert(rows)
    .select("id,quiz_id,question_text,options,correct_index,created_at");

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ data });
}