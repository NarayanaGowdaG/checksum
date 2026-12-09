import React from 'react';

interface ControlPanelProps {
  numFrames: number;
  onNumFramesChange: (val: number) => void;
  numBits: number;
  onNumBitsChange: (val: number) => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  numFrames,
  onNumFramesChange,
  numBits,
  onNumBitsChange,
}) => {
  const frameOptions = [2, 3, 4, 5, 6];
  const bitOptions = [4, 8, 12, 16];

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex flex-wrap items-center gap-6 sm:gap-8">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Number of Frames
            </label>
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
              {frameOptions.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => onNumFramesChange(n)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                    numFrames === n
                      ? 'bg-blue-600 text-white shadow-sm font-semibold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Number of Bits
            </label>
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
              {bitOptions.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => onNumBitsChange(b)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                    numBits === b
                      ? 'bg-blue-600 text-white shadow-sm font-semibold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  {b}-bit
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="text-xs text-slate-400 font-mono flex items-center gap-2 bg-slate-950/60 px-3 py-2 rounded-xl border border-slate-800 self-start sm:self-center">
          <span>Config:</span>
          <span className="text-blue-400 font-bold">{numFrames} Frames</span>
          <span className="text-slate-600">×</span>
          <span className="text-blue-400 font-bold">{numBits} Bits</span>
        </div>
      </div>
    </div>
  );
};