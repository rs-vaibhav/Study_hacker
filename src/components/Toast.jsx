import { useApp } from '../contexts/AppContext';

export default function ToastContainer() {
  const { state, dispatch } = useApp();

  if (state.toasts.length === 0) return null;

  const icons = { info: 'ℹ️', success: '✅', error: '❌', warning: '⚠️' };

  return (
    <div className="toast-container">
      {state.toasts.map((t) => (
        <div
          key={t.id}
          className={`toast ${t.variant || 'info'}`}
          onClick={() => dispatch({ type: 'REMOVE_TOAST', payload: t.id })}
        >
          <span>{icons[t.variant] || icons.info}</span>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
