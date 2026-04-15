import { createContext, useContext, useEffect, useReducer, useCallback } from 'react';

const STORAGE_KEY = 'deadlinezero-v2';
const AppContext = createContext(null);

// ── Helpers ────────────────────────────────────────────────

function toISODate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function daysUntil(iso) {
  const then = new Date(iso);
  const ms = then.setHours(23, 59, 59, 0) - new Date().setHours(0, 0, 0, 0);
  return Math.floor(ms / 86400000);
}

export function urgencyClass(deadline) {
  const d = daysUntil(deadline);
  if (d < 0) return 'overdue';
  if (d <= 3) return 'red';
  if (d <= 7) return 'yellow';
  return 'green';
}

export function createTask(title, subject, deadline, priority, steps = null) {
  return {
    id: crypto.randomUUID(),
    title,
    subject,
    deadline,
    priority,
    completed: false,
    createdAt: new Date().toISOString(),
    steps: steps
      ? steps.map((text) => ({ id: crypto.randomUUID(), text, done: false }))
      : [
          { id: crypto.randomUUID(), text: `Research for ${title}`, done: false },
          { id: crypto.randomUUID(), text: `Draft main work for ${title}`, done: false },
          { id: crypto.randomUUID(), text: `Review and finalize ${title}`, done: false },
        ],
  };
}

// ── Default seed data ──────────────────────────────────────

function createSeedTasks() {
  const t = new Date();
  return [
    createTask('Math assignment chapter 7', 'Math', toISODate(addDays(t, 1)), 'High'),
    createTask('Chemistry lab report', 'Chemistry', toISODate(addDays(t, 3)), 'Medium'),
    createTask('History essay outline', 'History', toISODate(addDays(t, 7)), 'Low'),
  ];
}

const defaultState = {
  user: { name: '', apiKey: '' },
  settings: { pomodoroWork: 25, pomodoroBreak: 5 },
  tasks: [],
  sessions: {},
  toasts: [],
  initialized: false,
};

// ── Reducer ────────────────────────────────────────────────

function appReducer(state, action) {
  switch (action.type) {
    case 'INIT':
      return { ...state, ...action.payload, initialized: true };

    case 'SET_USER':
      return { ...state, user: { ...state.user, ...action.payload } };

    case 'SET_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.payload } };

    case 'ADD_TASK':
      return { ...state, tasks: [...state.tasks, action.payload] };

    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map((t) => (t.id === action.payload.id ? { ...t, ...action.payload } : t)),
      };

    case 'DELETE_TASK':
      return { ...state, tasks: state.tasks.filter((t) => t.id !== action.payload) };

    case 'TOGGLE_TASK': {
      return {
        ...state,
        tasks: state.tasks.map((t) => {
          if (t.id !== action.payload) return t;
          const completed = !t.completed;
          return {
            ...t,
            completed,
            steps: t.steps.map((s) => ({ ...s, done: completed ? true : s.done })),
          };
        }),
      };
    }

    case 'TOGGLE_STEP': {
      const { taskId, stepId } = action.payload;
      return {
        ...state,
        tasks: state.tasks.map((t) => {
          if (t.id !== taskId) return t;
          const steps = t.steps.map((s) => (s.id === stepId ? { ...s, done: !s.done } : s));
          return { ...t, steps, completed: steps.every((s) => s.done) };
        }),
      };
    }

    case 'SET_TASK_STEPS': {
      const { taskId, steps } = action.payload;
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                steps: steps.map((text) => ({ id: crypto.randomUUID(), text, done: false })),
              }
            : t
        ),
      };
    }

    case 'INCREMENT_SESSION': {
      const today = toISODate(new Date());
      return {
        ...state,
        sessions: { ...state.sessions, [today]: (state.sessions[today] || 0) + 1 },
      };
    }

    case 'ADD_TOAST': {
      const toast = {
        id: crypto.randomUUID(),
        ...action.payload,
        createdAt: Date.now(),
      };
      return { ...state, toasts: [...state.toasts, toast] };
    }

    case 'REMOVE_TOAST':
      return { ...state, toasts: state.toasts.filter((t) => t.id !== action.payload) };

    default:
      return state;
  }
}

// ── Provider ───────────────────────────────────────────────

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, defaultState);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        dispatch({
          type: 'INIT',
          payload: {
            user: data.user || defaultState.user,
            settings: data.settings || defaultState.settings,
            tasks: data.tasks?.length ? data.tasks : createSeedTasks(),
            sessions: data.sessions || {},
          },
        });
      } else {
        dispatch({
          type: 'INIT',
          payload: { tasks: createSeedTasks() },
        });
      }
    } catch {
      dispatch({ type: 'INIT', payload: { tasks: createSeedTasks() } });
    }
  }, []);

  // Persist to localStorage on state changes
  useEffect(() => {
    if (!state.initialized) return;
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        user: state.user,
        settings: state.settings,
        tasks: state.tasks,
        sessions: state.sessions,
      })
    );
  }, [state.user, state.settings, state.tasks, state.sessions, state.initialized]);

  // Auto-remove toasts after 4 seconds
  useEffect(() => {
    if (state.toasts.length === 0) return;
    const timers = state.toasts.map((t) =>
      setTimeout(() => dispatch({ type: 'REMOVE_TOAST', payload: t.id }), 4000)
    );
    return () => timers.forEach(clearTimeout);
  }, [state.toasts]);

  const toast = useCallback((message, variant = 'info') => {
    dispatch({ type: 'ADD_TOAST', payload: { message, variant } });
  }, []);

  return <AppContext.Provider value={{ state, dispatch, toast }}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export { toISODate, addDays };
