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
    <div className={`flex items-center gap-2 ${className}`}>
      {steps.map((st, idx) => {
        const isDone = st.number < currentStep;
        const isCurrent = st.number === currentStep;

        return (
          <React.Fragment key={st.number}>
            <div className="flex items-center gap-2.5">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center font-mono text-[12px] font-semibold transition-colors ${
                  isDone
                    ? 'bg-[#166534] text-white'
                    : isCurrent
                    ? 'bg-[#CC4317] text-white'
                    : 'bg-[#F3F2F0] text-[#6B6B6B]'
                }`}
              >
                {isDone ? <Check className="w-3.5 h-3.5 stroke-[2.5]" /> : st.number}
              </div>
              <span
                className={`text-[13px] font-semibold ${
                  isCurrent ? 'text-[#111111]' : 'text-[#6B6B6B]'
                }`}
              >
                {st.label}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <div className="w-6 h-[1.5px] bg-[#E7E5E2] rounded-full mx-1" />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};
