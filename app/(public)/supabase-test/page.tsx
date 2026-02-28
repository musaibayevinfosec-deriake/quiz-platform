"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

export default function SupabaseTestPage() {
  const [msg, setMsg] = useState("Testing...");

  useEffect(() => {
    async function run() {
      const { data, error } = await supabase.from("quizzes").select("id").limit(1);

      if (error) {
        setMsg("ERROR: " + error.message);
        return;
      }

      setMsg("OK ✅ Connected. quizzes rows: " + (data?.length ?? 0));
    }

    run();
  }, []);

  return (
    <div style={{ padding: 24 }}>
      <h1>Supabase Connection Test</h1>
      <p>{msg}</p>
      <p style={{ opacity: 0.8 }}>
        Bu səhifəni sonra siləcəyik.
      </p>
    </div>
  );
}

