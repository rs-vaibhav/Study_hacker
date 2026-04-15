import { useState } from 'react';
import { useApp } from './contexts/AppContext';
import { Topbar, Sidebar } from './components/Layout';
import SettingsModal from './components/SettingsModal';
import AIChat from './components/AIChat';
import ToastContainer from './components/Toast';
import Dashboard from './pages/Dashboard';
import DeadlineTracker from './pages/DeadlineTracker';
import TaskManager from './pages/TaskManager';
import FocusMode from './pages/FocusMode';
import PanicMode from './pages/PanicMode';
import StudyPlanner from './pages/StudyPlanner';
import WeeklyReport from './pages/WeeklyReport';

export default function App() {
  const { state, dispatch } = useApp();
  const [page, setPage] = useState('dashboard');
  const [showSettings, setShowSettings] = useState(false);
  const [showNamePrompt, setShowNamePrompt] = useState(!state.user.name && state.initialized);
  const [nameInput, setNameInput] = useState('');

  // Show name prompt for first-time users after initialization
  const needsName = state.initialized && !state.user.name && !showSettings;

  function saveName(e) {
    e.preventDefault();
    dispatch({ type: 'SET_USER', payload: { name: nameInput.trim() || 'Student' } });
    setShowNamePrompt(false);
  }

  function renderPage() {
    switch (page) {
      case 'dashboard': return <Dashboard setPage={setPage} />;
      case 'deadlines': return <DeadlineTracker />;
      case 'tasks': return <TaskManager />;
      case 'planner': return <StudyPlanner />;
      case 'focus': return <FocusMode />;
      case 'panic': return <PanicMode />;
      case 'report': return <WeeklyReport />;
      default: return <Dashboard setPage={setPage} />;
    }
  }

  return (
    <div className="app-shell">
      <div className="bg-mesh" />
      <div className="bg-orb orb-1" />
      <div className="bg-orb orb-2" />
      <div className="bg-orb orb-3" />

      <Topbar page={page} setPage={setPage} onOpenSettings={() => setShowSettings(true)} />

      <div className="layout">
        <Sidebar page={page} setPage={setPage} />
        <main className="content" key={page}>
          {renderPage()}
        </main>
      </div>

      <AIChat />
      <ToastContainer />

      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}

      {(needsName || showNamePrompt) && !state.user.name && (
        <div className="modal-overlay">
          <form className="card glass name-form" onSubmit={saveName} style={{ padding: '2rem' }}>
            <h2>Welcome to DeadlineZero</h2>
            <p className="muted">Your AI-powered study companion. What should we call you?</p>
            <input
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Enter your name"
              autoFocus
            />
            <button className="btn btn-primary" style={{ width: '100%' }}>
              🚀 Get Started
            </button>
            <p className="muted" style={{ fontSize: '0.78rem' }}>
              Tip: Set your Gemini API key in Settings to unlock AI features.
            </p>
          </form>
        </div>
      )}
    </div>
  );
}
