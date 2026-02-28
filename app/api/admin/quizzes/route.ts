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

export async function GET() {
  const { data, error } = await supabaseAdmin
    .from("quizzes")
    .select("id,title,group_id,created_at")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ data });
}

export async function POST(req: Request) {
  const body = await req.json();
  const title = String(body.title ?? "").trim();
  const group_id = Number(body.group_id ?? 1);

  if (!title) return NextResponse.json({ error: "title is required" }, { status: 400 });

  const { data, error } = await supabaseAdmin
    .from("quizzes")
    .insert({ title, group_id, created_by: null })
    .select("id,title,group_id,created_at")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ data });
}