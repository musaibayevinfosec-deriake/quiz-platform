import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabaseAdmin = createClient(url, serviceKey, {
  auth: { persistSession: false },
  global: { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` } },
});

export async function GET() {
  const { data, error } = await supabaseAdmin
    .from("access_codes")
    .select("id,code,role,group_id,max_usage,usage_count,expires_at,is_active,created_at")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ data });
}

export async function POST(req: Request) {
  const body = await req.json();

  const code = String(body.code ?? "").trim();
  const role = String(body.role ?? "").trim();
  const group_id = body.group_id === null || body.group_id === undefined ? null : Number(body.group_id);
  const max_usage = Number(body.max_usage ?? 1);
  const expires_at = body.expires_at ? String(body.expires_at) : null;

  if (!code) return NextResponse.json({ error: "code required" }, { status: 400 });
  if (role !== "admin" && role !== "user") return NextResponse.json({ error: "role invalid" }, { status: 400 });
  if (role === "user" && !group_id) return NextResponse.json({ error: "group_id required for user" }, { status: 400 });

  const { data, error } = await supabaseAdmin
    .from("access_codes")
    .insert({
      code,
      role,
      group_id: role === "user" ? group_id : null,
      max_usage,
      expires_at,
      is_active: true,
    })
    .select("id,code,role,group_id,max_usage,usage_count,expires_at,is_active,created_at")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ data });
}