import { useState } from 'react';
import { useAI } from '../hooks/useAI';
import { useApp, toISODate, addDays } from '../contexts/AppContext';

const SUBJECT_COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#14b8a6'];

export default function StudyPlanner() {
  const { state, toast } = useApp();
  const { generateStudyPlan, loading, hasKey } = useAI();

  const [subjects, setSubjects] = useState([{ name: '', difficulty: 'Medium' }]);
  const [examDates, setExamDates] = useState(['']);
  const [hoursPerDay, setHoursPerDay] = useState(4);
  const [plan, setPlan] = useState(null);

  function addSubject() {
    setSubjects((prev) => [...prev, { name: '', difficulty: 'Medium' }]);
    setExamDates((prev) => [...prev, '']);
  }

  function removeSubject(i) {
    if (subjects.length <= 1) return;
    setSubjects((prev) => prev.filter((_, j) => j !== i));
    setExamDates((prev) => prev.filter((_, j) => j !== i));
  }

  function updateSubject(i, field, value) {
    setSubjects((prev) => prev.map((s, j) => (j === i ? { ...s, [field]: value } : s)));
  }

  async function handleGenerate(e) {
    e.preventDefault();
    const validSubjects = subjects.filter((s) => s.name.trim());
    if (validSubjects.length === 0) {
      toast('Please add at least one subject.', 'warning');
      return;
    }

    const result = await generateStudyPlan({
      subjects: validSubjects,
      hoursPerDay: Number(hoursPerDay),
      examDates: examDates.slice(0, validSubjects.length),
    });

    if (result) {
      setPlan(result);
      toast('Study plan generated! 📚', 'success');
    }
  }

  const colorMap = {};
  subjects.forEach((s, i) => {
    if (s.name) colorMap[s.name] = SUBJECT_COLORS[i % SUBJECT_COLORS.length];
  });

  return (
    <>
      <section className="card glass">
        <div className="row-between">
          <div>
            <h2>🧠 AI Study Planner</h2>
            <p className="muted" style={{ marginTop: '0.25rem' }}>
              Generate an optimized study schedule using spaced repetition and active recall.
            </p>
          </div>
          {hasKey ? <span className="pill purple">🧠 AI Ready</span> : <span className="pill yellow">⚠️ API Key Required</span>}
        </div>
      </section>

      {!hasKey && (
        <section className="ai-setup">
          <p style={{ fontSize: '1.2rem' }}>🔑</p>
          <p className="muted">Set your Gemini API key in Settings to use the AI Study Planner.</p>
        </section>
      )}

      {hasKey && (
        <section className="card glass">
          <h3 style={{ marginBottom: '0.75rem' }}>📚 Your Subjects</h3>
          <form onSubmit={handleGenerate}>
            <div className="stack" style={{ marginBottom: '0.75rem' }}>
              {subjects.map((sub, i) => (
                <div key={i} className="row" style={{ gap: '0.5rem' }}>
                  <div style={{ width: 12, height: 12, borderRadius: '50%', background: SUBJECT_COLORS[i % SUBJECT_COLORS.length], flexShrink: 0 }} />
                  <input
                    value={sub.name}
                    onChange={(e) => updateSubject(i, 'name', e.target.value)}
                    placeholder={`Subject ${i + 1}`}
                    style={{ flex: 2 }}
                  />
                  <select
                    value={sub.difficulty}
                    onChange={(e) => updateSubject(i, 'difficulty', e.target.value)}
                    style={{ flex: 1 }}
                  >
                    <option>Easy</option>
                    <option>Medium</option>
                    <option>Hard</option>
                  </select>
                  <input
                    type="date"
                    value={examDates[i] || ''}
                    onChange={(e) => setExamDates((prev) => prev.map((d, j) => (j === i ? e.target.value : d)))}
                    style={{ flex: 1 }}
                    placeholder="Exam date"
                  />
                  {subjects.length > 1 && (
                    <button type="button" className="btn-ghost btn-sm" onClick={() => removeSubject(i)}>✕</button>
                  )}
                </div>
              ))}
            </div>

            <div className="row" style={{ marginBottom: '0.75rem' }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={addSubject}>
                ＋ Add Subject
              </button>
            </div>

            <div className="row" style={{ gap: '1rem', marginBottom: '1rem' }}>
              <div className="form-group" style={{ maxWidth: '200px' }}>
                <label>Study Hours / Day</label>
                <input type="number" min="1" max="16" value={hoursPerDay} onChange={(e) => setHoursPerDay(e.target.value)} />
              </div>
            </div>

            <button className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
              {loading ? (
                <span className="row-center" style={{ gap: '0.5rem' }}>
                  <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
                  Generating your plan...
                </span>
              ) : (
                '🧠 Generate Study Plan'
              )}
            </button>
          </form>
        </section>
      )}

      {/* Generated Plan */}
      {plan && plan.plan && (
        <>
          {plan.tips && (
            <section className="card glass">
              <h3 style={{ marginBottom: '0.5rem' }}>💡 Study Tips</h3>
              <div className="stack-sm">
                {plan.tips.map((tip, i) => (
                  <div key={i} className="row" style={{ gap: '0.5rem', fontSize: '0.9rem' }}>
                    <span>📌</span>
                    <span>{tip}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="card glass">
            <h3 style={{ marginBottom: '0.75rem' }}>📅 Your Study Schedule</h3>
            <div className="stack">
              {plan.plan.map((day) => (
                <div key={day.day} className="study-day">
                  <div className="study-day-header">
                    <span>Day {day.day} {day.date ? `— ${new Date(day.date + 'T00:00:00').toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })}` : ''}</span>
                    {day.dailyGoal && <span className="muted" style={{ fontSize: '0.8rem' }}>🎯 {day.dailyGoal}</span>}
                  </div>
                  {day.blocks?.map((block, j) => (
                    <div key={j} className="study-block">
                      <div
                        className="study-subject-dot"
                        style={{ background: colorMap[block.subject] || 'var(--text-muted)' }}
                      />
                      <div>
                        <div style={{ fontWeight: 600 }}>{block.subject}</div>
                        <div className="muted" style={{ fontSize: '0.82rem' }}>{block.activity}</div>
                      </div>
                      <div className="row" style={{ gap: '0.4rem' }}>
                        <span className="muted" style={{ fontSize: '0.8rem' }}>{block.duration}</span>
                        {block.technique && <span className="study-technique">{block.technique}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </>
  );
}
