import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabaseAdmin = createClient(url, serviceKey, {
  auth: { persistSession: false },
  global: { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` } },
});

export async function POST(req: Request) {
  const body = await req.json();

  const quiz_id = String(body.quiz_id ?? "");
  const user_name = String(body.user_name ?? "").trim();
  const group_id = Number(body.group_id ?? 0);
  const answers = body.answers as Array<{ question_id: string; selected_index: number }>;

  if (!quiz_id) return NextResponse.json({ error: "quiz_id required" }, { status: 400 });
  if (!user_name) return NextResponse.json({ error: "user_name required" }, { status: 400 });
  if (!group_id) return NextResponse.json({ error: "group_id required" }, { status: 400 });
  if (!Array.isArray(answers) || answers.length === 0) {
    return NextResponse.json({ error: "answers required" }, { status: 400 });
  }

  // quiz group check
  const quizRes = await supabaseAdmin.from("quizzes").select("id,group_id").eq("id", quiz_id).single();
  if (quizRes.error) return NextResponse.json({ error: quizRes.error.message }, { status: 400 });
  if (quizRes.data.group_id !== group_id) {
    return NextResponse.json({ error: "Forbidden (group mismatch)" }, { status: 403 });
  }

  // correct_index-ləri serverdə götürürük
  const qRes = await supabaseAdmin
    .from("questions")
    .select("id,correct_index")
    .eq("quiz_id", quiz_id);

  if (qRes.error) return NextResponse.json({ error: qRes.error.message }, { status: 400 });

  const correctMap = new Map<string, number>();
  (qRes.data ?? []).forEach((q: any) => correctMap.set(q.id, q.correct_index));

  let score = 0;
  const total = correctMap.size;

  const answerRows = answers
    .filter((a) => correctMap.has(a.question_id))
    .map((a) => {
      const correct_index = correctMap.get(a.question_id)!;
      const is_correct = Number(a.selected_index) === Number(correct_index);
      if (is_correct) score += 1;

      return {
        question_id: a.question_id,
        selected_index: Number(a.selected_index),
        is_correct,
      };
    });

  // attempt insert
  const attRes = await supabaseAdmin
    .from("attempts")
    .insert({ quiz_id, user_name, group_id, score, total })
    .select("id,quiz_id,user_name,group_id,score,total,created_at")
    .single();

  if (attRes.error) return NextResponse.json({ error: attRes.error.message }, { status: 400 });

  // attempt_answers insert
  const attempt_id = attRes.data.id;
  const rows = answerRows.map((r) => ({ attempt_id, ...r }));

  const aaRes = await supabaseAdmin
    .from("attempt_answers")
    .insert(rows)
    .select("id,attempt_id,question_id,selected_index,is_correct");

  if (aaRes.error) return NextResponse.json({ error: aaRes.error.message }, { status: 400 });

  return NextResponse.json({ attempt: attRes.data, answers: aaRes.data ?? [] });
}