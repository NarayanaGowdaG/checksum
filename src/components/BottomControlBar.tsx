import React from 'react';
import { Play, Pause, SkipForward, SkipBack, RotateCcw, Edit3 } from 'lucide-react';

interface BottomControlBarProps {
  currentStep: number;
  totalSteps: number;
  onNextStep: () => void;
  onPrevStep: () => void;
  onReset: () => void;
  onGoToStep: (stepNumber: number) => void;
  onGoToBitsEntry: () => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  currentPhaseName: string;
  playbackSpeed: number;
  onChangeSpeed: (speed: number) => void;
  numFrames: number;
}

export const BottomControlBar: React.FC<BottomControlBarProps> = ({
  currentStep,
  totalSteps,
  onNextStep,
  onPrevStep,
  onReset,
  onGoToStep,
  onGoToBitsEntry,
  isPlaying,
  onTogglePlay,
  currentPhaseName,
  playbackSpeed,
  onChangeSpeed,
  numFrames,
}) => {
  const progressPercent = Math.round((currentStep / totalSteps) * 100);

  const getStepShortLabel = (step: number) => {
    if (step === 1) return 'Bits Entry';
    if (step === 2) return numFrames === 2 ? 'Addition' : 'S-Add 1';
    if (step <= numFrames) return `S-Add ${step - 1}`;
    if (step === numFrames + 1) return 'Checksum';
    if (step === numFrames + 2) return 'Transit';
    if (step < totalSteps) return `R-Add ${step - (numFrames + 2)}`;
    return 'Verdict';
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 backdrop-blur-md border-t border-slate-800 shadow-2xl">
      <div className="w-full bg-slate-900 h-1">
        <div
          className="bg-gradient-to-r from-blue-500 via-purple-500 to-emerald-500 h-1 transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        ></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-col gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-[11px] font-mono">
          <span className="text-slate-500 text-[10px] uppercase font-sans mr-1 shrink-0">
            Timeline Steps:
          </span>

          {Array.from({ length: totalSteps }, (_, i) => i + 1).map((stepNum) => {
            const isActive = currentStep === stepNum;
            const isCompleted = currentStep > stepNum;
            const label = getStepShortLabel(stepNum);

            return (
              <button
                key={stepNum}
                type="button"
                onClick={() => (stepNum === 1 ? onGoToBitsEntry() : onGoToStep(stepNum))}
                className={`px-2.5 py-1 rounded-lg transition-all whitespace-nowrap cursor-pointer shrink-0 border flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-blue-600 text-white font-bold border-blue-400 shadow-sm shadow-blue-500/30 ring-1 ring-blue-300'
                    : isCompleted
                    ? 'bg-slate-900 text-slate-300 border-slate-700/80 hover:bg-slate-800'
                    : 'bg-slate-950/60 text-slate-500 border-slate-800 hover:text-slate-300 hover:bg-slate-900'
                }`}
                title={`Jump directly to Step ${stepNum}: ${label}`}
              >
                {stepNum === 1 && <Edit3 className="w-3 h-3 text-blue-300" />}
                <span>
                  {stepNum}. {label}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1 border-t border-slate-800/60">
          <div className="flex items-center gap-3">
            <div className="flex flex-col">
              <span className="text-[11px] font-mono text-slate-400">
                Step {currentStep} of {totalSteps} ({progressPercent}%)
              </span>
              <span className="text-xs sm:text-sm font-semibold text-slate-100 line-clamp-1">
                {currentPhaseName}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-end">
            <div className="flex items-center gap-1 bg-slate-900 px-2 py-1 rounded-lg border border-slate-800 text-xs text-slate-400">
              <span className="text-[10px] uppercase tracking-wider text-slate-500">Speed:</span>
              {[3600, 2600, 1800, 1000].map((speedMs) => (
                <button
                  key={speedMs}
                  type="button"
                  onClick={() => onChangeSpeed(speedMs)}
                  className={`px-1.5 py-0.5 rounded text-[11px] font-mono cursor-pointer transition-colors ${
                    playbackSpeed === speedMs
                      ? 'bg-slate-700 text-white font-bold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {speedMs === 3600 ? '0.5x' : speedMs === 2600 ? '0.7x' : speedMs === 1800 ? '1x' : '1.8x'}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onPrevStep}
              disabled={currentStep <= 1}
              className="px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed border border-slate-700 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
              title="Previous Step"
            >
              <SkipBack className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Prev</span>
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              className={`px-4 py-1.5 text-xs font-bold rounded-xl border transition-all flex items-center gap-2 cursor-pointer shadow-md active:scale-95 ${
                isPlaying
                  ? 'bg-amber-600/30 border-amber-500/60 text-amber-200 hover:bg-amber-600/40'
                  : 'bg-indigo-600 hover:bg-indigo-500 border-indigo-400/40 text-white shadow-indigo-600/20'
              }`}
            >
              {isPlaying ? (
                <>
                  <Pause className="w-4 h-4" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  <span>Auto Play</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onNextStep}
              disabled={currentStep >= totalSteps}
              className="px-5 py-1.5 text-xs font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-30 disabled:cursor-not-allowed border border-blue-400/40 rounded-xl transition-all flex items-center gap-1.5 shadow-md shadow-blue-500/20 cursor-pointer active:scale-95"
            >
              <span>Next Step</span>
              <SkipForward className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onReset}
              className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-700/60 rounded-xl transition-colors cursor-pointer"
              title="Reset Simulation"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};