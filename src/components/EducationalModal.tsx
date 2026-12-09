import React from 'react';
import { X, ShieldCheck, Binary, CheckCircle2, AlertTriangle } from 'lucide-react';

interface EducationalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const EducationalModal: React.FC<EducationalModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6 text-slate-200 flex flex-col gap-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                How Checksum Error Detection Works
              </h2>
              <p className="text-xs text-slate-400">
                1&apos;s Complement Arithmetic in Computer Networking (RFC 1071 / TCP / IP)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col gap-2">
            <h3 className="font-semibold text-blue-400 flex items-center gap-2">
              <Binary className="w-4 h-4" />
              1. The Principle of Checksum
            </h3>
            <p>
              In computer networks, checksums provide a fast, hardware-efficient way to verify that a packet of data has not been corrupted during transit over noisy physical wires or wireless links.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-blue-950/20 border border-blue-500/30 flex flex-col gap-2">
            <h3 className="font-semibold text-blue-300">
              2. Sender Side Steps (Blue)
            </h3>
            <ul className="list-disc list-inside space-y-1 text-slate-300 text-xs sm:text-sm">
              <li>
                <strong>Divide Data:</strong> The sender divides the message into K equal-sized frames of N bits each.
              </li>
              <li>
                <strong>1&apos;s Complement Addition:</strong> The sender adds all frames together using 1&apos;s complement binary addition.
              </li>
              <li>
                <strong>End-Around Carry:</strong> If addition produces an overflow carry bit out of the most significant bit (MSB), this carry is wrapped around and added to the least significant bit (LSB).
              </li>
              <li>
                <strong>Inversion:</strong> The final sum is inverted (1&apos;s complement: 0 becomes 1, 1 becomes 0). This inverted value is the <strong>Checksum</strong>.
              </li>
              <li>
                <strong>Transmission:</strong> The sender transmits the original frames plus the Checksum frame.
              </li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/30 flex flex-col gap-2">
            <h3 className="font-semibold text-emerald-300">
              3. Receiver Side Steps (Green)
            </h3>
            <ul className="list-disc list-inside space-y-1 text-slate-300 text-xs sm:text-sm">
              <li>
                <strong>Sum Everything:</strong> The receiver adds all received frames <em>plus</em> the received checksum using 1&apos;s complement addition (with end-around carry).
              </li>
              <li>
                <strong>Direct Sum Check:</strong> In 1&apos;s complement arithmetic, adding a number to its complement (X + ~X) always results in all 1s (<code className="font-mono text-emerald-300 bg-emerald-950 px-1 py-0.5 rounded">111...11</code>). There is no need to take 1&apos;s complement again!
              </li>
              <li>
                <span className="text-emerald-300 font-semibold flex items-center gap-1.5 mt-1">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  If total sum is ALL 1s (111...11): No Error Detected (Data accepted).
                </span>
              </li>
              <li>
                <span className="text-rose-300 font-semibold flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  If total sum contains ANY 0: Error Detected (Packet corrupted).
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg transition-colors"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
};