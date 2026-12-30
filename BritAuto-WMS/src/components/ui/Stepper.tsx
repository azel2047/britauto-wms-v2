import React from 'react';
import { Check } from 'lucide-react';

export interface StepItem {
  number: number;
  label: string;
}

export const Stepper: React.FC<{
  steps: StepItem[];
  currentStep: number;
  className?: string;
}> = ({ steps, currentStep, className = '' }) => {
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {steps.map((st, idx) => {
        const isDone = st.number < currentStep;
        const isCurrent = st.number === currentStep;

        return (
          <React.Fragment key={st.number}>
            <div className="flex items-center gap-2">
              <div
                className={`w-6 h-6 rounded-[10px] flex items-center justify-center font-mono text-[11.5px] font-semibold transition-colors ${
                  isDone
                    ? 'bg-[var(--ba-success)] text-white'
                    : isCurrent
                    ? 'bg-[var(--ba-primary)] text-[var(--ba-on-primary)]'
                    : 'bg-[var(--ba-inset)] text-[var(--ba-ink-muted)] border border-[var(--ba-border)]'
                }`}
              >
                {isDone ? <Check className="w-3.5 h-3.5 stroke-[2.5]" /> : st.number}
              </div>
              <span
                className={`text-[12.5px] font-semibold ${
                  isCurrent ? 'text-[var(--ba-ink)]' : 'text-[var(--ba-ink-muted)]'
                }`}
              >
                {st.label}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <div className="w-5 h-[1.5px] bg-[var(--ba-border)] rounded-full mx-0.5" />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};
