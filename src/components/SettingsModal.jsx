import { useState } from 'react';
import { useApp } from '../contexts/AppContext';
import { validateApiKey } from '../services/gemini';

export default function SettingsModal({ onClose }) {
  const { state, dispatch, toast } = useApp();
  const [name, setName] = useState(state.user.name);
  const [apiKey, setApiKey] = useState(state.user.apiKey);
  const [workMin, setWorkMin] = useState(state.settings.pomodoroWork);
  const [breakMin, setBreakMin] = useState(state.settings.pomodoroBreak);
  const [validating, setValidating] = useState(false);
  const [keyStatus, setKeyStatus] = useState(state.user.apiKey ? 'valid' : 'none');

  async function handleValidateKey() {
    if (!apiKey.trim()) {
      setKeyStatus('none');
      return;
    }
    setValidating(true);
    const isValid = await validateApiKey(apiKey.trim());
    setKeyStatus(isValid ? 'valid' : 'invalid');
    setValidating(false);
    toast(isValid ? 'API key verified successfully!' : 'Invalid API key. Please check and try again.', isValid ? 'success' : 'error');
  }

  function save() {
    dispatch({ type: 'SET_USER', payload: { name: name.trim() || 'Student', apiKey: apiKey.trim() } });
    dispatch({ type: 'SET_SETTINGS', payload: { pomodoroWork: Number(workMin) || 25, pomodoroBreak: Number(breakMin) || 5 } });
    toast('Settings saved!', 'success');
    onClose();
  }

  function handleClearData() {
    if (window.confirm('This will delete all your data. Are you sure?')) {
      localStorage.removeItem('deadlinezero-v2');
      window.location.reload();
    }
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal glass card">
        <div className="modal-header">
          <h2>⚙️ Settings</h2>
          <button className="btn-icon" onClick={onClose}>✕</button>
        </div>

        <div className="settings-section">
          <h4>Profile</h4>
          <div className="form-group">
            <label>Your Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" />
          </div>
        </div>

        <div className="settings-section">
          <h4>🤖 AI Configuration</h4>
          <div className="form-group" style={{ marginBottom: '0.5rem' }}>
            <label>Gemini API Key</label>
            <div className="row" style={{ gap: '0.5rem' }}>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => { setApiKey(e.target.value); setKeyStatus('none'); }}
                placeholder="Enter your Gemini API key"
                style={{ flex: 1 }}
              />
              <button
                className="btn btn-secondary btn-sm"
                onClick={handleValidateKey}
                disabled={validating || !apiKey.trim()}
              >
                {validating ? '...' : 'Test'}
              </button>
            </div>
            <p className="muted" style={{ marginTop: '0.35rem', fontSize: '0.78rem' }}>
              {keyStatus === 'valid' && '✅ Key is valid and working'}
              {keyStatus === 'invalid' && '❌ Invalid key — please check and try again'}
              {keyStatus === 'none' && (
                <>Get a free key from <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer">Google AI Studio</a></>
              )}
            </p>
          </div>
        </div>

        <div className="settings-section">
          <h4>⏱️ Pomodoro Timer</h4>
          <div className="grid-2">
            <div className="form-group">
              <label>Work Duration (min)</label>
              <input type="number" min="1" max="120" value={workMin} onChange={(e) => setWorkMin(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Break Duration (min)</label>
              <input type="number" min="1" max="30" value={breakMin} onChange={(e) => setBreakMin(e.target.value)} />
            </div>
          </div>
        </div>

        <div className="settings-section">
          <h4>⚠️ Danger Zone</h4>
          <button className="btn btn-danger btn-sm" onClick={handleClearData}>
            Clear All Data
          </button>
        </div>

        <div className="row-center" style={{ marginTop: '0.75rem' }}>
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={save}>Save Settings</button>
        </div>
      </div>
    </div>
  );
}
