
import React from 'react';

interface HeroProps {
  query: string;
  setQuery: (q: string) => void;
  onSearch: () => void;
  isLoading: boolean;
}

export const Hero: React.FC<HeroProps> = ({ query, setQuery, onSearch, isLoading }) => {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') onSearch();
  };

  return (
    <section className="text-center space-y-8 py-8">
      <div className="space-y-4">
        <h2 className="text-4xl md:text-6xl font-bold tracking-tight">
          Potencia tu <span className="text-indigo-400">Investigación</span>
        </h2>
        <p className="text-slate-400 text-lg max-w-2xl mx-auto">
          Descubrimiento de papers automatizado, filtrado por IA e integración perfecta con Notion.
        </p>
      </div>

      <div className="relative max-w-3xl mx-auto group">
        <input 
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
          placeholder="¿Qué quieres investigar hoy?"
          className="w-full h-16 pl-6 pr-32 rounded-2xl bg-white/5 border border-white/10 glass text-white text-lg outline-none transition-all focus:border-indigo-500/50 glow-input disabled:opacity-50 disabled:cursor-not-allowed"
        />
        <button 
          onClick={onSearch}
          disabled={isLoading}
          className="absolute right-2 top-2 bottom-2 px-8 bg-gradient-to-br from-indigo-600 to-violet-700 text-white font-semibold rounded-xl transition-all hover:scale-105 active:scale-95 disabled:opacity-70 disabled:hover:scale-100 flex items-center gap-2"
        >
          {isLoading ? (
            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            <>
              Explorar
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
            </>
          )}
        </button>
      </div>
    </section>
  );
};
