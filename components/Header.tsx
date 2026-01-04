
import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="py-6 px-8 flex justify-between items-center border-b border-white/5 glass sticky top-0 z-50">
      <div className="flex items-center gap-2">
        <span className="text-2xl" role="img" aria-label="brain">🧠</span>
        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-violet-400">
          AI Research Hub
        </h1>
      </div>
      
      <div className="flex items-center gap-3 glass px-4 py-2 rounded-full border border-green-500/20">
        <div className="w-2 h-2 bg-green-500 rounded-full pulse-green"></div>
        <span className="text-xs font-medium text-green-400 uppercase tracking-widest">Sistema Operativo</span>
      </div>
    </header>
  );
};
