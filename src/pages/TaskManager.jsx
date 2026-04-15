import { useState, useMemo } from 'react';
import { useApp, daysUntil, urgencyClass, toISODate, createTask } from '../contexts/AppContext';
import { useAI } from '../hooks/useAI';

export default function TaskManager() {
  const { state, dispatch, toast } = useApp();
  const { tasks } = state;
  const { breakdownTask, parseNaturalLanguage, loading, hasKey } = useAI();
  const todayIso = toISODate(new Date());

  const [form, setForm] = useState({ title: '', subject: '', deadline: '', priority: '' });
  const [nlpInput, setNlpInput] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [dueFilter, setDueFilter] = useState('');
  const [expandedTask, setExpandedTask] = useState(null);

  const subjects = [...new Set(tasks.map((t) => t.subject))];

  const sortedTasks = useMemo(
    () => [...tasks].sort((a, b) => a.deadline.localeCompare(b.deadline)),
    [tasks]
  );

  const displayTasks = sortedTasks.filter((task) => {
    if (subjectFilter && task.subject !== subjectFilter) return false;
    if (priorityFilter && task.priority !== priorityFilter) return false;
    if (dueFilter === 'today' && task.deadline !== todayIso) return false;
    if (dueFilter === 'week' && daysUntil(task.deadline) > 7) return false;
    if (dueFilter === 'overdue' && (task.completed || daysUntil(task.deadline) >= 0)) return false;
    return true;
  });

  async function addTask(e) {
    e.preventDefault();
    if (!form.title || !form.subject || !form.deadline || !form.priority) return;

    let steps = null;
    if (hasKey) {
      const aiSteps = await breakdownTask(form.title, form.subject);
      if (aiSteps) steps = aiSteps;
    }

    dispatch({ type: 'ADD_TASK', payload: createTask(form.title, form.subject, form.deadline, form.priority, steps) });
    setForm({ title: '', subject: '', deadline: '', priority: '' });
    toast('Task added! ' + (steps ? 'AI generated the sub-steps.' : ''), 'success');
  }

  async function handleNLP(e) {
    e.preventDefault();
    if (!nlpInput.trim()) return;
    const parsed = await parseNaturalLanguage(nlpInput.trim());
    if (parsed) {
      setForm({
        title: parsed.title || nlpInput,
        subject: parsed.subject || 'General',
        deadline: parsed.deadline || todayIso,
        priority: parsed.priority || 'Medium',
      });
      setNlpInput('');
      toast('AI parsed your task! Review and submit.', 'info');
    }
  }

  async function handleAIBreakdown(taskId) {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    const steps = await breakdownTask(task.title, task.subject);
    if (steps) {
      dispatch({ type: 'SET_TASK_STEPS', payload: { taskId, steps } });
      toast('AI regenerated task steps!', 'success');
    }
  }

  return (
    <>
      {/* NLP Input */}
      {hasKey && (
        <section className="card glass">
          <h3 style={{ marginBottom: '0.5rem' }}>✨ Quick Add with AI</h3>
          <p className="muted" style={{ marginBottom: '0.65rem' }}>
            Type naturally: "Math assignment ch7 due next Friday, high priority"
          </p>
          <form onSubmit={handleNLP} className="nlp-input-wrap">
            <input
              value={nlpInput}
              onChange={(e) => setNlpInput(e.target.value)}
              placeholder="Describe your task in plain English..."
              disabled={loading}
            />
            <button type="submit" className="nlp-send" disabled={loading}>
              {loading ? '⏳' : '🪄'}
            </button>
          </form>
        </section>
      )}

      {/* Manual Form */}
      <section className="card glass">
        <h3 style={{ marginBottom: '0.75rem' }}>➕ Add Task</h3>
        <form className="form-grid" onSubmit={addTask}>
          <div className="form-group">
            <label>Title</label>
            <input
              value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="Task title" required
            />
          </div>
          <div className="form-group">
            <label>Subject</label>
            <input
              value={form.subject} onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
              placeholder="Subject" required
            />
          </div>
          <div className="form-group">
            <label>Deadline</label>
            <input
              type="date" value={form.deadline}
              onChange={(e) => setForm((p) => ({ ...p, deadline: e.target.value }))} required
            />
          </div>
          <div className="form-group">
            <label>Priority</label>
            <select value={form.priority} onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))} required>
              <option value="">Select...</option>
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
          </div>
          <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
              {loading ? 'Adding...' : hasKey ? '🧠 Add with AI Steps' : 'Add Task'}
            </button>
          </div>
        </form>
      </section>

      {/* Filters */}
      <section className="card glass">
        <div className="row-between" style={{ marginBottom: '0.75rem' }}>
          <h3>📋 Tasks ({displayTasks.length})</h3>
          <div className="row flex-wrap" style={{ gap: '0.5rem' }}>
            <select className="btn-sm" value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)} style={{ padding: '0.35rem 0.6rem', fontSize: '0.8rem' }}>
              <option value="">All Subjects</option>
              {subjects.map((s) => <option key={s}>{s}</option>)}
            </select>
            <select className="btn-sm" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} style={{ padding: '0.35rem 0.6rem', fontSize: '0.8rem' }}>
              <option value="">All Priorities</option>
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
            <select className="btn-sm" value={dueFilter} onChange={(e) => setDueFilter(e.target.value)} style={{ padding: '0.35rem 0.6rem', fontSize: '0.8rem' }}>
              <option value="">Any Date</option>
              <option value="today">Due Today</option>
              <option value="week">This Week</option>
              <option value="overdue">Overdue</option>
            </select>
          </div>
        </div>

        <div className="stack">
          {displayTasks.length ? (
            displayTasks.map((task) => {
              const pct = Math.round((task.steps.filter((s) => s.done).length / task.steps.length) * 100);
              const d = daysUntil(task.deadline);
              const isExpanded = expandedTask === task.id;

              return (
                <article key={task.id} className={`task-item ${task.completed ? 'done' : ''}`} style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                  <div className="row-between">
                    <div className="task-left">
                      <button
                        className={`task-check ${task.completed ? 'done' : ''}`}
                        onClick={() => dispatch({ type: 'TOGGLE_TASK', payload: task.id })}
                      />
                      <div className="task-content">
                        <strong>{task.title}</strong>
                        <p className="muted">
                          {task.subject} · {task.priority} · {d < 0 ? '⚠️ Overdue' : d === 0 ? 'Due today' : `${d}d left`}
                        </p>
                        <div className="meter-track" style={{ marginTop: '0.35rem', maxWidth: '300px' }}>
                          <div className="meter-fill progress" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    </div>
                    <div className="task-actions">
                      <span className={`pill ${urgencyClass(task.deadline)}`}>{pct}%</span>
                      <button className="btn-ghost btn-sm" onClick={() => setExpandedTask(isExpanded ? null : task.id)}>
                        {isExpanded ? '▲' : '▼'}
                      </button>
                      {hasKey && !task.completed && (
                        <button className="btn-ghost btn-sm" onClick={() => handleAIBreakdown(task.id)} disabled={loading} title="AI Regenerate Steps">
                          🧠
                        </button>
                      )}
                      <button className="btn-ghost btn-sm" onClick={() => { dispatch({ type: 'DELETE_TASK', payload: task.id }); toast('Task deleted', 'info'); }} title="Delete">
                        🗑️
                      </button>
                    </div>
                  </div>
                  {isExpanded && (
                    <div className="step-list" style={{ paddingLeft: '2.5rem', paddingTop: '0.5rem' }}>
                      {task.steps.map((step) => (
                        <label key={step.id} className={`step-item ${step.done ? 'done' : ''}`}>
                          <input
                            type="checkbox"
                            checked={step.done}
                            onChange={() => dispatch({ type: 'TOGGLE_STEP', payload: { taskId: task.id, stepId: step.id } })}
                          />
                          {step.text}
                        </label>
                      ))}
                    </div>
                  )}
                </article>
              );
            })
          ) : (
            <p className="muted" style={{ textAlign: 'center', padding: '2rem 0' }}>
              No tasks match your filters.
            </p>
          )}
        </div>
      </section>
    </>
  );
}
