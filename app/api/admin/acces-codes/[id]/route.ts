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
  return typeof p?.id === "string" ? p.id : "";
}

export async function PATCH(req: Request, context: any) {
  const id = await getId(context);
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const body = await req.json();
  const is_active = Boolean(body.is_active);

  const { data, error } = await supabaseAdmin
    .from("access_codes")
    .update({ is_active })
    .eq("id", id)
    .select("id,code,role,group_id,max_usage,usage_count,expires_at,is_active,created_at")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ data });
}