import React from 'react';

interface BitDisplayProps {
  bits: string;
  label?: string;
  colorScheme?: 'blue' | 'purple' | 'emerald' | 'amber' | 'rose' | 'slate';
  highlightedBitIndex?: number | null;
  interactive?: boolean;
  onBitClick?: (bitIndex: number) => void;
  showIndices?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const BitDisplay: React.FC<BitDisplayProps> = ({
  bits,
  label,
  colorScheme = 'slate',
  highlightedBitIndex = null,
  interactive = false,
  onBitClick,
  showIndices = false,
  size = 'md',
}) => {
  const colorMap = {
    blue: {
      border: 'border-blue-500/30',
      bg: 'bg-blue-950/20',
      bitBg: 'bg-blue-950/40 text-blue-300 border-blue-500/40',
      bitOne: 'bg-blue-500/20 text-blue-200 border-blue-400/60 font-semibold',
    },
    purple: {
      border: 'border-purple-500/30',
      bg: 'bg-purple-950/20',
      bitBg: 'bg-purple-950/40 text-purple-300 border-purple-500/40',
      bitOne: 'bg-purple-500/20 text-purple-200 border-purple-400/60 font-semibold',
    },
    emerald: {
      border: 'border-emerald-500/30',
      bg: 'bg-emerald-950/20',
      bitBg: 'bg-emerald-950/40 text-emerald-300 border-emerald-500/40',
      bitOne: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/60 font-semibold',
    },
    amber: {
      border: 'border-amber-500/30',
      bg: 'bg-amber-950/20',
      bitBg: 'bg-amber-950/40 text-amber-300 border-amber-500/40',
      bitOne: 'bg-amber-500/20 text-amber-200 border-amber-400/60 font-semibold',
    },
    rose: {
      border: 'border-rose-500/30',
      bg: 'bg-rose-950/20',
      bitBg: 'bg-rose-950/40 text-rose-300 border-rose-500/40',
      bitOne: 'bg-rose-500/20 text-rose-200 border-rose-400/60 font-semibold',
    },
    slate: {
      border: 'border-slate-700/50',
      bg: 'bg-slate-900/60',
      bitBg: 'bg-slate-900 text-slate-300 border-slate-700',
      bitOne: 'bg-slate-800 text-slate-100 border-slate-600 font-semibold',
    },
  };

  const currentTheme = colorMap[colorScheme];

  const sizeClasses = {
    sm: 'w-6 h-7 text-xs',
    md: 'w-7 sm:w-8 h-8 sm:h-9 text-xs sm:text-sm',
    lg: 'w-8 sm:w-10 h-10 sm:h-12 text-sm sm:text-base font-bold',
  };

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
          {label}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-1 font-mono">
        {bits.split('').map((bit, idx) => {
          const isFlipped = highlightedBitIndex === idx;
          const isOne = bit === '1';

          return (
            <div key={idx} className="flex flex-col items-center gap-0.5">
              {showIndices && (
                <span className="text-[9px] text-slate-500 font-mono">
                  {idx}
                </span>
              )}
              <button
                type="button"
                disabled={!interactive}
                onClick={() => interactive && onBitClick && onBitClick(idx)}
                className={`
                  ${sizeClasses[size]}
                  flex items-center justify-center rounded border transition-all select-none
                  ${
                    isFlipped
                      ? 'bg-rose-600 text-white border-rose-400 shadow-md shadow-rose-900/50 scale-105 ring-2 ring-rose-400'
                      : isOne
                      ? currentTheme.bitOne
                      : currentTheme.bitBg
                  }
                  ${interactive ? 'cursor-pointer hover:scale-105 active:scale-95' : 'cursor-default'}
                `}
                title={
                  interactive
                    ? `Click to toggle bit ${idx} (currently ${bit})`
                    : `Bit ${idx}: ${bit}`
                }
              >
                {bit}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};