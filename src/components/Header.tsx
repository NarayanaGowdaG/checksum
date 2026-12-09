import React from 'react';
import { ShieldCheck, Binary } from 'lucide-react';

interface HeaderProps {
  onOpenGuide: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenGuide }) => {
  return (
    <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-9 h-9 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
            <Binary className="w-5 h-5" />
          </div>
          <span className="text-lg font-bold tracking-tight text-slate-100 whitespace-nowrap">
            Checksum Simulator
          </span>
        </div>

        <div className="hidden md:block"></div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onOpenGuide}
            className="px-3.5 py-1.5 text-xs font-medium text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>How Checksum Works</span>
          </button>
        </div>
      </div>
    </header>
  );
};