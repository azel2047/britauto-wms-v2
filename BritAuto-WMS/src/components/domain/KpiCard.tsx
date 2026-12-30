import React from 'react';
import { RollingNumber } from '../ui/MotionPrimitives';
import {
  FamilyCharacter,
  FAMILY_CHARACTER_THEMES,
  type FamilyCharacterKind,
} from './FamilyCharacters';

export interface KpiCardProps {
  label: string;
  value: string | number;
  icon?: React.ElementType;
  character?: FamilyCharacterKind;
  delta?: {
    text: string;
    trend: 'up' | 'down' | 'neutral';
  };
  caption?: string;
  onNavigate?: () => void;
  className?: string;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  label,
  value,
  icon: Icon,
  character,
  delta,
  caption,
  onNavigate,
  className = '',
}) => {
  const interactive = Boolean(onNavigate);

  return (
    <div
      onClick={onNavigate}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      onKeyDown={
        interactive
          ? e => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onNavigate?.();
              }
            }
          : undefined
      }
      className={`rounded-[20px] bg-[var(--ba-surface)] border border-[var(--ba-border)] p-5 flex items-start justify-between gap-3 spring-card shadow-[var(--shadow-xs)] ${
        interactive ? 'cursor-pointer hover:border-[var(--ba-border-strong)] hover:-translate-y-[2px]' : ''
      } ${className}`}
    >
      <div className="min-w-0 flex-1">
        <span className="text-[12.5px] font-medium text-[var(--ba-ink-secondary)] block truncate">
          {label}
        </span>
        <div className="font-display text-[28px] sm:text-[32px] font-medium text-[var(--ba-ink)] leading-tight tracking-[-0.03em] tabular-nums mt-1.5">
          {typeof value === 'number' ? <RollingNumber value={value} /> : value}
        </div>
        {(delta || caption) && (
          <div className="flex items-center flex-wrap gap-1.5 mt-2">
            {delta && (
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[var(--ba-inset)] text-[var(--ba-ink)] font-mono text-[10.5px] font-semibold tabular-nums">
                <span>{delta.trend === 'up' ? '↗' : delta.trend === 'down' ? '↘' : '→'}</span>
                <span>{delta.text}</span>
              </span>
            )}
            {caption && (
              <span className="text-[12px] text-[var(--ba-ink-muted)] truncate">
                {caption}
              </span>
            )}
          </div>
        )}
      </div>

      {character ? (
        <div
          className="w-12 h-12 rounded-[16px] flex items-center justify-center shrink-0"
          style={{ background: FAMILY_CHARACTER_THEMES[character].soft }}
        >
          <FamilyCharacter kind={character} className="w-10 h-10" />
        </div>
      ) : Icon ? (
        <div className="w-10 h-10 rounded-full bg-[var(--ba-accent-soft)] text-[var(--ba-primary)] flex items-center justify-center shrink-0">
          <Icon className="w-4.5 h-4.5 stroke-[1.9]" aria-hidden="true" />
        </div>
      ) : null}
    </div>
  );
};
