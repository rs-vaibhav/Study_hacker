import { useState } from 'react';
import { useApp, daysUntil } from '../contexts/AppContext';
import { useAI } from '../hooks/useAI';

export default function PanicMode() {
  const { state } = useApp();
  const { tasks } = state;
  const { generatePanicPlan, loading, hasKey } = useAI();

  const [daysLeft, setDaysLeft] = useState(3);
  const [completionPct, setCompletionPct] = useState(20);
  const [plan, setPlan] = useState(null);

  const urgentTasks = tasks.filter((t) => !t.completed && daysUntil(t.deadline) <= 7);
  const overdueTasks = tasks.filter((t) => !t.completed && daysUntil(t.deadline) < 0);

  async function handleGenerate(e) {
    e.preventDefault();
    if (hasKey) {
      const result = await generatePanicPlan({ tasks, daysLeft: Number(daysLeft), completionPercent: Number(completionPct) });
      if (result) setPlan(result);
    } else {
      // Fallback: basic math-based plan
      const remaining = Math.max(0, 100 - Number(completionPct));
      const pd = Math.max(1, Number(daysLeft));
      const perDay = Math.ceil(remaining / pd);
      setPlan({
        plan: Array.from({ length: pd }, (_, i) => ({
          day: i + 1,
          title: `Day ${i + 1}: ${i === pd - 1 ? 'Final Push' : 'Deep Work'}`,
          blocks: [
            { time: '9:00 AM - 12:00 PM', task: `Focus on highest priority items. Target: ${Math.min(100, Number(completionPct) + perDay * (i + 1))}% total.`, tip: 'Start with the hardest task first.' },
            { time: '1:00 PM - 4:00 PM', task: 'Continue primary work. Review and refine.', tip: 'Take 5-min breaks every 25 minutes.' },
            { time: '7:00 PM - 9:00 PM', task: i === pd - 1 ? 'Final review and submission prep.' : 'Wrap up and plan tomorrow.', tip: 'Get adequate sleep.' },
          ],
          keyGoal: `Reach ${Math.min(100, Number(completionPct) + perDay * (i + 1))}% completion.`,
        })),
        motivation: "You've got this! Pressure creates diamonds. 💎",
        survivalTips: ['Eliminate all distractions', 'Work in 25-minute focused blocks', 'Stay hydrated and take short breaks'],
      });
    }
  }

  return (
    <>
      <section className="card glass" style={{ borderLeft: '3px solid var(--danger)' }}>
        <div className="row-between">
          <div>
            <h2>🚨 Panic Mode</h2>
            <p className="muted" style={{ marginTop: '0.25rem' }}>Turn stress into a structured rescue plan.</p>
          </div>
          {hasKey && <span className="pill purple">🧠 AI-Powered</span>}
        </div>
      </section>

      {/* Situation Overview */}
      <section className="grid-2">
        <article className="card glass card-hover">
          <div className="stat-icon red">🔥</div>
          <p className="metric-value" style={{ textAlign: 'center' }}>{urgentTasks.length}</p>
          <p className="metric-label" style={{ textAlign: 'center' }}>Urgent Tasks (≤7 days)</p>
        </article>
        <article className="card glass card-hover">
          <div className="stat-icon red">⚠️</div>
          <p className="metric-value" style={{ textAlign: 'center' }}>{overdueTasks.length}</p>
          <p className="metric-label" style={{ textAlign: 'center' }}>Overdue Tasks</p>
        </article>
      </section>

      {/* Form */}
      <section className="card glass">
        <h3 style={{ marginBottom: '0.75rem' }}>📝 Emergency Details</h3>
        <form onSubmit={handleGenerate} className="form-grid" style={{ gridTemplateColumns: '1fr 1fr auto' }}>
          <div className="form-group">
            <label>Days Until Main Deadline</label>
            <input type="number" min="1" max="30" value={daysLeft} onChange={(e) => setDaysLeft(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Current Completion %</label>
            <input type="number" min="0" max="100" value={completionPct} onChange={(e) => setCompletionPct(e.target.value)} />
          </div>
          <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button className="btn btn-danger" disabled={loading} style={{ width: '100%' }}>
              {loading ? '🧠 Generating...' : hasKey ? '🧠 AI Rescue Plan' : '⚡ Generate Plan'}
            </button>
          </div>
        </form>
      </section>

      {/* Plan Output */}
      {plan && (
        <>
          {plan.motivation && (
            <section className="card glass" style={{ textAlign: 'center', padding: '1.25rem' }}>
              <p style={{ fontSize: '1.1rem', fontWeight: 600 }}>{plan.motivation}</p>
            </section>
          )}

          <section className="card glass">
            <h3 style={{ marginBottom: '0.75rem' }}>🗓️ Rescue Timeline</h3>
            <div className="timeline">
              {plan.plan.map((day) => (
                <div className="timeline-item" key={day.day}>
                  <div className="timeline-day">{day.title || `Day ${day.day}`}</div>
                  <div className="time-block" style={{ marginBottom: '0.5rem' }}>
                    {day.blocks.map((block, j) => (
                      <div key={j} style={{ display: 'contents' }}>
                        <span className="time-block-time">{block.time}</span>
                        <div>
                          <span style={{ color: 'var(--text)' }}>{block.task}</span>
                          {block.tip && <p className="muted" style={{ fontSize: '0.8rem', marginTop: '0.15rem' }}>💡 {block.tip}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="muted" style={{ fontWeight: 600 }}>🎯 Goal: {day.keyGoal}</p>
                </div>
              ))}
            </div>
          </section>

          {plan.survivalTips && (
            <section className="card glass">
              <h3 style={{ marginBottom: '0.5rem' }}>🛡️ Survival Tips</h3>
              <div className="stack-sm">
                {plan.survivalTips.map((tip, i) => (
                  <div key={i} className="row" style={{ gap: '0.5rem', fontSize: '0.9rem' }}>
                    <span style={{ color: 'var(--warning)' }}>⚡</span>
                    <span>{tip}</span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </>
  );
}
