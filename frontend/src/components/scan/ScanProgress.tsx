'use client';

import { useEffect, useState } from 'react';

const steps = [
  { label: 'Connecting to target', duration: 1500 },
  { label: 'Capturing screenshot', duration: 2000 },
  { label: 'Extracting DOM structure', duration: 1500 },
  { label: 'Analyzing with AI', duration: 3000 },
  { label: 'Computing WCAG scores', duration: 1000 },
  { label: 'Generating report', duration: 500 },
];

export function ScanProgress() {
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let stepIndex = 0;
    let totalTime = 0;
    const totalDuration = steps.reduce((s, step) => s + step.duration, 0);

    const advanceStep = () => {
      if (stepIndex >= steps.length - 1) return;
      totalTime += steps[stepIndex].duration;
      stepIndex++;
      setCurrentStep(stepIndex);
      setProgress(Math.min(95, (totalTime / totalDuration) * 100));
      setTimeout(advanceStep, steps[stepIndex].duration);
    };

    const timer = setTimeout(advanceStep, steps[0].duration);
    const progressInterval = setInterval(() => {
      setProgress((prev) => Math.min(prev + 0.5, 95));
    }, 200);

    return () => {
      clearTimeout(timer);
      clearInterval(progressInterval);
    };
  }, []);

  return (
    <div className="space-y-6" aria-live="polite" aria-label="Scan progress">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-primary-500 animate-pulse" aria-hidden="true" />
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {steps[currentStep]?.label}
          </span>
        </div>
      </div>

      <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden" role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}>
        <div
          className="h-full bg-gradient-to-r from-primary-500 to-purple-500 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {steps.map((step, index) => (
          <div
            key={step.label}
            className={`flex items-center gap-2 p-2 rounded-lg text-xs transition-all duration-300 ${
              index < currentStep
                ? 'text-success-600 dark:text-success-400'
                : index === currentStep
                ? 'text-primary-600 dark:text-primary-400 font-medium'
                : 'text-slate-400 dark:text-slate-600'
            }`}
            aria-current={index === currentStep ? 'step' : undefined}
          >
            <span className={`w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 text-xs ${
              index < currentStep ? 'bg-success-100 dark:bg-success-900/30' :
              index === currentStep ? 'bg-primary-100 dark:bg-primary-900/30 animate-pulse' :
              'bg-slate-100 dark:bg-slate-800'
            }`} aria-hidden="true">
              {index < currentStep ? '✓' : index === currentStep ? '●' : '○'}
            </span>
            {step.label}
          </div>
        ))}
      </div>
    </div>
  );
}
