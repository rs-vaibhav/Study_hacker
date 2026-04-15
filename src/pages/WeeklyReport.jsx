import { useState, useMemo, useEffect } from 'react';
import { useApp, daysUntil, toISODate } from '../contexts/AppContext';
import { useAI } from '../hooks/useAI';

export default function WeeklyReport() {
  const { state } = useApp();
  const { tasks, sessions } = state;
  const { generateInsights, loading, hasKey } = useAI();
  const [insights, setInsights] = useState(null);

  const completedWeek = tasks.filter((t) => t.completed && daysUntil(t.deadline) <= 7 && daysUntil(t.deadline) >= -7).length;
  const missedWeek = tasks.filter((t) => !t.completed && daysUntil(t.deadline) < 0).length;
  const score = Math.round((completedWeek / Math.max(1, completedWeek + missedWeek)) * 100);
  const totalActive = tasks.filter((t) => !t.completed).length;

  const sessionsThisWeek = useMemo(() => {
    let total = 0;
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const d = toISODate(new Date(today.getFullYear(), today.getMonth(), today.getDate() - i));
      total += sessions[d] || 0;
    }
    return total;
  }, [sessions]);

  const subjectBreakdown = useMemo(() => {
    const map = {};
    tasks.forEach((t) => {
      if (!map[t.subject]) map[t.subject] = { total: 0, completed: 0 };
      map[t.subject].total++;
      if (t.completed) map[t.subject].completed++;
    });
    return map;
  }, [tasks]);

  const reportMessage =
    score >= 85
      ? 'Outstanding consistency! Keep this momentum going. 🏆'
      : score >= 60
      ? 'Strong progress. Focus on final-day execution for even better results. 💪'
      : score >= 30
      ? 'Momentum is building. Use Focus Mode daily to improve. 📈'
      : 'Time to reset. Start small — one Pomodoro session today. 🌱';

  const grade = score >= 90 ? 'A' : score >= 75 ? 'B' : score >= 60 ? 'C' : score >= 40 ? 'D' : 'F';
  const gradeColor = score >= 75 ? 'var(--success)' : score >= 50 ? 'var(--warning)' : 'var(--danger)';

  async function handleGetInsights() {
    const result = await generateInsights({
      completedCount: completedWeek,
      missedCount: missedWeek,
      totalTasks: tasks.length,
      sessionsThisWeek,
      subjectBreakdown,
    });
    if (result) setInsights(result);
  }

  return (
    <>
      <section className="card glass">
        <h2>📈 Weekly Report</h2>
        <p className="muted" style={{ marginTop: '0.25rem' }}>Your performance summary for the past 7 days.</p>
      </section>

      {/* Score + Grade */}
      <section className="grid-2">
        <article className="card glass stat-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <p className="eyebrow" style={{ marginBottom: '0.5rem' }}>Weekly Score</p>
          <p className="metric-value accent-text" style={{ fontSize: '3.5rem' }}>{score}</p>
          <p className="metric-label">out of 100</p>
        </article>
        <article className="card glass stat-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <p className="eyebrow" style={{ marginBottom: '0.5rem' }}>Grade</p>
          <p className="metric-value" style={{ fontSize: '3.5rem', color: gradeColor }}>{grade}</p>
          <p className="metric-label">{reportMessage}</p>
        </article>
      </section>

      {/* Stats Breakdown */}
      <section className="grid-4">
        <article className="card glass stat-card card-hover">
          <div className="stat-icon green">✅</div>
          <p className="metric-value">{completedWeek}</p>
          <p className="metric-label">Completed</p>
        </article>
        <article className="card glass stat-card card-hover">
          <div className="stat-icon red">❌</div>
          <p className="metric-value">{missedWeek}</p>
          <p className="metric-label">Missed</p>
        </article>
        <article className="card glass stat-card card-hover">
          <div className="stat-icon purple">🎯</div>
          <p className="metric-value">{sessionsThisWeek}</p>
          <p className="metric-label">Focus Sessions</p>
        </article>
        <article className="card glass stat-card card-hover">
          <div className="stat-icon blue">📋</div>
          <p className="metric-value">{totalActive}</p>
          <p className="metric-label">Active Tasks</p>
        </article>
      </section>

      {/* Progress Bars */}
      <section className="card glass">
        <h3 style={{ marginBottom: '0.75rem' }}>Task Completion</h3>
        <div className="report-bars">
          <div>
            <div className="row-between" style={{ marginBottom: '0.3rem' }}>
              <span className="muted">Completed</span>
              <strong>{completedWeek}</strong>
            </div>
            <div className="report-bar-wrap">
              <div className="report-bar good" style={{ width: `${Math.min(100, completedWeek * 15)}%` }} />
            </div>
          </div>
          <div>
            <div className="row-between" style={{ marginBottom: '0.3rem' }}>
              <span className="muted">Missed / Overdue</span>
              <strong>{missedWeek}</strong>
            </div>
            <div className="report-bar-wrap">
              <div className="report-bar bad" style={{ width: `${Math.min(100, missedWeek * 15)}%` }} />
            </div>
          </div>
        </div>
      </section>

      {/* Subject Breakdown */}
      <section className="card glass">
        <h3 style={{ marginBottom: '0.75rem' }}>📚 Subject Breakdown</h3>
        <div className="stack">
          {Object.entries(subjectBreakdown).map(([subject, { total, completed }]) => {
            const pct = Math.round((completed / total) * 100);
            return (
              <div key={subject}>
                <div className="row-between" style={{ marginBottom: '0.3rem' }}>
                  <span style={{ fontWeight: 600 }}>{subject}</span>
                  <span className="muted">{completed}/{total} ({pct}%)</span>
                </div>
                <div className="meter-track">
                  <div className="meter-fill progress" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* AI Insights */}
      {hasKey && (
        <section className="card glass">
          <div className="row-between" style={{ marginBottom: '0.75rem' }}>
            <h3>🧠 AI Insights</h3>
            <button className="btn btn-primary btn-sm" onClick={handleGetInsights} disabled={loading}>
              {loading ? '⏳ Analyzing...' : insights ? '↻ Refresh' : '🧠 Generate Insights'}
            </button>
          </div>

          {loading && (
            <div className="stack">
              <div className="shimmer shimmer-line" />
              <div className="shimmer shimmer-line" />
              <div className="shimmer shimmer-line" />
            </div>
          )}

          {insights && !loading && (
            <div className="stack">
              {insights.summary && (
                <p style={{ fontWeight: 600, fontSize: '1rem', marginBottom: '0.5rem' }}>
                  {insights.overallGrade && <span style={{ color: gradeColor, marginRight: '0.5rem' }}>Grade {insights.overallGrade}</span>}
                  {insights.summary}
                </p>
              )}
              {insights.insights?.map((insight, i) => (
                <div key={i} className={`insight-card ${insight.type || 'neutral'}`}>
                  <strong style={{ display: 'block', marginBottom: '0.25rem' }}>{insight.title}</strong>
                  <p className="muted" style={{ marginBottom: '0.25rem' }}>{insight.description}</p>
                  <p style={{ fontSize: '0.85rem', color: 'var(--primary-light)' }}>💡 {insight.recommendation}</p>
                </div>
              ))}
            </div>
          )}

          {!insights && !loading && (
            <p className="muted">Click "Generate Insights" to get AI-powered analysis of your study patterns.</p>
          )}
        </section>
      )}
    </>
  );
}
