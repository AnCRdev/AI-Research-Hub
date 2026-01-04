
import React from 'react';

interface ToastProps {
  message: string;
}

export const Toast: React.FC<ToastProps> = ({ message }) => {
  return (
    <div className="fixed bottom-8 right-8 z-[100] animate-[slideUp_0.4s_ease-out]">
      <div className="glass px-6 py-4 rounded-2xl border-indigo-500/30 shadow-2xl shadow-indigo-500/10 flex items-center gap-4 max-w-sm">
        <div className="bg-indigo-500/20 p-2 rounded-lg">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-indigo-400"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        </div>
        <p className="text-sm font-medium text-slate-200">
          {message}
        </p>
      </div>
    </div>
  );
};
