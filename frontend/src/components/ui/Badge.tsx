import { HTMLAttributes } from 'react';
import { cn, getSeverityColor } from '@/lib/utils';
import type { Severity } from '@/types';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'severity' | 'outline';
  severity?: Severity;
  color?: 'green' | 'amber' | 'red' | 'blue' | 'indigo';
}

export function Badge({ className, variant = 'default', severity, color, ...props }: BadgeProps) {
  const base = 'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border';

  if (severity) {
    return (
      <span
        className={cn(base, getSeverityColor(severity), className)}
        {...props}
      />
    );
  }

  const colors = {
    green: 'bg-success-100 text-success-700 border-success-200 dark:bg-success-900/30 dark:text-success-400 dark:border-success-800',
    amber: 'bg-warning-100 text-warning-700 border-warning-200 dark:bg-warning-900/30 dark:text-warning-400 dark:border-warning-800',
    red: 'bg-danger-100 text-danger-700 border-danger-200 dark:bg-danger-900/30 dark:text-danger-400 dark:border-danger-800',
    blue: 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800',
    indigo: 'bg-primary-100 text-primary-700 border-primary-200 dark:bg-primary-900/30 dark:text-primary-400 dark:border-primary-800',
  };

  const defaultStyle = 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';

  return (
    <span
      className={cn(base, color ? colors[color] : defaultStyle, className)}
      {...props}
    />
  );
}
