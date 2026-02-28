import { supabase } from "../supabase/client";

export type QuizRow = {
  id: string;
  title: string;
  group_id: number;
  created_by: string | null;
  created_at: string;
};

export async function dbListQuizzes() {
  return supabase
    .from("quizzes")
    .select("id,title,group_id,created_by,created_at")
    .order("created_at", { ascending: false });
}

export async function dbCreateQuiz(input: { title: string; group_id: number; created_by?: string | null }) {
  return supabase
    .from("quizzes")
    .insert({
      title: input.title,
      group_id: input.group_id,
      created_by: input.created_by ?? null,
    })
    .select("id,title,group_id,created_by,created_at")
    .single();
}

export async function dbGetQuiz(id: string) {
  return supabase
    .from("quizzes")
    .select("id,title,group_id,created_by,created_at")
    .eq("id", id)
    .single();
}

export async function dbUpdateQuiz(id: string, patch: Partial<{ title: string; group_id: number }>) {
  return supabase
    .from("quizzes")
    .update(patch)
    .eq("id", id)
    .select("id,title,group_id,created_by,created_at")
    .single();
}

export async function dbDeleteQuiz(id: string) {
  return supabase.from("quizzes").delete().eq("id", id);
}