import React, { useState, useEffect } from 'react';
import { AdditionStep } from '../types';
import { CornerDownLeft, Play, Pause, RotateCcw, FastForward } from 'lucide-react';

interface BinaryAdditionViewProps {
  step: AdditionStep;
  colorScheme?: 'blue' | 'emerald';
  isActiveStep?: boolean;
}

export const BinaryAdditionView: React.FC<BinaryAdditionViewProps> = ({
  step,
  colorScheme = 'blue',
  isActiveStep = true,
}) => {
  const isBlue = colorScheme === 'blue';
  const n = step.operand1Bits.length;
  const isFirstAddition = step.id === 1;

  const [simColIndex, setSimColIndex] = useState<number | null>(null);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);

  useEffect(() => {
    if (isActiveStep) {
      setSimColIndex(n - 1);
      setIsSimulating(true);
    } else {
      setSimColIndex(-2);
      setIsSimulating(false);
    }
  }, [isActiveStep, step.id, step.operand1Bits, step.operand2Bits, n]);

  useEffect(() => {
    if (!isSimulating || simColIndex === null || simColIndex === -2) return;

    const timer = setInterval(() => {
      setSimColIndex((prev) => {
        if (prev === null) return n - 1;
        if (prev > 0) {
          return prev - 1;
        }
        if (prev === 0) {
          if (step.carryOut > 0) {
            return -1;
          }
          setIsSimulating(false);
          return -2;
        }
        if (prev === -1) {
          setIsSimulating(false);
          return -2;
        }
        return -2;
      });
    }, 650);

    return () => clearInterval(timer);
  }, [isSimulating, simColIndex, n, step.carryOut]);

  const handleStartSim = () => {
    setSimColIndex(n - 1);
    setIsSimulating(true);
  };

  const handleStepCol = () => {
    setIsSimulating(false);
    setSimColIndex((prev) => {
      if (prev === null || prev === -2) return n - 1;
      if (prev > 0) return prev - 1;
      if (prev === 0) {
        if (step.carryOut > 0) return -1;
        return -2;
      }
      return -2;
    });
  };

  const handleSkipToEnd = () => {
    setSimColIndex(-2);
    setIsSimulating(false);
  };

  const finalResultLabel = isFirstAddition
    ? 'Final Sum (Total Sum of Both Frames):'
    : 'Final Sum (Total Sum of Frames):';

  const currentColDetails = (() => {
    if (simColIndex === null || simColIndex < 0) return null;
    const bit1 = parseInt(step.operand1Bits[simColIndex], 10);
    const bit2 = parseInt(step.operand2Bits[simColIndex], 10);
    const carryIn = step.columnCarries[simColIndex] || 0;
    const total = bit1 + bit2 + carryIn;
    const sumBit = total % 2;
    const carryOut = Math.floor(total / 2);
    return {
      col: simColIndex,
      bitPosition: n - 1 - simColIndex,
      bit1,
      bit2,
      carryIn,
      total,
      sumBit,
      carryOut,
    };
  })();

  const isCompleted = simColIndex === -2 || simColIndex === null;

  return (
    <div
      className={`p-4 sm:p-5 rounded-xl border ${
        isBlue ? 'border-blue-500/30 bg-blue-950/20' : 'border-emerald-500/30 bg-emerald-950/20'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3 pb-2.5 border-b border-slate-800">
        <div>
          <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <span>{step.label}</span>
            {isFirstAddition && (
              <span className="text-[10px] font-bold text-blue-300 bg-blue-900/60 border border-blue-400/50 px-2 py-0.5 rounded-full">
                STEP 2: ADDITION
              </span>
            )}
          </h4>
          <span className="text-[11px] font-mono text-slate-400">
            {isFirstAddition
              ? 'Binary Addition of Frame 1 and Frame 2 with 1\'s Complement Carry Wrap'
              : `Binary Addition Step ${step.id} with Carry Wrap`}
          </span>
        </div>

        <div className="flex items-center gap-1.5 self-start sm:self-auto flex-wrap">
          {isCompleted ? (
            <button
              type="button"
              onClick={handleStartSim}
              className="px-2.5 py-1 text-xs font-semibold text-blue-200 bg-blue-900/60 hover:bg-blue-800/70 border border-blue-400/50 rounded-lg transition-colors flex items-center gap-1 cursor-pointer active:scale-95 shadow-sm"
              title="Replay column-by-column bit addition from LSB"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Replay Live Bit Addition</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setIsSimulating((prev) => !prev)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg border flex items-center gap-1 cursor-pointer ${
                  isSimulating
                    ? 'bg-amber-900/60 text-amber-200 border-amber-500/50'
                    : 'bg-blue-900/60 text-blue-200 border-blue-400/50'
                }`}
              >
                {isSimulating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isSimulating ? 'Pause' : 'Resume'}</span>
              </button>

              <button
                type="button"
                onClick={handleStepCol}
                className="px-2 py-1 text-xs text-slate-300 hover:text-white bg-slate-800 border border-slate-700 rounded-lg flex items-center gap-1 cursor-pointer"
                title="Advance to next column (left)"
              >
                <FastForward className="w-3.5 h-3.5" />
                <span>Next Col</span>
              </button>

              <button
                type="button"
                onClick={handleSkipToEnd}
                className="px-2 py-1 text-xs text-slate-400 hover:text-slate-200 bg-slate-800 border border-slate-700 rounded-lg cursor-pointer"
                title="Show full addition table"
              >
                Skip to End
              </button>
            </>
          )}
        </div>
      </div>

      <div className="font-mono text-sm max-w-lg mx-auto py-2">
        <div className="flex items-center gap-1.5 justify-end text-xs text-amber-400/90 mb-1">
          <span className="text-[10px] text-amber-400/90 uppercase tracking-wider mr-2 font-sans font-bold">
            Carries Generated:
          </span>

          <div
            className={`w-7 h-5 flex items-center justify-center font-bold ${
              simColIndex === 0 || simColIndex === -1 ? 'ring-2 ring-amber-400 rounded bg-amber-500/20' : ''
            }`}
          >
            {(isCompleted || simColIndex === -1 || (simColIndex !== null && simColIndex <= 0)) && step.carryOut > 0 ? (
              <span className="px-1 bg-amber-500/30 border border-amber-500/60 rounded text-amber-300 font-bold animate-pulse">
                1
              </span>
            ) : (
              <span className="text-slate-700">·</span>
            )}
          </div>

          {step.columnCarries.map((c, idx) => {
            const isColActive = simColIndex === idx;
            const isCarryRevealed = isCompleted || (simColIndex !== null && simColIndex <= idx);

            return (
              <div
                key={idx}
                className={`w-7 h-5 flex items-center justify-center transition-all ${
                  isColActive && isCarryRevealed && c > 0
                    ? 'ring-2 ring-amber-400 rounded bg-amber-500/30 scale-110 font-bold'
                    : ''
                }`}
              >
                {isCarryRevealed ? (
                  c > 0 ? (
                    <span className="text-amber-400 font-semibold">{c}</span>
                  ) : (
                    <span className="text-slate-700 text-[10px]">0</span>
                  )
                ) : (
                  <span className="text-slate-700 text-[10px]">·</span>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 justify-end">
          <span className="text-[11px] text-slate-400 truncate max-w-[150px] mr-2 font-sans text-right">
            {step.operand1Name}:
          </span>
          <div className="w-7 h-7"></div>
          {step.operand1Bits.split('').map((bit, idx) => {
            const isColActive = simColIndex === idx;
            return (
              <div
                key={idx}
                className={`w-7 h-7 flex items-center justify-center rounded border transition-all ${
                  isColActive
                    ? 'ring-2 ring-blue-400 scale-110 font-bold z-10 bg-blue-500/40 border-blue-300 text-white shadow-md shadow-blue-500/40'
                    : ''
                } ${
                  bit === '1'
                    ? isBlue
                      ? 'bg-blue-500/20 border-blue-500/40 text-blue-200'
                      : 'bg-emerald-500/20 border-emerald-500/40 text-emerald-200'
                    : 'bg-slate-900 border-slate-700 text-slate-400'
                }`}
              >
                {bit}
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 justify-end mt-1">
          <span className="text-amber-400 font-bold text-base mr-1">+</span>
          <span className="text-[11px] text-slate-400 truncate max-w-[150px] mr-2 font-sans text-right">
            {step.operand2Name}:
          </span>
          <div className="w-7 h-7"></div>
          {step.operand2Bits.split('').map((bit, idx) => {
            const isColActive = simColIndex === idx;
            return (
              <div
                key={idx}
                className={`w-7 h-7 flex items-center justify-center rounded border transition-all ${
                  isColActive
                    ? 'ring-2 ring-blue-400 scale-110 font-bold z-10 bg-blue-500/40 border-blue-300 text-white shadow-md shadow-blue-500/40'
                    : ''
                } ${
                  bit === '1'
                    ? isBlue
                      ? 'bg-blue-500/20 border-blue-500/40 text-blue-200'
                      : 'bg-emerald-500/20 border-emerald-500/40 text-emerald-200'
                    : 'bg-slate-900 border-slate-700 text-slate-400'
                }`}
              >
                {bit}
              </div>
            );
          })}
        </div>

        <div className="my-2 border-t-2 border-slate-700"></div>

        <div className="flex items-center gap-1.5 justify-end">
          <span className="text-[11px] text-slate-300 font-semibold mr-2 font-sans text-right">
            {step.carryOut > 0 ? 'Intermediate Sum (Raw):' : finalResultLabel}
          </span>

          <div className="w-7 h-7 flex items-center justify-center">
            {step.carryOut > 0 && (isCompleted || simColIndex === -1 || (simColIndex !== null && simColIndex <= 0)) ? (
              <span
                className={`w-7 h-7 flex items-center justify-center rounded bg-amber-500 text-slate-950 font-bold shadow-sm shadow-amber-500/50 ${
                  simColIndex === -1 ? 'ring-2 ring-amber-300 scale-110 animate-bounce' : ''
                }`}
                title="Overflow Carry Bit (will be wrapped around to LSB)"
              >
                1
              </span>
            ) : (
              <span className="text-slate-700"></span>
            )}
          </div>

          {step.rawSumBits.split('').map((bit, idx) => {
            const isColActive = simColIndex === idx;
            const isComputed = isCompleted || (simColIndex !== null && (simColIndex < 0 || idx >= simColIndex));

            return (
              <div
                key={idx}
                className={`w-7 h-7 flex items-center justify-center rounded transition-all font-semibold ${
                  isColActive
                    ? 'ring-2 ring-amber-400 scale-110 font-bold bg-amber-500/30 text-amber-200'
                    : ''
                } ${
                  isComputed
                    ? 'bg-slate-800 border border-slate-700 text-slate-100'
                    : 'bg-slate-950/40 border border-slate-800 text-slate-600'
                }`}
              >
                {isComputed ? bit : '·'}
              </div>
            );
          })}
        </div>

        {step.carryOut > 0 && (
          <div
            className={`mt-3 pt-2 border-t border-dashed transition-all ${
              simColIndex === -1 ? 'border-amber-400 ring-2 ring-amber-400/60 rounded-lg p-2.5 bg-amber-950/20' : 'border-amber-500/40'
            }`}
          >
            <div className="flex items-center justify-between text-xs text-amber-300 mb-1 px-1">
              <span className="flex items-center gap-1.5 font-semibold">
                <CornerDownLeft className="w-4 h-4 text-amber-400" />
                End-Around Carry: Wrap overflow bit (1) to LSB (+1)
              </span>
              {simColIndex === -1 && (
                <span className="text-[10px] font-bold text-amber-300 bg-amber-900/70 px-2 py-0.5 rounded animate-pulse">
                  WRAPPING CARRY...
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 justify-end mt-1 text-amber-300">
              <span className="text-amber-400 font-bold text-base mr-1">+</span>
              <span className="text-[11px] text-amber-400/90 mr-2 font-sans text-right">
                Wrap Carry:
              </span>
              <div className="w-7 h-7"></div>
              {Array.from({ length: n - 1 }).map((_, i) => (
                <div key={i} className="w-7 h-7 flex items-center justify-center text-slate-700">
                  ·
                </div>
              ))}
              <div
                className={`w-7 h-7 flex items-center justify-center rounded bg-amber-500/30 border border-amber-400 text-amber-200 font-bold ${
                  simColIndex === -1 ? 'ring-2 ring-amber-300 scale-110 animate-bounce' : ''
                }`}
              >
                1
              </div>
            </div>

            <div className="my-1.5 border-t border-slate-700"></div>

            <div className="flex items-center gap-1.5 justify-end">
              <span className="text-[11px] font-bold text-slate-100 mr-2 font-sans text-right">
                {finalResultLabel}
              </span>
              <div className="w-7 h-7"></div>
              {step.finalSumBits.split('').map((bit, idx) => (
                <div
                  key={idx}
                  className={`w-7 h-7 flex items-center justify-center rounded font-bold border transition-all ${
                    isCompleted
                      ? isBlue
                        ? 'bg-blue-600 text-white border-blue-400 shadow-sm shadow-blue-500/30'
                        : 'bg-emerald-600 text-white border-emerald-400 shadow-sm shadow-emerald-500/30'
                      : 'bg-slate-900/60 border-slate-800 text-slate-500'
                  }`}
                >
                  {isCompleted ? bit : '·'}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {currentColDetails && (
        <div className="mt-3 p-3 rounded-lg bg-blue-950/80 border border-blue-400/50 text-xs text-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 font-mono shadow-md animate-in fade-in">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-amber-300 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-500/40">
              Col {currentColDetails.col} (Bit {currentColDetails.bitPosition} from LSB):
            </span>
            <span>
              {currentColDetails.bit1} + {currentColDetails.bit2}
              {currentColDetails.carryIn > 0 ? ` + ${currentColDetails.carryIn} (carry)` : ''} ={' '}
              <strong className="text-white text-sm">{currentColDetails.total}</strong>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-slate-200">
              Sum Bit = <strong className="text-emerald-300 text-sm">{currentColDetails.sumBit}</strong>
            </span>
            <span className="text-slate-200">
              Carry Out ={' '}
              <strong className={currentColDetails.carryOut > 0 ? 'text-amber-400 font-bold text-sm' : 'text-slate-400'}>
                {currentColDetails.carryOut}
              </strong>
            </span>
          </div>
        </div>
      )}

      {simColIndex === -1 && (
        <div className="mt-3 p-3 rounded-lg bg-amber-950/80 border border-amber-400/60 text-xs text-amber-200 flex items-center justify-between gap-2 font-mono shadow-md animate-in fade-in">
          <div className="flex items-center gap-2">
            <CornerDownLeft className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              End-Around Carry: Overflow carry (1) from MSB wraps around to LSB (+1).
            </span>
          </div>
          <span className="font-bold text-white bg-amber-900/60 px-2 py-0.5 rounded border border-amber-500/40">
            {step.rawSumBits} + 1 = {step.finalSumBits}
          </span>
        </div>
      )}

      <div className="mt-3 p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 text-xs text-slate-300 flex items-start gap-2">
        <span className="text-amber-400 shrink-0 font-bold">ℹ</span>
        <span>
          {isFirstAddition
            ? step.carryOut > 0
              ? `Adding Frame 1 and Frame 2 produced an overflow carry of 1. In 1's complement addition, the overflow carry is wrapped around to the LSB, yielding the Total Sum of Both Frames (${step.finalSumBits}).`
              : `Adding Frame 1 and Frame 2 completed without carry overflow. The Total Sum of Both Frames is ${step.finalSumBits}.`
            : step.description}
        </span>
      </div>
    </div>
  );
};