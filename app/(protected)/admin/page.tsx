export default function AdminHome() {
  return (
    <div>
      <h1>Admin Dashboard</h1>
      <p>Buradan quiz-ləri idarə edəcəksən və attempt-lərə baxacaqsan.</p>

      <ul>
        <li><a href="/admin/quizzes">Quizzes</a></li>
        <li><a href="/admin/attempts">Attempts</a></li>
      </ul>
    </div>
  );
}