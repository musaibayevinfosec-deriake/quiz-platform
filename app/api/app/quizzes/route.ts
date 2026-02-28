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
  const group = Number(searchParams.get("group") ?? "0");

  if (!group) return NextResponse.json({ error: "Missing group" }, { status: 400 });

  const { data, error } = await supabaseAdmin
    .from("quizzes")
    .select("id,title,group_id,created_at")
    .eq("group_id", group)
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ data });
}