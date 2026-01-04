import React from 'react';
import { Paper } from '../types';

interface HistoryRowProps {
    paper: Paper;
    onSelect: () => void;
    onToggleFavorite: () => void;
    isFavorite: boolean;
}

export const HistoryRow: React.FC<HistoryRowProps> = ({ paper, onSelect, onToggleFavorite, isFavorite }) => {
    const getScoreColor = (score: number) => {
        if (score >= 90) return 'text-green-400';
        if (score >= 75) return 'text-blue-400';
        return 'text-amber-400';
    };

    return (
        <div className="glass hover:bg-white/5 transition-all p-4 rounded-xl flex items-center gap-4 group border border-transparent hover:border-white/5">
            <div
                className="flex-grow cursor-pointer"
                onClick={onSelect}
            >
                <h4 className="font-bold text-slate-200 text-sm group-hover:text-indigo-400 transition-colors">
                    {paper.title}
                </h4>
                <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                    <span className={`${getScoreColor(paper.score)} font-mono`}>
                        {paper.score} pts
                    </span>
                    <span>•</span>
                    <span>{paper.difficulty}</span>
                    {paper.publishedDate && (
                        <>
                            <span>•</span>
                            <span>{paper.publishedDate}</span>
                        </>
                    )}
                </div>
            </div>

            <div className="flex items-center gap-2">
                <a
                    href={paper.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-all"
                    title="Ver PDF"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" /><polyline points="14 2 14 8 20 8" /></svg>
                </a>
                <button
                    onClick={(e) => { e.stopPropagation(); onToggleFavorite(); }}
                    className={`p-2 rounded-lg transition-all ${isFavorite ? 'text-rose-500 bg-rose-500/10' : 'text-slate-400 hover:text-rose-400 hover:bg-white/10'}`}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill={isFavorite ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /></svg>
                </button>
            </div>
        </div>
    );
};
