import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabaseAdmin = createClient(url, serviceKey, {
  auth: { persistSession: false },
  global: { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` } },
});

async function getId(context: any): Promise<string> {
  const p = await context?.params; // səndə params Promise olur
  return typeof p?.id === "string" ? p.id : "";
}

export async function GET(req: Request, context: any) {
  const id = await getId(context);
  if (!id) return NextResponse.json({ error: "Missing quiz id" }, { status: 400 });

  const { searchParams } = new URL(req.url);
  const group = Number(searchParams.get("group") ?? "0");
  if (!group) return NextResponse.json({ error: "Missing group" }, { status: 400 });

  const quizRes = await supabaseAdmin
    .from("quizzes")
    .select("id,title,group_id,created_at")
    .eq("id", id)
    .single();

  if (quizRes.error) return NextResponse.json({ error: quizRes.error.message }, { status: 400 });
  if (quizRes.data.group_id !== group) {
    return NextResponse.json({ error: "Forbidden (group mismatch)" }, { status: 403 });
  }

  const qRes = await supabaseAdmin
    .from("questions")
    .select("id,quiz_id,question_text,options,created_at") // correct_index user-ə göstərmirik
    .eq("quiz_id", id)
    .order("created_at", { ascending: true });

  if (qRes.error) return NextResponse.json({ error: qRes.error.message }, { status: 400 });

  return NextResponse.json({ quiz: quizRes.data, questions: qRes.data ?? [] });
}