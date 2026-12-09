import React from 'react';
import { motion } from 'motion/react';
import { Radio, Zap, AlertTriangle, ArrowRight, RotateCcw, ShieldCheck } from 'lucide-react';
import { BitDisplay } from './BitDisplay';

interface TransmissionViewProps {
  originalFrames: string[];
  checksum: string;
  receivedFrames: string[];
  receivedChecksum: string;
  corruptedBitInfo: {
    frameIndex: number;
    bitIndex: number;
    originalValue: string;
    newValue: string;
  } | null;
  onFlipRandomBit: () => void;
  onToggleSpecificBit: (frameIndex: number, bitIndex: number) => void;
  onResetError: () => void;
  isTransmitting: boolean;
  isTransmissionStep: boolean;
  hasReachedTransmission: boolean;
  isActive?: boolean;
}

export const TransmissionView: React.FC<TransmissionViewProps> = ({
  receivedFrames,
  receivedChecksum,
  corruptedBitInfo,
  onFlipRandomBit,
  onToggleSpecificBit,
  onResetError,
  isActive = false,
}) => {
  const allPackets = [
    ...receivedFrames.map((bits, idx) => ({
      name: `Frame ${idx + 1}`,
      bits,
      frameIndex: idx,
      isChecksum: false,
    })),
    {
      name: 'Checksum',
      bits: receivedChecksum,
      frameIndex: -1,
      isChecksum: true,
    },
  ];

  return (
    <div
      id="step-transmission-channel"
      className={`bg-slate-900/80 rounded-2xl p-5 sm:p-6 shadow-xl flex flex-col gap-5 relative overflow-hidden transition-all duration-300 scroll-mt-24 border ${
        isActive ? 'border-purple-400 ring-2 ring-purple-500/40 shadow-purple-950/60' : 'border-purple-500/30'
      }`}
    >
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 via-fuchsia-400 to-pink-500"></div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-3 h-3 rounded-full bg-purple-500 ring-4 ring-purple-500/20"></div>
          <h2 className="text-base font-bold text-slate-100 uppercase tracking-wider">
            Channel Transit &amp; Noise Injection
          </h2>
          {isActive && (
            <span className="text-xs font-bold text-purple-300 font-mono bg-purple-950/80 px-2 py-0.5 rounded-md border border-purple-400/50 flex items-center gap-1.5 animate-pulse ml-1">
              <span className="w-2 h-2 rounded-full bg-purple-400"></span>
              ACTIVE STAGE
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {corruptedBitInfo ? (
            <button
              type="button"
              onClick={onResetError}
              className="px-3 py-1.5 text-xs font-medium text-emerald-300 bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-500/40 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restore Clean Data</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={onFlipRandomBit}
            className="px-3.5 py-1.5 text-xs font-semibold text-rose-200 bg-rose-950/60 hover:bg-rose-900/70 border border-rose-500/50 rounded-lg shadow-sm transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
            title="Simulate transmission noise by flipping one bit"
          >
            <Zap className="w-3.5 h-3.5 text-rose-400" />
            <span>Introduce Random Bit Error</span>
          </button>
        </div>
      </div>

      <div className="relative py-4 px-4 sm:px-8 bg-slate-950/90 rounded-xl border border-purple-500/20 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#a855f7_1px,transparent_1px)] [background-size:16px_16px] opacity-15"></div>

        <div className="relative flex flex-col gap-4 z-10">
          <div className="flex items-center justify-between text-xs text-purple-300 font-mono">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></span>
              Sender Port
            </span>
            <div className="flex items-center gap-1.5 text-slate-500">
              <ArrowRight className="w-4 h-4 text-purple-400" />
            </div>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Receiver Port
            </span>
          </div>

          <div className="h-14 relative flex items-center justify-center">
            <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 via-purple-500 to-emerald-500 opacity-40"></div>

            <motion.div
              animate={{
                x: ['-40%', '40%'],
                opacity: [0.3, 1, 0.3],
              }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="absolute flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-900/60 border border-purple-400/50 text-purple-200 text-xs font-mono shadow-lg shadow-purple-500/20 pointer-events-none"
            >
              <Radio className="w-3.5 h-3.5 text-purple-300 animate-spin" />
              <span>Transmitting {allPackets.length} Packets (Data + Checksum)</span>
            </motion.div>
          </div>
        </div>
      </div>

      {corruptedBitInfo ? (
        <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 flex items-start gap-3 text-xs text-rose-200">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <div className="flex flex-col gap-0.5">
            <span className="font-semibold text-rose-300">
              Noise Introduced: 1 Bit Flipped!
            </span>
            <span>
              {corruptedBitInfo.frameIndex === -1
                ? `In Checksum, bit ${corruptedBitInfo.bitIndex} was inverted from '${corruptedBitInfo.originalValue}' to '${corruptedBitInfo.newValue}'.`
                : `In Frame ${corruptedBitInfo.frameIndex + 1}, bit ${corruptedBitInfo.bitIndex} was inverted from '${corruptedBitInfo.originalValue}' to '${corruptedBitInfo.newValue}'.`}
            </span>
          </div>
        </div>
      ) : (
        <div className="p-2.5 rounded-xl bg-slate-950/40 border border-slate-800 text-xs text-slate-400 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>
            Channel status: Clean (No transmission error). Click &quot;Introduce Random Bit Error&quot; or click any individual bit below to simulate bit corruption.
          </span>
        </div>
      )}

      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
            Packets In Transit ({allPackets.length})
          </span>
          <span className="text-[11px] text-purple-400 font-mono">
            Click any bit cell to toggle manually
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {allPackets.map((pkt) => {
            const isFlippedInThisPacket =
              corruptedBitInfo && corruptedBitInfo.frameIndex === pkt.frameIndex;
            const flippedBitIdx = isFlippedInThisPacket
              ? corruptedBitInfo.bitIndex
              : null;

            return (
              <div
                key={pkt.name}
                className={`p-3 rounded-xl bg-slate-950/80 border transition-all ${
                  pkt.isChecksum
                    ? 'border-purple-500/40 shadow-sm shadow-purple-900/20'
                    : 'border-slate-800 hover:border-purple-500/30'
                } ${isFlippedInThisPacket ? 'ring-1 ring-rose-500/60' : ''}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span
                    className={`text-xs font-mono font-semibold ${
                      pkt.isChecksum ? 'text-purple-300' : 'text-slate-300'
                    }`}
                  >
                    {pkt.name}
                  </span>
                  {isFlippedInThisPacket && (
                    <span className="text-[10px] text-rose-400 font-bold px-1.5 py-0.5 rounded bg-rose-950/80 border border-rose-500/40">
                      CORRUPTED
                    </span>
                  )}
                </div>

                <BitDisplay
                  bits={pkt.bits}
                  colorScheme={pkt.isChecksum ? 'purple' : 'slate'}
                  highlightedBitIndex={flippedBitIdx}
                  interactive={true}
                  onBitClick={(bitIdx) =>
                    onToggleSpecificBit(pkt.frameIndex, bitIdx)
                  }
                  size="sm"
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};