import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabaseAdmin = createClient(url, serviceKey, {
  auth: { persistSession: false },
  global: { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` } },
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const quizId = searchParams.get("quizId"); // optional filter

  let q = supabaseAdmin
    .from("attempts")
    .select("id,quiz_id,user_name,group_id,score,total,created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  if (quizId) q = q.eq("quiz_id", quizId);

  const { data, error } = await q;
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  // quiz title-ları ayrıca çəkib map edirik (sadə, performans üçün limit var)
  const quizIds = Array.from(new Set((data ?? []).map((a: any) => a.quiz_id).filter(Boolean)));
  let quizMap = new Map<string, string>();

  if (quizIds.length) {
    const q2 = await supabaseAdmin
      .from("quizzes")
      .select("id,title")
      .in("id", quizIds);

    if (!q2.error) {
      (q2.data ?? []).forEach((r: any) => quizMap.set(r.id, r.title));
    }
  }

  const rows = (data ?? []).map((a: any) => ({
    ...a,
    quiz_title: quizMap.get(a.quiz_id) ?? "(unknown quiz)",
  }));

  return NextResponse.json({ data: rows });
}