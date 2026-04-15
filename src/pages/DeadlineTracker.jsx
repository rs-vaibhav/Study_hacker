import { useState, useMemo } from 'react';
import { useApp, daysUntil, urgencyClass, toISODate, addDays } from '../contexts/AppContext';

export default function DeadlineTracker() {
  const { state } = useApp();
  const { tasks } = state;
  const todayIso = toISODate(new Date());
  const [selectedDate, setSelectedDate] = useState(todayIso);

  const days = useMemo(() => {
    return Array.from({ length: 30 }, (_, i) => {
      const d = toISODate(addDays(new Date(), i));
      const dayTasks = tasks.filter((t) => t.deadline === d);
      const worst = dayTasks.reduce(
        (acc, t) => {
          const u = urgencyClass(t.deadline);
          if (u === 'overdue' || u === 'red') return 'red';
          if (u === 'yellow' && acc !== 'red') return 'yellow';
          if (u === 'green' && acc !== 'red' && acc !== 'yellow') return 'green';
          return acc;
        },
        dayTasks.length ? 'green' : ''
      );
      return { date: d, tasks: dayTasks, color: worst, isToday: d === todayIso };
    });
  }, [tasks, todayIso]);

  const dateTasks = tasks.filter((t) => t.deadline === selectedDate);

  return (
    <>
      <section className="card glass">
        <div className="row-between" style={{ marginBottom: '1rem' }}>
          <h2>📅 Deadline Calendar</h2>
          <div className="legend">
            <span className="pill red">≤ 3 days</span>
            <span className="pill yellow">≤ 7 days</span>
            <span className="pill green">Safe</span>
          </div>
        </div>

        <div className="calendar-grid">
          {days.map(({ date, tasks: dayTasks, color, isToday }) => (
            <button
              key={date}
              className={`calendar-day ${color} ${date === selectedDate ? 'selected' : ''} ${isToday ? 'today' : ''}`}
              onClick={() => setSelectedDate(date)}
            >
              <div className="calendar-date">{new Date(date + 'T00:00:00').getDate()}</div>
              <div className="calendar-label">
                {isToday ? 'Today' : new Date(date + 'T00:00:00').toLocaleDateString('en', { weekday: 'short' })}
              </div>
              <div className="calendar-label" style={{ fontWeight: 600, color: dayTasks.length ? 'var(--text-secondary)' : undefined }}>
                {dayTasks.length ? `${dayTasks.length} due` : '—'}
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="card glass">
        <h3 style={{ marginBottom: '0.75rem' }}>
          Tasks Due On {new Date(selectedDate + 'T00:00:00').toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' })}
        </h3>
        <div className="stack">
          {dateTasks.length ? (
            dateTasks.map((task) => {
              const d = daysUntil(task.deadline);
              const pct = Math.round((task.steps.filter((s) => s.done).length / task.steps.length) * 100);
              return (
                <div key={task.id} className={`task-item ${task.completed ? 'done' : ''}`}>
                  <div className="task-content">
                    <div className="row-between">
                      <strong>{task.title}</strong>
                      <span className={`pill ${urgencyClass(task.deadline)}`}>{task.priority}</span>
                    </div>
                    <p className="muted">{task.subject} · {task.completed ? 'Completed ✅' : `${pct}% done`}</p>
                    {!task.completed && (
                      <div className="meter-track" style={{ marginTop: '0.4rem' }}>
                        <div className="meter-fill progress" style={{ width: `${pct}%` }} />
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <p className="muted" style={{ textAlign: 'center', padding: '2rem 0' }}>
              📭 No deadlines on this date.
            </p>
          )}
        </div>
      </section>
    </>
  );
}
