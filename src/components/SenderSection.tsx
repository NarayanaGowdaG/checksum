import React from 'react';
import { AdditionStep } from '../types';
import { BitDisplay } from './BitDisplay';
import { BinaryAdditionView } from './BinaryAdditionView';
import { CheckCircle2, ChevronRight, Lock, Shuffle } from 'lucide-react';

interface SenderSectionProps {
  frames: string[];
  steps: AdditionStep[];
  finalSum: string;
  checksum: string;
  currentStep: number;
  numBits: number;
  isActive?: boolean;
  onUpdateFrame: (frameIndex: number, newBits: string) => void;
  onRandomizeFrame: (frameIndex: number) => void;
  onRandomizeAll: () => void;
}

export const SenderSection: React.FC<SenderSectionProps> = ({
  frames,
  steps,
  finalSum,
  checksum,
  currentStep,
  numBits,
  isActive = false,
  onUpdateFrame,
  onRandomizeFrame,
  onRandomizeAll,
}) => {
  const numFrames = frames.length;
  const isBitsEntryStep = currentStep === 1;
  const isSenderAdditionPhase = currentStep >= 2 && currentStep <= numFrames;
  const isChecksumStep = currentStep === numFrames + 1;
  const isChecksumRevealed = currentStep >= numFrames + 1;

  const activeAdditionIndex = Math.min(
    Math.max(0, currentStep - 2),
    Math.max(0, steps.length - 1)
  );

  const applyPreset = (patternType: 'alternating' | 'allOnes' | 'allZeros') => {
    frames.forEach((_, idx) => {
      let pattern = '';
      if (patternType === 'alternating') {
        pattern = Array.from({ length: numBits }, (_, i) => (i % 2 === 0 ? '1' : '0')).join('');
      } else if (patternType === 'allOnes') {
        pattern = '1'.repeat(numBits);
      } else {
        pattern = '0'.repeat(numBits);
      }
      onUpdateFrame(idx, pattern);
    });
  };

  return (
    <div
      className={`bg-slate-900/80 rounded-2xl p-5 sm:p-6 shadow-xl flex flex-col gap-6 relative overflow-hidden transition-all duration-300 border ${
        isActive
          ? 'border-blue-400 ring-2 ring-blue-500/40 shadow-blue-950/60'
          : 'border-blue-500/30'
      }`}
    >
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-sky-400 to-indigo-500"></div>

      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-3 h-3 rounded-full bg-blue-500 ring-4 ring-blue-500/20"></div>
          <h2 className="text-base font-bold text-slate-100 uppercase tracking-wider">
            Sender Node (Data Preparation &amp; Checksum)
          </h2>
        </div>
        <div className="flex items-center gap-2">
          {isActive && (
            <span className="text-xs font-bold text-blue-300 font-mono bg-blue-950/80 px-2.5 py-1 rounded-md border border-blue-400/50 flex items-center gap-1.5 animate-pulse">
              <span className="w-2 h-2 rounded-full bg-blue-400"></span>
              ACTIVE STAGE
            </span>
          )}
        </div>
      </div>

      <div
        id="step-1-bits-entry"
        className={`flex flex-col gap-4 p-4 rounded-xl transition-all scroll-mt-24 ${
          isBitsEntryStep
            ? 'bg-blue-950/30 border-2 border-blue-400 ring-2 ring-blue-500/40 shadow-lg shadow-blue-950/50'
            : 'bg-slate-950/60 border border-slate-800'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
              1
            </span>
            <span className="text-sm font-bold text-slate-100 uppercase tracking-wider">
              First Step – Enter Frame Bits
            </span>
            {isBitsEntryStep && (
              <span className="text-[10px] font-bold text-blue-300 bg-blue-900/60 border border-blue-400/50 px-2 py-0.5 rounded-full animate-pulse">
                CURRENT STEP
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] text-slate-500 mr-1 font-sans">Presets:</span>
            <button
              type="button"
              onClick={() => applyPreset('alternating')}
              className="px-2 py-0.5 text-[11px] font-mono text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded transition-colors"
              title="Fill alternating 10101010"
            >
              1010...
            </button>
            <button
              type="button"
              onClick={() => applyPreset('allOnes')}
              className="px-2 py-0.5 text-[11px] font-mono text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded transition-colors"
              title="Fill all 1s"
            >
              1111...
            </button>
            <button
              type="button"
              onClick={onRandomizeAll}
              className="px-2.5 py-1 text-xs font-medium text-blue-300 hover:text-white bg-blue-900/60 hover:bg-blue-800/70 border border-blue-400/40 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ml-1"
            >
              <Shuffle className="w-3 h-3" />
              <span>Randomize All</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {frames.map((frameBits, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-col gap-2.5 hover:border-blue-500/40 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-blue-300 font-mono">
                  Frame {idx + 1}
                </span>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-slate-500">
                    {frameBits.length}/{numBits} bits
                  </span>
                  <button
                    type="button"
                    onClick={() => onRandomizeFrame(idx)}
                    className="p-1 rounded text-slate-400 hover:text-blue-300 hover:bg-slate-800 transition-colors"
                    title={`Randomize Frame ${idx + 1}`}
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={frameBits}
                    maxLength={numBits}
                    onChange={(e) => {
                      const sanitized = e.target.value.replace(/[^01]/g, '');
                      onUpdateFrame(idx, sanitized);
                    }}
                    placeholder={`Enter ${numBits} bits (e.g. 10110011)`}
                    className="w-full bg-slate-950 border border-slate-700 focus:border-blue-400 focus:ring-1 focus:ring-blue-400 rounded-lg px-2.5 py-1 text-xs sm:text-sm font-mono tracking-widest text-blue-200 outline-none transition-all"
                  />
                  {frameBits.length < numBits && (
                    <span className="absolute right-2 top-1.5 text-[10px] text-amber-400 font-mono">
                      Need {numBits - frameBits.length} more
                    </span>
                  )}
                </div>
              </div>

              <div className="pt-1 border-t border-slate-800/80 flex items-center justify-between">
                <span className="text-[10px] text-slate-500">Click bit to toggle:</span>
                <BitDisplay
                  bits={frameBits}
                  colorScheme="blue"
                  size="sm"
                  interactive={true}
                  onBitClick={(bitIndex) => {
                    const originalBit = frameBits[bitIndex];
                    const flippedBit = originalBit === '1' ? '0' : '1';
                    const newString =
                      frameBits.substring(0, bitIndex) +
                      flippedBit +
                      frameBits.substring(bitIndex + 1);
                    onUpdateFrame(idx, newString);
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div id="step-2-addition" className="flex flex-col gap-3 scroll-mt-24 pt-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
              2
            </span>
            <span className="text-sm font-bold text-slate-100 uppercase tracking-wider">
              Second Step – Binary Addition &amp; Carry Handling
            </span>
            {isSenderAdditionPhase && (
              <span className="text-[10px] font-bold text-blue-300 bg-blue-900/60 border border-blue-400/50 px-2 py-0.5 rounded-full animate-pulse">
                CURRENT ADDITION STEP
              </span>
            )}
          </div>
          <span className="text-[11px] text-blue-400 font-mono">
            {steps.length} Addition Step{steps.length > 1 ? 's' : ''}
          </span>
        </div>

        {steps.length > 0 && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs font-mono">
              {steps.map((s, idx) => {
                const stepTimelineNumber = idx + 2;
                const isStepActive = currentStep === stepTimelineNumber;
                const isCompleted = currentStep > stepTimelineNumber;

                return (
                  <div
                    key={s.id}
                    className={`px-3 py-1 rounded-lg flex items-center gap-1.5 transition-all whitespace-nowrap border ${
                      isStepActive
                        ? 'bg-blue-600/40 text-blue-100 border-blue-400 font-bold shadow-sm shadow-blue-500/30 ring-1 ring-blue-400'
                        : isCompleted
                        ? 'bg-slate-950/80 text-slate-300 border-slate-800'
                        : 'bg-slate-950/40 text-slate-600 border-slate-900'
                    }`}
                  >
                    <span>{idx === 0 ? 'Step 2: Add F1+F2' : `Step ${idx + 2}: +F${idx + 2}`}</span>
                    {isCompleted && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                  </div>
                );
              })}
            </div>

            {steps[activeAdditionIndex] && (
              <div
                className={`transition-all rounded-xl ${
                  isSenderAdditionPhase
                    ? 'ring-2 ring-blue-400/60 shadow-lg shadow-blue-950/50'
                    : ''
                }`}
              >
                <BinaryAdditionView
                  key={`sender-add-${activeAdditionIndex}-${steps[activeAdditionIndex].id}-${steps[activeAdditionIndex].operand1Bits}-${steps[activeAdditionIndex].operand2Bits}`}
                  step={steps[activeAdditionIndex]}
                  colorScheme="blue"
                  isActiveStep={isSenderAdditionPhase}
                />
              </div>
            )}
          </div>
        )}
      </div>

      <div id="step-sender-checksum" className="flex flex-col gap-3 pt-3 border-t border-slate-800 scroll-mt-24">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
              3
            </span>
            <span className="text-sm font-bold text-slate-100 uppercase tracking-wider">
              Calculated Checksum (1&apos;s Complement of Total Sum)
            </span>
            {isChecksumStep && (
              <span className="text-[10px] font-bold text-amber-300 bg-amber-950/80 border border-amber-500/50 px-2 py-0.5 rounded-full animate-pulse">
                CURRENT STEP: INVERTING SUM
              </span>
            )}
          </div>
          {isChecksumRevealed ? (
            <span className="text-[11px] text-emerald-400 font-mono flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Checksum Calculated
            </span>
          ) : (
            <span className="text-[11px] text-slate-500 font-mono flex items-center gap-1">
              <Lock className="w-3 h-3" />
              Calculates on Step {numFrames + 1}
            </span>
          )}
        </div>

        {isChecksumRevealed ? (
          <div
            className={`p-4 rounded-xl bg-blue-950/30 border transition-all flex flex-col gap-3 ${
              isChecksumStep
                ? 'border-blue-400 ring-2 ring-blue-400/60 shadow-lg shadow-blue-950/60'
                : 'border-blue-500/40'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-col">
                <span className="text-xs text-slate-400 font-sans">
                  Total Sum of All Frames:
                </span>
                <span className="font-mono text-base text-slate-200 font-bold tracking-widest">
                  {finalSum}
                </span>
              </div>

              <div className="flex items-center text-blue-400 text-xs font-bold gap-1">
                <span>Invert all bits (~NOT)</span>
                <ChevronRight className="w-4 h-4" />
              </div>

              <div className="flex flex-col">
                <span className="text-xs text-blue-300 font-semibold font-sans">
                  Calculated Checksum:
                </span>
                <BitDisplay
                  bits={checksum}
                  colorScheme="blue"
                  size="md"
                />
              </div>
            </div>

            <div className="text-xs text-blue-200/90 bg-blue-950/80 p-2.5 rounded-lg border border-blue-500/30 font-sans leading-relaxed">
              <strong>Calculated Checksum:</strong> In 1&apos;s complement, inverting the total sum produces the checksum (<code className="font-mono font-bold text-white">{checksum}</code>). This checksum will accompany the data frames during transmission.
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-xl bg-slate-950/40 border border-dashed border-slate-800 text-center text-xs text-slate-500 py-6">
            Waiting for Step 2 additions to complete before computing the calculated checksum...
          </div>
        )}
      </div>
    </div>
  );
};