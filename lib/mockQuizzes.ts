export type Quiz = {
  id: string;
  title: string;
  group: number; // 1,2,3...
  questionCount: number;
  createdAt: string; // ISO
};

export const DEFAULT_QUIZZES: Quiz[] = [
  { id: "q1", title: "Excel Basics", group: 1, questionCount: 10, createdAt: "2026-02-01T10:00:00Z" },
  { id: "q2", title: "SQL Intro", group: 1, questionCount: 8, createdAt: "2026-02-05T10:00:00Z" },
  { id: "q3", title: "Power BI Dashboards", group: 2, questionCount: 12, createdAt: "2026-02-10T10:00:00Z" },
  { id: "q4", title: "Python Pandas", group: 3, questionCount: 9, createdAt: "2026-02-12T10:00:00Z" },
];