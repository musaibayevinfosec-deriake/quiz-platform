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
  const p = await context?.params; // params Promise ola bilər
  const id = p?.id;
  return typeof id === "string" ? id : "";
}

export async function GET(_: Request, context: any) {
  const quizId = await getQuizId(context);
  if (!quizId) return NextResponse.json({ error: "Missing quiz id" }, { status: 400 });

  const { data, error } = await supabaseAdmin
    .from("questions")
    .select("id,quiz_id,question_text,options,correct_index,created_at")
    .eq("quiz_id", quizId)
    .order("created_at", { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ data });
}

export async function POST(req: Request, context: any) {
  const quizId = await getQuizId(context);
  if (!quizId) return NextResponse.json({ error: "Missing quiz id" }, { status: 400 });

  const body = await req.json();
  const question_text = String(body.question_text ?? "").trim();
  const options = body.options;
  const correct_index = Number(body.correct_index);

  if (!question_text) return NextResponse.json({ error: "question_text is required" }, { status: 400 });
  if (!Array.isArray(options) || options.length < 2)
    return NextResponse.json({ error: "options must be an array (min 2)" }, { status: 400 });
  if (!Number.isInteger(correct_index) || correct_index < 0 || correct_index >= options.length)
    return NextResponse.json({ error: "correct_index invalid" }, { status: 400 });

  const { data, error } = await supabaseAdmin
    .from("questions")
    .insert({
      quiz_id: quizId,
      question_text,
      options,
      correct_index,
    })
    .select("id,quiz_id,question_text,options,correct_index,created_at")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ data });
}