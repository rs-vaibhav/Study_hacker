import { useMemo } from 'react';
import { useApp, daysUntil, urgencyClass, toISODate } from '../contexts/AppContext';
import StressGauge from '../components/StressGauge';

const QUOTES = [
  "Small progress each day adds up to giant results.",
  "Done is better than perfect before a deadline.",
  "Discipline today creates freedom tomorrow.",
  "One deep focus block can change your whole week.",
  "Pressure can create diamonds if directed well.",
  "The secret of getting ahead is getting started.",
  "You don't have to be great to start, but you have to start to be great.",
  "Focus on progress, not perfection.",
];

export default function Dashboard({ setPage }) {
  const { state } = useApp();
  const { tasks, sessions } = state;
  const today = toISODate(new Date());

  const sortedTasks = useMemo(
    () => [...tasks].sort((a, b) => a.deadline.localeCompare(b.deadline)),
    [tasks]
  );

  const topThree = sortedTasks.filter((t) => !t.completed).slice(0, 3);
  const completedCount = tasks.filter((t) => t.completed).length;
  const totalTasks = tasks.length;
  const progress = Math.round((completedCount / Math.max(1, totalTasks)) * 100);
  const dueTodayCount = tasks.filter((t) => !t.completed && t.deadline === today).length;
  const overdueCount = tasks.filter((t) => !t.completed && daysUntil(t.deadline) < 0).length;
  const stress = Math.min(100, (tasks.filter((t) => !t.completed && daysUntil(t.deadline) <= 3).length * 20) + (overdueCount * 15));
  const sessionsToday = sessions[today] || 0;
  const quote = useMemo(() => QUOTES[new Date().getDate() % QUOTES.length], []);

  return (
    <>
      {/* Welcome Header */}
      <section className="card glass" style={{ padding: '1.5rem 1.5rem' }}>
        <div className="row-between">
          <div>
            <p className="eyebrow">Welcome back</p>
            <h2 style={{ fontSize: '1.6rem', marginTop: '0.25rem' }}>
              {state.user.name || 'Student'} 👋
            </h2>
            <p className="muted" style={{ marginTop: '0.35rem' }}>
              {overdueCount > 0
                ? `⚠️ You have ${overdueCount} overdue task${overdueCount > 1 ? 's' : ''}!`
                : dueTodayCount > 0
                ? `${dueTodayCount} task${dueTodayCount > 1 ? 's' : ''} due today. Stay focused!`
                : 'No urgent deadlines. Great time to get ahead!'}
            </p>
          </div>
          <button className="btn btn-danger" onClick={() => setPage('panic')}>
            🚨 Panic Mode
          </button>
        </div>
      </section>

      {/* Stats Row */}
      <section className="grid-4">
        <article className="card glass stat-card card-hover">
          <div className="stat-icon blue">📋</div>
          <p className="metric-value">{totalTasks}</p>
          <p className="metric-label">Total Tasks</p>
        </article>
        <article className="card glass stat-card card-hover">
          <div className="stat-icon green">✅</div>
          <p className="metric-value">{completedCount}</p>
          <p className="metric-label">Completed</p>
        </article>
        <article className="card glass stat-card card-hover">
          <div className="stat-icon purple">🎯</div>
          <p className="metric-value">{sessionsToday}</p>
          <p className="metric-label">Focus Sessions</p>
        </article>
        <article className="card glass stat-card card-hover">
          <div className="stat-icon red">⏰</div>
          <p className="metric-value">{dueTodayCount}</p>
          <p className="metric-label">Due Today</p>
        </article>
      </section>

      {/* Main Row: Tasks + Stress + Quote */}
      <section className="grid-3">
        <article className="card glass card-hover">
          <h3 style={{ marginBottom: '0.75rem' }}>🔥 Priority Tasks</h3>
          <div className="stack">
            {topThree.length ? (
              topThree.map((task) => {
                const d = daysUntil(task.deadline);
                return (
                  <div key={task.id} className="task-item" style={{ cursor: 'pointer' }} onClick={() => setPage('tasks')}>
                    <div className="task-content">
                      <strong>{task.title}</strong>
                      <p className="muted">{task.subject} · {d < 0 ? 'Overdue!' : d === 0 ? 'Due today' : `${d} day${d > 1 ? 's' : ''} left`}</p>
                    </div>
                    <span className={`pill ${urgencyClass(task.deadline)}`}>{task.priority}</span>
                  </div>
                );
              })
            ) : (
              <p className="muted" style={{ textAlign: 'center', padding: '1rem 0' }}>
                🎉 All caught up! No pending tasks.
              </p>
            )}
          </div>
        </article>

        <article className="card glass card-hover">
          <h3 style={{ marginBottom: '0.5rem' }}>😤 Stress Level</h3>
          <StressGauge value={stress} />
        </article>

        <article className="card glass card-hover">
          <h3 style={{ marginBottom: '0.75rem' }}>💡 Daily Insight</h3>
          <blockquote style={{ fontSize: '1rem', lineHeight: 1.6 }}>{quote}</blockquote>
          <div style={{ marginTop: 'auto', paddingTop: '1rem' }}>
            <button className="btn btn-primary btn-sm" onClick={() => setPage('focus')} style={{ width: '100%' }}>
              🎯 Start Focus Session
            </button>
          </div>
        </article>
      </section>

      {/* Progress Bar */}
      <section className="card glass">
        <div className="row-between">
          <h3>📊 Overall Progress</h3>
          <span className="accent-text" style={{ fontSize: '1.2rem' }}>{progress}%</span>
        </div>
        <div className="meter-track" style={{ marginTop: '0.75rem', height: '12px' }}>
          <div className="meter-fill progress" style={{ width: `${progress}%` }} />
        </div>
        <p className="muted" style={{ marginTop: '0.5rem' }}>
          {completedCount} of {totalTasks} tasks completed
        </p>
      </section>
    </>
  );
}
