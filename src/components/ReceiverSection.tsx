import React from 'react';
import { AdditionStep } from '../types';
import { BitDisplay } from './BitDisplay';
import { BinaryAdditionView } from './BinaryAdditionView';
import { CheckCircle2, XCircle, Lock } from 'lucide-react';

interface ReceiverSectionProps {
  receivedFrames: string[];
  receivedChecksum: string;
  steps: AdditionStep[];
  finalSum: string;
  isErrorDetected: boolean;
  corruptedBitInfo: {
    frameIndex: number;
    bitIndex: number;
    originalValue: string;
    newValue: string;
  } | null;
  onToggleSpecificBit: (frameIndex: number, bitIndex: number) => void;
  currentStep: number;
  receiverStartStep: number;
  totalSteps: number;
  isActive?: boolean;
}

export const ReceiverSection: React.FC<ReceiverSectionProps> = ({
  receivedFrames,
  receivedChecksum,
  steps,
  finalSum,
  isErrorDetected,
  corruptedBitInfo,
  onToggleSpecificBit,
  currentStep,
  receiverStartStep,
  totalSteps,
  isActive = false,
}) => {
  const isReceiverReached = currentStep >= receiverStartStep;
  const isFinalResultReached = currentStep >= totalSteps;

  const receiverAdditionIndex = Math.min(
    Math.max(0, currentStep - receiverStartStep),
    steps.length - 1
  );

  return (
    <div className={`bg-slate-900/80 rounded-2xl p-5 sm:p-6 shadow-xl flex flex-col gap-6 relative overflow-hidden transition-all duration-300 border ${
      isActive ? 'border-emerald-400 ring-2 ring-emerald-500/40 shadow-emerald-950/60' : 'border-emerald-500/30'
    }`}>
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-400 to-green-500"></div>

      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-3 h-3 rounded-full bg-emerald-500 ring-4 ring-emerald-500/20"></div>
          <h2 className="text-base font-bold text-slate-100 uppercase tracking-wider">
            Receiver Node
          </h2>
        </div>
        <span className="text-xs text-emerald-400 font-mono bg-emerald-950/60 px-2.5 py-1 rounded-md border border-emerald-500/30">
          Verification &amp; Detection
        </span>
      </div>

      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
            1. Received Frames &amp; Checksum ({receivedFrames.length + 1})
          </span>
          <span className="text-[11px] text-slate-400">
            Click any bit cell to flip it manually
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {receivedFrames.map((frameBits, idx) => {
            const isCorrupted =
              corruptedBitInfo && corruptedBitInfo.frameIndex === idx;

            return (
              <div
                key={idx}
                className={`p-3 rounded-xl bg-slate-950/70 border transition-all ${
                  isCorrupted
                    ? 'border-rose-500/50 bg-rose-950/20'
                    : 'border-slate-800/80 hover:border-emerald-500/30'
                } flex items-center justify-between gap-3`}
              >
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-emerald-300 font-mono">
                    Recv Frame {idx + 1}
                  </span>
                  {isCorrupted && (
                    <span className="text-[9px] text-rose-400 font-bold uppercase">
                      Bit {corruptedBitInfo.bitIndex} Corrupted
                    </span>
                  )}
                </div>
                <BitDisplay
                  bits={frameBits}
                  colorScheme={isCorrupted ? 'rose' : 'emerald'}
                  highlightedBitIndex={isCorrupted ? corruptedBitInfo.bitIndex : null}
                  interactive={true}
                  onBitClick={(bitIdx) => onToggleSpecificBit(idx, bitIdx)}
                  size="sm"
                />
              </div>
            );
          })}

          {(() => {
            const isChecksumCorrupted =
              corruptedBitInfo && corruptedBitInfo.frameIndex === -1;
            return (
              <div
                className={`p-3 rounded-xl bg-slate-950/70 border transition-all ${
                  isChecksumCorrupted
                    ? 'border-rose-500/50 bg-rose-950/20'
                    : 'border-purple-500/40 bg-purple-950/20'
                } flex items-center justify-between gap-3 sm:col-span-2`}
              >
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-purple-300 font-mono">
                    Recv Checksum
                  </span>
                  {isChecksumCorrupted && (
                    <span className="text-[9px] text-rose-400 font-bold uppercase">
                      Checksum Bit Corrupted
                    </span>
                  )}
                </div>
                <BitDisplay
                  bits={receivedChecksum}
                  colorScheme={isChecksumCorrupted ? 'rose' : 'purple'}
                  highlightedBitIndex={
                    isChecksumCorrupted ? corruptedBitInfo.bitIndex : null
                  }
                  interactive={true}
                  onBitClick={(bitIdx) => onToggleSpecificBit(-1, bitIdx)}
                  size="sm"
                />
              </div>
            );
          })()}
        </div>
      </div>

      <div id="step-receiver-addition" className="flex flex-col gap-3 scroll-mt-24 pt-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-200 uppercase tracking-wider">
              2. Receiver 1&apos;s Complement Addition (Frames + Checksum)
            </span>
            {isReceiverReached && !isFinalResultReached && (
              <span className="text-[10px] font-bold text-emerald-300 bg-emerald-950/80 border border-emerald-400/50 px-2 py-0.5 rounded-full animate-pulse">
                CURRENT ADDITION
              </span>
            )}
          </div>
          {isReceiverReached ? (
            <span className="text-[11px] text-emerald-400 font-mono">
              Step {Math.min(steps.length, currentStep - receiverStartStep + 1)} of {steps.length}
            </span>
          ) : (
            <span className="text-[11px] text-slate-500 font-mono flex items-center gap-1">
              <Lock className="w-3 h-3" />
              Unlocks on Step {receiverStartStep}
            </span>
          )}
        </div>

        {isReceiverReached && steps.length > 0 ? (
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs font-mono">
              {steps.map((s, idx) => {
                const stepTimelineNumber = receiverStartStep + idx;
                const isStepActive = currentStep === stepTimelineNumber;
                const isCompleted = currentStep > stepTimelineNumber;

                return (
                  <div
                    key={s.id}
                    className={`px-3 py-1 rounded-lg flex items-center gap-1.5 transition-all whitespace-nowrap border ${
                      isStepActive
                        ? 'bg-emerald-600/40 text-emerald-100 border-emerald-400 font-bold shadow-sm shadow-emerald-500/30 ring-1 ring-emerald-400'
                        : isCompleted
                        ? 'bg-slate-950/80 text-slate-300 border-slate-800'
                        : 'bg-slate-950/40 text-slate-600 border-slate-900'
                    }`}
                  >
                    <span>Step {s.id}: {s.label}</span>
                    {isCompleted && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                  </div>
                );
              })}
            </div>

            {steps[receiverAdditionIndex] && (
              <div className={!isFinalResultReached && isReceiverReached ? 'ring-2 ring-emerald-400/60 rounded-xl shadow-lg shadow-emerald-950/50' : ''}>
                <BinaryAdditionView
                  key={`receiver-add-${receiverAdditionIndex}-${steps[receiverAdditionIndex].id}-${steps[receiverAdditionIndex].operand1Bits}-${steps[receiverAdditionIndex].operand2Bits}`}
                  step={steps[receiverAdditionIndex]}
                  colorScheme="emerald"
                  isActiveStep={isReceiverReached && !isFinalResultReached}
                />
              </div>
            )}
          </div>
        ) : (
          <div className="p-4 rounded-xl bg-slate-950/40 border border-dashed border-slate-800 text-center text-xs text-slate-500 py-6">
            Waiting for transmission to arrive at receiver before computing addition steps...
          </div>
        )}
      </div>

      <div id="step-receiver-verdict" className="flex flex-col gap-3 pt-3 border-t border-slate-800 scroll-mt-24">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-200 uppercase tracking-wider">
              3. Verification &amp; Final Result
            </span>
            {isFinalResultReached && (
              <span className="text-[10px] font-bold text-emerald-300 bg-emerald-950/80 border border-emerald-400/50 px-2 py-0.5 rounded-full animate-pulse">
                FINAL VERDICT
              </span>
            )}
          </div>
          {isFinalResultReached ? (
            <span className="text-[11px] font-mono text-slate-300">
              Evaluation Complete
            </span>
          ) : (
            <span className="text-[11px] text-slate-500 font-mono flex items-center gap-1">
              <Lock className="w-3 h-3" />
              Reveals on Final Step {totalSteps}
            </span>
          )}
        </div>

        {isFinalResultReached ? (
          <div className="flex flex-col gap-4">
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-mono">
              <div className="flex flex-col">
                <span className="text-xs text-slate-400 font-sans">
                  Total Sum (Received Frames + Checksum):
                </span>
                <span className="text-base font-bold text-slate-100 tracking-widest mt-0.5">
                  {finalSum}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-400 font-sans">
                  Expected Result: <strong className="text-emerald-400 font-mono">{'1'.repeat(finalSum.length)}</strong> (All 1s)
                </span>
                <BitDisplay
                  bits={finalSum}
                  colorScheme={isErrorDetected ? 'rose' : 'emerald'}
                  size="sm"
                />
              </div>
            </div>

            {isErrorDetected ? (
              <div className="p-4 sm:p-5 rounded-xl bg-rose-950/60 border-2 border-rose-500 text-rose-100 flex items-start gap-4 shadow-lg shadow-rose-950/50">
                <div className="w-10 h-10 rounded-full bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-rose-900/60 mt-0.5">
                  <XCircle className="w-6 h-6" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-rose-200 tracking-wide">
                      Error Detected
                    </h3>
                    <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-rose-900/80 border border-rose-500/50 rounded text-rose-200">
                      CORRUPTED
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-rose-200/90 leading-relaxed font-sans">
                    The total sum is <strong>{finalSum}</strong> (contains &apos;0&apos; bits instead of all 1s). Since the sum does not equal all 1s ({'1'.repeat(finalSum.length)}), a transmission error has been detected!
                  </p>
                  <p className="text-xs text-rose-300/80 font-mono pt-1">
                    Action: Receiver discards corrupted frames and requests retransmission.
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-4 sm:p-5 rounded-xl bg-emerald-950/60 border-2 border-emerald-500 text-emerald-100 flex items-start gap-4 shadow-lg shadow-emerald-950/50">
                <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-900/60 mt-0.5">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-emerald-200 tracking-wide">
                      No Error Detected
                    </h3>
                    <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-emerald-900/80 border border-emerald-500/50 rounded text-emerald-200">
                      VALID
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-emerald-200/90 leading-relaxed font-sans">
                    The total sum is <strong>{finalSum}</strong> (all 1s). Because adding the original frames to their 1&apos;s complement checksum equals all 1s ({'1'.repeat(finalSum.length)}), the data integrity is completely verified with no error!
                  </p>
                  <p className="text-xs text-emerald-300/80 font-mono pt-1">
                    Action: Receiver successfully accepts the frames into the transport layer.
                  </p>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="p-4 rounded-xl bg-slate-950/40 border border-dashed border-slate-800 text-center text-xs text-slate-500 py-6">
            Verification verdict will be calculated once all receiver additions complete.
          </div>
        )}
      </div>
    </div>
  );
};