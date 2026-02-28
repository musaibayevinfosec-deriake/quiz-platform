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

async function getId(context: any): Promise<string> {
  // Next 16/Turbopack-də params Promise ola bilər
  const p = await context?.params;
  const id = p?.id;
  return typeof id === "string" ? id : "";
}

export async function GET(_: Request, context: any) {
  const id = await getId(context);
  if (!id) return NextResponse.json({ error: "Missing quiz id" }, { status: 400 });

  const { data, error } = await supabaseAdmin
    .from("quizzes")
    .select("id,title,group_id,created_at")
    .eq("id", id)
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ data });
}

export async function PATCH(req: Request, context: any) {
  const id = await getId(context);
  if (!id) return NextResponse.json({ error: "Missing quiz id" }, { status: 400 });

  const body = await req.json();
  const patch: any = {};
  if (body.title !== undefined) patch.title = String(body.title).trim();
  if (body.group_id !== undefined) patch.group_id = Number(body.group_id);

  const { data, error } = await supabaseAdmin
    .from("quizzes")
    .update(patch)
    .eq("id", id)
    .select("id,title,group_id,created_at")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ data });
}

export async function DELETE(_: Request, context: any) {
  const id = await getId(context);
  if (!id) return NextResponse.json({ error: "Missing quiz id" }, { status: 400 });

  const { error } = await supabaseAdmin.from("quizzes").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  return NextResponse.json({ ok: true });
}