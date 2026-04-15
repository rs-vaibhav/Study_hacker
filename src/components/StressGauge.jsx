import { useEffect, useRef } from 'react';

export default function StressGauge({ value = 0, size = 180, label = 'Stress' }) {
  const ref = useRef(null);
  const clampedValue = Math.min(100, Math.max(0, value));
  const radius = (size - 20) / 2;
  const circumference = Math.PI * radius; // Half circle
  const offset = circumference - (clampedValue / 100) * circumference;

  const color =
    clampedValue > 70 ? 'var(--danger)' : clampedValue > 40 ? 'var(--warning)' : 'var(--success)';

  const statusText =
    clampedValue > 70 ? 'High Stress' : clampedValue > 40 ? 'Moderate' : 'Relaxed';

  const statusEmoji = clampedValue > 70 ? '😰' : clampedValue > 40 ? '😐' : '😌';

  return (
    <div style={{ textAlign: 'center' }}>
      <svg width={size} height={size / 2 + 30} viewBox={`0 0 ${size} ${size / 2 + 30}`}>
        <defs>
          <linearGradient id="stressGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--success)" />
            <stop offset="50%" stopColor="var(--warning)" />
            <stop offset="100%" stopColor="var(--danger)" />
          </linearGradient>
        </defs>
        {/* Background arc */}
        <path
          d={`M ${10} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - 10} ${size / 2}`}
          fill="none"
          stroke="var(--surface-2)"
          strokeWidth="8"
          strokeLinecap="round"
        />
        {/* Filled arc */}
        <path
          ref={ref}
          d={`M ${10} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - 10} ${size / 2}`}
          fill="none"
          stroke="url(#stressGrad)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.16, 1, 0.3, 1)' }}
        />
        {/* Value text */}
        <text
          x={size / 2}
          y={size / 2 - 12}
          textAnchor="middle"
          fill="var(--text)"
          fontSize="28"
          fontWeight="900"
          fontFamily="Inter, sans-serif"
        >
          {clampedValue}%
        </text>
        {/* Status */}
        <text
          x={size / 2}
          y={size / 2 + 14}
          textAnchor="middle"
          fill="var(--text-muted)"
          fontSize="13"
          fontWeight="500"
          fontFamily="Inter, sans-serif"
        >
          {statusEmoji} {statusText}
        </text>
      </svg>
    </div>
  );
}
