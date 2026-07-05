'use client';

interface PrincipleBreakdownProps {
  principles: {
    perceivable: number;
    operable: number;
    understandable: number;
    robust: number;
  };
}

interface PrincipleItem {
  key: keyof PrincipleBreakdownProps['principles'];
  label: string;
  description: string;
}

const PRINCIPLES: PrincipleItem[] = [
  { key: 'perceivable', label: 'Perceivable', description: 'Information presentable to all users' },
  { key: 'operable', label: 'Operable', description: 'UI components are navigable' },
  { key: 'understandable', label: 'Understandable', description: 'Content is readable and predictable' },
  { key: 'robust', label: 'Robust', description: 'Compatible with assistive technologies' },
];

function ScoreBar({ score }: { score: number }) {
  const color = score >= 75 ? 'bg-success-500' : score >= 50 ? 'bg-warning-500' : 'bg-danger-500';
  const textColor = score >= 75 ? 'text-success-600 dark:text-success-400' : score >= 50 ? 'text-warning-600 dark:text-warning-400' : 'text-danger-600 dark:text-danger-400';

  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
        <div
          className={`h-full rounded-full ${color} transition-all duration-1000 ease-out`}
          style={{ width: `${score}%` }}
          role="progressbar"
          aria-valuenow={score}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
      <span className={`text-sm font-semibold w-10 text-right tabular-nums ${textColor}`}>
        {score}
      </span>
    </div>
  );
}

export function PrincipleBreakdown({ principles }: PrincipleBreakdownProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
        WCAG Principles
      </h3>
      <dl className="space-y-4">
        {PRINCIPLES.map(({ key, label, description }) => (
          <div key={key}>
            <div className="flex items-center justify-between mb-1.5">
              <div>
                <dt className="text-sm font-medium text-slate-900 dark:text-slate-100">{label}</dt>
                <dd className="text-xs text-slate-500 dark:text-slate-400 sr-only">{description}</dd>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400">{description}</span>
            </div>
            <ScoreBar score={principles[key]} />
          </div>
        ))}
      </dl>
    </div>
  );
}
