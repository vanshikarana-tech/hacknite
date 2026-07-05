'use client';

import { useEffect, useState } from 'react';

interface ScoreGaugeProps {
  score: number;
  size?: number;
  strokeWidth?: number;
}

export function ScoreGauge({ score, size = 180, strokeWidth = 14 }: ScoreGaugeProps) {
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      const duration = 1000;
      const steps = 60;
      const increment = score / steps;
      let current = 0;
      const interval = setInterval(() => {
        current = Math.min(current + increment, score);
        setAnimatedScore(Math.round(current));
        if (current >= score) clearInterval(interval);
      }, duration / steps);
      return () => clearInterval(interval);
    }, 200);
    return () => clearTimeout(timer);
  }, [score]);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedScore / 100) * circumference;
  const cx = size / 2;
  const cy = size / 2;

  const color = score >= 75 ? '#16a34a' : score >= 50 ? '#d97706' : '#dc2626';
  const bgColor = score >= 75 ? '#dcfce7' : score >= 50 ? '#fef3c7' : '#fee2e2';
  const label = score >= 75 ? 'Good' : score >= 50 ? 'Fair' : 'Poor';

  return (
    <div className="flex flex-col items-center gap-2" aria-label={`Accessibility score: ${score} out of 100 — ${label}`}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-hidden="true"
      >
        {/* Background circle */}
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke={bgColor}
          strokeWidth={strokeWidth}
          className="dark:opacity-20"
        />
        {/* Score arc */}
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${cx} ${cy})`}
          style={{ transition: 'stroke-dashoffset 1s ease-out' }}
        />
        {/* Score text */}
        <text x={cx} y={cy - 8} textAnchor="middle" fontSize="38" fontWeight="bold" fill={color} fontFamily="Inter, sans-serif">
          {animatedScore}
        </text>
        <text x={cx} y={cy + 14} textAnchor="middle" fontSize="13" fill="#94a3b8" fontFamily="Inter, sans-serif">
          / 100
        </text>
        <text x={cx} y={cy + 32} textAnchor="middle" fontSize="12" fontWeight="600" fill={color} fontFamily="Inter, sans-serif">
          {label}
        </text>
      </svg>
      <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Accessibility Score</p>
    </div>
  );
}
