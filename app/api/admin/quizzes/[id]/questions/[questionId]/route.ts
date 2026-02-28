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

async function getQuestionId(context: any): Promise<string> {
  const p = await context?.params;
  const id = p?.questionId;
  return typeof id === "string" ? id : "";
}

export async function DELETE(_: Request, context: any) {
  const questionId = await getQuestionId(context);
  if (!questionId) return NextResponse.json({ error: "Missing questionId" }, { status: 400 });

  const { error } = await supabaseAdmin.from("questions").delete().eq("id", questionId);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  return NextResponse.json({ ok: true });
}