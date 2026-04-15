import { useEffect } from 'react';
import { usePomodoro } from '../hooks/usePomodoro';
import { useApp, toISODate } from '../contexts/AppContext';

export default function FocusMode() {
  const { state, dispatch, toast } = useApp();
  const { settings, sessions } = state;
  const pomodoro = usePomodoro(settings.pomodoroWork, settings.pomodoroBreak);
  const today = toISODate(new Date());
  const sessionsToday = sessions[today] || 0;

  // Register session complete callback
  useEffect(() => {
    pomodoro.onSessionComplete.current = () => {
      dispatch({ type: 'INCREMENT_SESSION' });
      toast('Focus session complete! 🎉', 'success');
    };
  }, [dispatch, toast]);

  const circumference = 2 * Math.PI * 120;
  const dashOffset = circumference * (1 - pomodoro.progress);

  return (
    <section className={`card glass focus-card ${pomodoro.phase}`}>
      <p className="eyebrow">{pomodoro.phase === 'work' ? '🔥 Work Session' : '🌿 Break Time'}</p>
      <h2 style={{ marginTop: '0.25rem' }}>Focus Mode</h2>

      <div className="focus-timer-display">
        <svg className="focus-timer-ring" viewBox="0 0 280 280">
          <defs>
            <linearGradient id="timerGradientWork" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--primary)" />
              <stop offset="100%" stopColor="var(--accent)" />
            </linearGradient>
            <linearGradient id="timerGradientBreak" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--success)" />
              <stop offset="100%" stopColor="#06b6d4" />
            </linearGradient>
          </defs>
          <circle
            cx="140" cy="140" r="120"
            className="focus-timer-ring-bg"
          />
          <circle
            cx="140" cy="140" r="120"
            className={`focus-timer-ring-fill ${pomodoro.phase}`}
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <div className="focus-time">
          <div className="focus-time-value">
            {pomodoro.minutes}:{pomodoro.secs}
          </div>
          <div className="focus-time-label">
            {pomodoro.phase === 'work' ? `${settings.pomodoroWork} min session` : `${settings.pomodoroBreak} min break`}
          </div>
        </div>
      </div>

      <div className="focus-controls row-center">
        <button className={`btn ${pomodoro.running ? 'btn-secondary' : 'btn-primary'}`} onClick={pomodoro.toggle} style={{ minWidth: '120px' }}>
          {pomodoro.running ? '⏸ Pause' : '▶ Start'}
        </button>
        <button className="btn btn-secondary" onClick={pomodoro.reset}>
          ↻ Reset
        </button>
      </div>

      <div style={{ marginTop: '1.5rem' }}>
        <p className="muted">Sessions completed today: <strong style={{ color: 'var(--text)' }}>{sessionsToday}</strong></p>
        {pomodoro.message && (
          <p className="accent-text" style={{ marginTop: '0.5rem', fontSize: '1rem' }}>
            {pomodoro.message}
          </p>
        )}
      </div>

      {/* Tips */}
      <div className="card glass-subtle" style={{ marginTop: '1.5rem', textAlign: 'left', maxWidth: '400px', marginInline: 'auto' }}>
        <h4 style={{ marginBottom: '0.5rem', fontSize: '0.9rem' }}>💡 Focus Tips</h4>
        <ul className="muted" style={{ paddingLeft: '1.2rem', fontSize: '0.85rem', display: 'grid', gap: '0.3rem' }}>
          <li>Put your phone on Do Not Disturb</li>
          <li>Close unnecessary browser tabs</li>
          <li>Work on only one task per session</li>
          <li>Hydrate during breaks</li>
        </ul>
      </div>
    </section>
  );
}
