import { DEFAULT_QUIZZES, Quiz as QuizType } from "./mockQuizzes";
const quizzes: QuizType[] = [];

const KEY = "quizzes";

export function loadQuizzes(): Quiz[] {
  if (typeof window === "undefined") return DEFAULT_QUIZZES;

  const raw = localStorage.getItem(KEY);
  if (!raw) {
    localStorage.setItem(KEY, JSON.stringify(DEFAULT_QUIZZES));
    return DEFAULT_QUIZZES;
  }

  try {
    const parsed = JSON.parse(raw) as Quiz[];
    return Array.isArray(parsed) ? parsed : DEFAULT_QUIZZES;
  } catch {
    localStorage.setItem(KEY, JSON.stringify(DEFAULT_QUIZZES));
    return DEFAULT_QUIZZES;
  }
}

export function saveQuizzes(quizzes: Quiz[]) {
  localStorage.setItem(KEY, JSON.stringify(quizzes));
}

export function addQuiz(input: { title: string; group: number; questionCount: number }): Quiz {
  const quizzes = loadQuizzes();
  const newQuiz: Quiz = {
    id: crypto.randomUUID(),
    title: input.title,
    group: input.group,
    questionCount: input.questionCount,
    createdAt: new Date().toISOString(),
  };
  const next = [newQuiz, ...quizzes];
  saveQuizzes(next);
  return newQuiz;
}

import type { Quiz } from "./mockQuizzes";

export function getQuizById(id: string): Quiz | null {
  const quizzes = loadQuizzes();
  return quizzes.find((q) => q.id === id) ?? null;
}

export function updateQuiz(id: string, patch: Partial<Pick<Quiz, "title" | "group" | "questionCount">>) {
  const quizzes = loadQuizzes();
  const next = quizzes.map((q) => (q.id === id ? { ...q, ...patch } : q));
  saveQuizzes(next);
  return next.find((q) => q.id === id) ?? null;
}

export function deleteQuiz(id: string) {
  const quizzes = loadQuizzes();
  const next = quizzes.filter((q) => q.id !== id);
  saveQuizzes(next);
  return true;
}
