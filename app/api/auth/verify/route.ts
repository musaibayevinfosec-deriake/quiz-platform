import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabaseAdmin = createClient(url, serviceKey, {
  auth: { persistSession: false },
  global: { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` } },
});

export async function POST(req: Request) {
  const body = await req.json();
  const name = String(body.name ?? "").trim();
  const code = String(body.code ?? "").trim();

  if (!name) return NextResponse.json({ error: "name required" }, { status: 400 });
  if (!code) return NextResponse.json({ error: "code required" }, { status: 400 });

  const { data, error } = await supabaseAdmin
    .from("access_codes")
    .select("id,code,role,group_id,max_usage,usage_count,expires_at,is_active,allowed_name")
    .eq("code", code)
    .single();

  if (error || !data) return NextResponse.json({ error: "Invalid code" }, { status: 401 });

  if (!data.is_active) return NextResponse.json({ error: "Code disabled" }, { status: 403 });
  if (data.expires_at && new Date(data.expires_at).getTime() < Date.now()) {
    return NextResponse.json({ error: "Code expired" }, { status: 403 });
  }
  if (data.usage_count >= data.max_usage) {
    return NextResponse.json({ error: "Code usage limit reached" }, { status: 403 });
  }
  // name check (case-insensitive, trim)
const allowed = String(data.allowed_name ?? "").trim();

  if (!allowed) {
    return NextResponse.json({ error: "Code is not assigned to a name" }, { status: 403 });
}

  if (allowed.toLowerCase() !== name.toLowerCase()) {
    return NextResponse.json({ error: "Invalid name or code" }, { status: 401 });
}

  // user role üçün group_id məcburi olsun
  if (data.role === "user" && (data.group_id === null || data.group_id === undefined)) {
    return NextResponse.json({ error: "Code missing group_id" }, { status: 500 });
  }

  // usage_count artır (atomik)
  const upd = await supabaseAdmin
    .from("access_codes")
    .update({ usage_count: data.usage_count + 1 })
    .eq("id", data.id);

  if (upd.error) return NextResponse.json({ error: upd.error.message }, { status: 400 });

  return NextResponse.json({
    ok: true,
    user: {
      name,
      role: data.role,
      group_id: data.role === "user" ? data.group_id : null,
      code, // istəsən qaytarmaya da bilərik
    },
  });
}