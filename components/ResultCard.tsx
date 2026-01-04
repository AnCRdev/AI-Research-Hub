
import React from 'react';
import { Paper } from '../types';

interface ResultCardProps {
  paper: Paper;
  index: number;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

export const ResultCard: React.FC<ResultCardProps> = ({ paper, index, isFavorite, onToggleFavorite }) => {
  const getScoreColor = (score: number) => {
    if (score >= 90 || score >= 9) return 'text-green-400 border-green-500/20 bg-green-500/5';
    if (score >= 75 || score >= 7) return 'text-blue-400 border-blue-500/20 bg-blue-500/5';
    return 'text-amber-400 border-amber-500/20 bg-amber-500/5';
  };

  const getDifficultyColor = (difficulty?: string) => {
    const diff = difficulty?.toLowerCase();
    if (diff?.includes('alto')) return 'text-rose-400 border-rose-500/20 bg-rose-500/5';
    if (diff?.includes('medio')) return 'text-amber-400 border-amber-500/20 bg-amber-500/5';
    return 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5';
  };

  if (paper.isDetailed) {
    return (
      <div className="glass p-8 md:p-10 rounded-[2.5rem] border-white/10 space-y-8 animate-[fadeIn_0.8s_ease-out_forwards] relative overflow-hidden group">
        <button
          onClick={(e) => { e.preventDefault(); onToggleFavorite(); }}
          className={`absolute top-6 right-6 p-3 rounded-2xl transition-all ${isFavorite ? 'bg-rose-500/20 text-rose-500' : 'bg-white/5 text-slate-500 hover:text-white'}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill={isFavorite ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /></svg>
        </button>

        <div className="flex flex-col md:flex-row justify-between gap-6 items-start pr-12">
          <div className="space-y-2 flex-grow">
            <span className="text-indigo-400 font-mono text-xs tracking-[0.2em] uppercase">Ficha de Análisis Profundo</span>
            <h3 className="text-3xl md:text-4xl font-extrabold leading-tight tracking-tight text-white group-hover:text-indigo-200 transition-colors">
              {paper.title}
            </h3>
          </div>
          <div className="flex gap-3">
            <div className={`px-4 py-2 rounded-2xl border text-sm font-bold flex flex-col items-center justify-center ${getScoreColor(paper.score)}`}>
              <span className="text-[10px] opacity-60 uppercase tracking-widest">Puntuación</span>
              {paper.score}
            </div>
            <div className={`px-4 py-2 rounded-2xl border text-sm font-bold flex flex-col items-center justify-center ${getDifficultyColor(paper.difficulty)}`}>
              <span className="text-[10px] opacity-60 uppercase tracking-widest">Dificultad</span>
              {paper.difficulty}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-1 glass bg-white/[0.02] p-6 rounded-3xl border-white/5 space-y-4">
            <div className="flex items-center gap-2 text-slate-300 font-bold text-sm">
              <span className="text-xl">📚</span> Requisitos Previos
            </div>
            <ul className="space-y-3">
              {paper.prerequisites?.map((pre, i) => (
                <li key={i} className="text-xs text-slate-400 flex gap-2 leading-relaxed">
                  <span className="text-indigo-500 mt-1">•</span> {pre}
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2 glass bg-indigo-500/[0.03] p-6 rounded-3xl border-indigo-500/10 space-y-4">
            <div className="flex items-center gap-2 text-indigo-300 font-bold text-sm">
              <span className="text-xl">💡</span> ¿Por qué leerlo?
            </div>
            <p className="text-slate-300 text-sm leading-relaxed">
              {paper.whyRead}
            </p>
            <div className="pt-4 flex justify-end">
              <a
                href={paper.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white/5 hover:bg-white/10 border border-white/10 px-6 py-3 rounded-2xl text-sm font-bold transition-all flex items-center gap-3 text-white"
              >
                Acceder al Paper completo
                <span className="text-lg">🔗</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bento-card glass p-6 rounded-3xl flex flex-col justify-between gap-6 group hover:scale-[1.02] transition-all duration-300 animate-[fadeIn_0.5s_ease-out_forwards] relative`} style={{ animationDelay: `${index * 150}ms` }}>
      <button
        onClick={(e) => { e.preventDefault(); onToggleFavorite(); }}
        className={`absolute top-4 right-4 p-2.5 rounded-xl transition-all ${isFavorite ? 'bg-rose-500/20 text-rose-500' : 'bg-white/5 text-slate-500 hover:text-white'}`}
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill={isFavorite ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /></svg>
      </button>

      <div className="space-y-4 pr-8">
        <div className="flex justify-between items-start gap-4">
          <div className={`px-3 py-1 rounded-full border text-[10px] font-bold tracking-widest uppercase ${getScoreColor(paper.score)}`}>
            Puntuación IA: {paper.score}
          </div>
          {paper.publishedDate && <span className="text-[10px] text-slate-500 font-mono">{paper.publishedDate}</span>}
        </div>

        <h3 className="text-lg font-bold leading-tight group-hover:text-indigo-400 transition-colors">
          {paper.title}
        </h3>

        <p className="text-sm text-slate-400 line-clamp-3 leading-relaxed italic">
          "{paper.summary}"
        </p>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-white/5">
        <a
          href={paper.pdfUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" /><polyline points="14 2 14 8 20 8" /></svg>
          Enlace al PDF
        </a>
      </div>
    </div>
  );
};
