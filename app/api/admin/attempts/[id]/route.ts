import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabaseAdmin = createClient(url, serviceKey, {
  auth: { persistSession: false },
  global: { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` } },
});

async function getId(context: any): Promise<string> {
  const p = await context?.params;
  const id = p?.id;
  return typeof id === "string" ? id : "";
}

export async function GET(_: Request, context: any) {
  const attemptId = await getId(context);
  if (!attemptId) return NextResponse.json({ error: "Missing attempt id" }, { status: 400 });

  const attRes = await supabaseAdmin
    .from("attempts")
    .select("id,quiz_id,user_name,group_id,score,total,created_at")
    .eq("id", attemptId)
    .single();

  if (attRes.error) return NextResponse.json({ error: attRes.error.message }, { status: 400 });

  const ansRes = await supabaseAdmin
    .from("attempt_answers")
    .select("id,attempt_id,question_id,selected_index,is_correct,created_at")
    .eq("attempt_id", attemptId)
    .order("created_at", { ascending: true });

  if (ansRes.error) return NextResponse.json({ error: ansRes.error.message }, { status: 400 });

  const questionIds = Array.from(new Set((ansRes.data ?? []).map((x: any) => x.question_id)));

  // sual mətni + options + correct_index (admin görsün deyə)
  const qRes = questionIds.length
    ? await supabaseAdmin
        .from("questions")
        .select("id,question_text,options,correct_index")
        .in("id", questionIds)
    : { data: [], error: null as any };

  if (qRes.error) return NextResponse.json({ error: qRes.error.message }, { status: 400 });

  const qMap = new Map<string, any>();
  (qRes.data ?? []).forEach((q: any) => qMap.set(q.id, q));

  const answers = (ansRes.data ?? []).map((a: any) => ({
    ...a,
    question: qMap.get(a.question_id) ?? null,
  }));

  // quiz title
  const quizRes = await supabaseAdmin
    .from("quizzes")
    .select("id,title,group_id")
    .eq("id", attRes.data.quiz_id)
    .single();

  return NextResponse.json({
    attempt: attRes.data,
    quiz: quizRes.error ? null : quizRes.data,
    answers,
  });
}