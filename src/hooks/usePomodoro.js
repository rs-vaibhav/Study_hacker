import { useState, useEffect, useCallback, useRef } from 'react';

function playBeep(frequency = 660, duration = 200, count = 3) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    for (let i = 0; i < count; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = frequency;
      osc.type = 'sine';
      gain.gain.setValueAtTime(0.3, ctx.currentTime + i * 0.3);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.3 + duration / 1000);
      osc.start(ctx.currentTime + i * 0.3);
      osc.stop(ctx.currentTime + i * 0.3 + duration / 1000);
    }
  } catch {
    // Audio not available
  }
}

export function usePomodoro(workMinutes = 25, breakMinutes = 5) {
  const [phase, setPhase] = useState('work'); // 'work' | 'break'
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(workMinutes * 60);
  const [message, setMessage] = useState('');
  const onSessionComplete = useRef(null);

  // Reset timer when settings change
  useEffect(() => {
    if (!running) {
      setSeconds(phase === 'work' ? workMinutes * 60 : breakMinutes * 60);
    }
  }, [workMinutes, breakMinutes]);

  useEffect(() => {
    if (!running) return;

    const timer = setInterval(() => {
      setSeconds((s) => {
        if (s > 1) return s - 1;

        playBeep();

        if (phase === 'work') {
          setPhase('break');
          setMessage('Great work session! Take a breather. 🎉');
          onSessionComplete.current?.();
          return breakMinutes * 60;
        }

        setPhase('work');
        setMessage('Break complete. Ready for another sprint! 💪');
        return workMinutes * 60;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [running, phase, workMinutes, breakMinutes]);

  const toggle = useCallback(() => setRunning((r) => !r), []);

  const reset = useCallback(() => {
    setRunning(false);
    setPhase('work');
    setSeconds(workMinutes * 60);
    setMessage('');
  }, [workMinutes]);

  const minutes = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');
  const progress = phase === 'work'
    ? 1 - seconds / (workMinutes * 60)
    : 1 - seconds / (breakMinutes * 60);

  return {
    phase,
    running,
    seconds,
    minutes,
    secs,
    progress,
    message,
    toggle,
    reset,
    onSessionComplete,
  };
}
