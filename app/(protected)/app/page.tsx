"use client";

import { useEffect, useMemo, useState } from "react";

type QuizRow = { id: string; title: string; group_id: number; created_at: string };

export default function UserDashboardPage() {
  const [group, setGroup] = useState<number>(0);
  const [name, setName] = useState<string>("");
  const [items, setItems] = useState<QuizRow[]>([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const g = Number(localStorage.getItem("group") ?? "0");
    const n = localStorage.getItem("name") ?? "";
    setGroup(g);
    setName(n);

    async function load() {
      if (!g) return setMsg("ERROR: group yoxdur (login logic group set etməlidir)");
      const res = await fetch(`/api/app/quizzes?group=${g}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) return setMsg("ERROR: " + (json.error ?? "Unknown"));
      setItems(json.data ?? []);
    }

    load();
  }, []);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  }, []);

  // Backend-də bu field-lar yoxdursa, hələlik UI placeholder:
  const totalQuizzes = items.length;
  const completed = 0;
  const averageScore = 0;
  const dayStreak = 0;

  return (
    <div className="dashMain">
      <header className="topHeader">
        <div className="helloLine">
          <span className="spark" aria-hidden>✦</span>
          <span>{greeting}</span>
        </div>

        <h1 className="helloTitle">
          Hi, <span className="userHighlight">{name || "User"}</span>!
        </h1>

        <p className="helloSub">
          Ready to continue your learning journey? Here's your progress overview.
        </p>
      </header>

      {msg ? <p className="errorBox">{msg}</p> : null}

      <section className="statsGrid">
        <div className="statCard">
          <div className="statIcon purple" aria-hidden>📖</div>
          <div className="statValue">{totalQuizzes}</div>
          <div className="statLabel">Total Quizzes</div>
        </div>

        <div className="statCard">
          <div className="statIcon green" aria-hidden>◎</div>
          <div className="statValue">{completed}</div>
          <div className="statLabel">Completed</div>
          <div className="statHint">completion rate</div>
        </div>

        <div className="statCard">
          <div className="statRow">
            <div className="statIcon amber" aria-hidden>↗</div>
            <div className="badgeUp">+12%</div>
          </div>
          <div className="statValue">{averageScore}%</div>
          <div className="statLabel">Average Score</div>
        </div>

        <div className="statCard">
          <div className="statIcon gray" aria-hidden>🏆</div>
          <div className="statValue">{dayStreak}</div>
          <div className="statLabel">Day Streak</div>
          <div className="statHint">Keep it going!</div>
        </div>
      </section>

      <section className="panel">
        <div className="panelHead">
          <div>
            <div className="panelTitle">Your quizzes</div>
            <div className="panelSub">Browse and continue your learning</div>
          </div>

          <button className="primaryBtn" type="button">
            <span aria-hidden>＋</span> New Quiz
          </button>
        </div>

        <div className="panelTools">
          <div className="searchBox">
            <span className="searchIcon" aria-hidden>⌕</span>
            <input className="searchInput" placeholder="Search quizzes..." />
          </div>

          <div className="chips">
            <button className="chip active">All</button>
            <button className="chip">Completed</button>
            <button className="chip">In Progress</button>
            <button className="chip">Not Started</button>
          </div>
        </div>

        <div className="quizList">
          {items.map((q) => (
            <a className="quizItem" key={q.id} href={`/app/quiz/${q.id}`}>
              <div className="quizLeft">
                <div className="quizBadge">{(q.title?.[0] ?? "Q").toUpperCase()}</div>
                <div className="quizText">
                  <div className="quizTitle">{q.title}</div>
                  <div className="quizMeta">Group {q.group_id}</div>
                </div>
              </div>

              <div className="quizRight">
                <span className="pill">Open</span>
                <span className="chev" aria-hidden>›</span>
              </div>
            </a>
          ))}

          {items.length === 0 ? <div className="emptyState">Bu group üçün quiz yoxdur.</div> : null}
        </div>
      </section>
    </div>
  );
}