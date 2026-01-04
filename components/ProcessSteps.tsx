
import React from 'react';
import { ProcessState } from '../types';

interface ProcessStepsProps {
  currentState: ProcessState;
}

export const ProcessSteps: React.FC<ProcessStepsProps> = ({ currentState }) => {
  const steps = [
    { 
      label: 'Escaneando arXiv', 
      icon: <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>,
      activeStates: [ProcessState.SCANNING, ProcessState.FILTERING, ProcessState.SAVING, ProcessState.COMPLETED]
    },
    { 
      label: 'Filtrado con IA', 
      icon: <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>,
      activeStates: [ProcessState.FILTERING, ProcessState.SAVING, ProcessState.COMPLETED]
    },
    { 
      label: 'Guardando en Notion', 
      icon: <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>,
      activeStates: [ProcessState.SAVING, ProcessState.COMPLETED]
    }
  ];

  return (
    <div className="flex flex-col md:flex-row justify-between items-center gap-6 glass p-8 rounded-3xl border border-white/5 relative overflow-hidden">
      <div className="absolute inset-0 bg-indigo-500/5 transition-all duration-1000"></div>
      
      {steps.map((step, idx) => {
        const isActive = step.activeStates.includes(currentState);
        const isCurrent = step.activeStates[0] === currentState;

        return (
          <React.Fragment key={step.label}>
            <div className={`flex items-center gap-4 z-10 transition-all duration-500 ${isActive ? 'text-white opacity-100' : 'text-slate-600 opacity-50'}`}>
              <div className={`p-3 rounded-xl border transition-all duration-500 ${isCurrent ? 'bg-indigo-500/20 border-indigo-400 animate-pulse' : isActive ? 'bg-indigo-500/10 border-indigo-500/30' : 'bg-transparent border-white/5'}`}>
                {step.icon}
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-tighter opacity-50 block">Paso 0{idx + 1}</span>
                <span className={`text-sm font-semibold ${isCurrent ? 'text-indigo-400' : ''}`}>{step.label}</span>
              </div>
            </div>
            {idx < steps.length - 1 && (
              <div className="hidden md:block flex-grow h-px bg-white/5 mx-4">
                <div className={`h-full bg-indigo-500 transition-all duration-1000 ease-in-out ${isActive && step.activeStates.includes(steps[idx+1].activeStates[0]) ? 'w-full' : 'w-0'}`}></div>
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};
